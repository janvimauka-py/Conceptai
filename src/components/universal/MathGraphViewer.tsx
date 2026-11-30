import React, { useState, useMemo } from 'react';
import { Calculator, Check, Sliders, RefreshCw } from 'lucide-react';
import { MathData } from '../../types/universalAI';

interface MathGraphViewerProps {
  mathData: MathData;
  title?: string;
}

export const MathGraphViewer: React.FC<MathGraphViewerProps> = ({
  mathData,
  title = 'Interactive Mathematical Solution & Function Plotter',
}) => {
  const [paramC, setParamC] = useState<number>(25);

  // Canvas bounds
  const width = 500;
  const height = 280;
  const xMin = -8;
  const xMax = 8;
  const yMin = -30;
  const yMax = 35;

  const toSvgX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
  const toSvgY = (y: number) => height - ((y - yMin) / (yMax - yMin)) * height;

  // Generate curve points for y = x^2 - c
  const curvePoints = useMemo(() => {
    const points: string[] = [];
    const step = 0.2;
    for (let x = xMin; x <= xMax; x += step) {
      const y = x * x - paramC;
      points.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
    }
    return points.join(' ');
  }, [paramC]);

  // Current roots for x^2 = paramC
  const currentRoots = useMemo(() => {
    if (paramC < 0) return [];
    if (paramC === 0) return [0];
    const r = Math.sqrt(paramC);
    return [-r, r];
  }, [paramC]);

  const originX = toSvgX(0);
  const originY = toSvgY(0);

  return (
    <div className="space-y-4 rounded-2xl bg-slate-900/90 border border-indigo-500/30 p-5 md:p-6 shadow-xl backdrop-blur-md text-slate-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">{title}</h3>
            <p className="text-[11px] text-indigo-400/80 font-medium">
              Analytical root finding & continuous 2D function geometry
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-cyan-300 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
            {mathData.equation || `x² = ${paramC}`}
          </span>
        </div>
      </div>

      {/* Step-by-Step Algebraic Working */}
      {mathData.solutionSteps && mathData.solutionSteps.length > 0 && (
        <div className="space-y-2 rounded-xl bg-slate-950/70 p-4 border border-slate-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-purple-400" />
            <span>Step-by-Step Mathematical Derivation:</span>
          </h4>
          <div className="space-y-1.5 text-xs text-slate-300">
            {mathData.solutionSteps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-2 bg-slate-900/80 p-2 rounded-lg border border-slate-800/80">
                <span className="font-mono text-purple-400 font-bold shrink-0">{idx + 1}.</span>
                <span className="font-mono text-cyan-200">{step}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2D Interactive Function Plotter */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono font-semibold text-cyan-400">
            f(x) = x² - {paramC}
          </span>
          <div className="flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[11px]">Constant C: {paramC}</span>
            <input
              type="range"
              min="0"
              max="49"
              value={paramC}
              onChange={(e) => setParamC(Number(e.target.value))}
              className="w-24 accent-cyan-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
            />
            <button
              onClick={() => setParamC(25)}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px]"
              title="Reset C to 25"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="relative w-full overflow-hidden rounded-xl bg-slate-950 border border-slate-800 flex justify-center p-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full max-w-xl h-56 sm:h-64 select-none"
          >
            {/* Grid Lines */}
            {[-6, -4, -2, 2, 4, 6].map((gx) => (
              <line
                key={`gx-${gx}`}
                x1={toSvgX(gx)}
                y1={0}
                x2={toSvgX(gx)}
                y2={height}
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            ))}
            {[-20, -10, 10, 20, 30].map((gy) => (
              <line
                key={`gy-${gy}`}
                x1={0}
                y1={toSvgY(gy)}
                x2={width}
                y2={toSvgY(gy)}
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            ))}

            {/* Axes */}
            <line x1={0} y1={originY} x2={width} y2={originY} stroke="#475569" strokeWidth="1.5" />
            <line x1={originX} y1={0} x2={originX} y2={height} stroke="#475569" strokeWidth="1.5" />

            {/* Axis Labels */}
            <text x={width - 15} y={originY - 8} fill="#94A3B8" fontSize="11" fontFamily="monospace">x</text>
            <text x={originX + 8} y={15} fill="#94A3B8" fontSize="11" fontFamily="monospace">y</text>

            {/* Parabola Curve */}
            <polyline
              fill="none"
              stroke="#06B6D4"
              strokeWidth="2.5"
              points={curvePoints}
            />

            {/* Root Markers */}
            {currentRoots.map((rx, idx) => (
              <g key={`root-${idx}`}>
                <circle
                  cx={toSvgX(rx)}
                  cy={originY}
                  r="6"
                  fill="#F43F5E"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <circle
                  cx={toSvgX(rx)}
                  cy={originY}
                  r="10"
                  fill="#F43F5E"
                  opacity="0.25"
                  className="animate-ping"
                />
                <text
                  x={toSvgX(rx)}
                  y={originY + (rx >= 0 ? 18 : 18)}
                  textAnchor="middle"
                  fill="#F43F5E"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  x = {rx >= 0 ? `+${rx.toFixed(1)}` : rx.toFixed(1)}
                </text>
              </g>
            ))}

            {/* Parabola Vertex */}
            <circle cx={originX} cy={toSvgY(-paramC)} r="4" fill="#A855F7" />
            <text
              x={originX + 8}
              y={toSvgY(-paramC) + 4}
              fill="#A855F7"
              fontSize="9"
              fontFamily="monospace"
            >
              Vertex (0, -{paramC})
            </text>
          </svg>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 px-1 pt-1">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              <span>Function f(x) = x² - {paramC}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Roots: x = ±{Math.sqrt(paramC).toFixed(1)}</span>
            </span>
          </div>
          <span className="italic text-slate-500">Drag slider above to adjust value of C</span>
        </div>
      </div>
    </div>
  );
};
