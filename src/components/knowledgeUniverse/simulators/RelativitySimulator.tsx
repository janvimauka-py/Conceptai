import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Clock, Gauge, Rocket, Info } from 'lucide-react';

export const RelativitySimulator: React.FC = () => {
  const [velocityFraction, setVelocityFraction] = useState<number>(0.8); // v/c
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [earthTime, setEarthTime] = useState<number>(0);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  // Derived relativistic metrics
  const gamma = 1 / Math.sqrt(Math.max(0.0001, 1 - velocityFraction * velocityFraction));
  const spaceshipTime = earthTime / gamma;
  const contractedLengthPercent = Math.max(5, (1 / gamma) * 100);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Animation frame loop for moving spaceship & clocks
  useEffect(() => {
    let animationFrameId: number;
    let lastTimestamp = performance.now();

    const render = (now: number) => {
      const deltaSec = (now - lastTimestamp) / 1000;
      lastTimestamp = now;

      if (isPlaying) {
        setEarthTime((prev) => prev + deltaSec * 1.5);
      }

      // Draw canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const width = canvas.width;
          const height = canvas.height;

          // Background stars
          ctx.fillStyle = '#080c18';
          ctx.fillRect(0, 0, width, height);

          // Grid lines representing Minkowski spacetime grid
          ctx.strokeStyle = 'rgba(74, 121, 216, 0.15)';
          ctx.lineWidth = 1;
          const gridSpacing = 30;
          for (let x = 0; x < width; x += gridSpacing) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
          }
          for (let y = 0; y < height; y += gridSpacing) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
          }

          // Reference stationary station
          ctx.fillStyle = '#4A79D8';
          ctx.beginPath();
          ctx.arc(60, height / 2, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Station (v=0)', 60, height / 2 + 35);

          // Moving spaceship coordinates
          const baseShipLength = 90;
          const actualShipLength = Math.max(14, baseShipLength / gamma);
          const shipX = ((earthTime * 80 * velocityFraction) % (width + 120)) - 60;
          const shipY = height / 2;

          // Relativistic warp glow / Doppler color shift (blue shifted ahead, red shifted behind)
          const gradient = ctx.createLinearGradient(shipX - actualShipLength / 2, shipY, shipX + actualShipLength / 2, shipY);
          gradient.addColorStop(0, '#EF4444'); // Redshift trail
          gradient.addColorStop(0.5, '#8B5CF6'); // Core
          gradient.addColorStop(1, '#06B6D4'); // Blueshift prow

          // Spaceship hull
          ctx.save();
          ctx.translate(shipX, shipY);

          // Exhaust trail
          if (velocityFraction > 0.1) {
            ctx.fillStyle = 'rgba(6, 182, 212, 0.4)';
            ctx.beginPath();
            ctx.moveTo(-actualShipLength / 2, -6);
            ctx.lineTo(-actualShipLength / 2 - 30 * velocityFraction, 0);
            ctx.lineTo(-actualShipLength / 2, 6);
            ctx.fill();
          }

          // Spaceship polygon (contracted horizontally)
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.moveTo(actualShipLength / 2, 0); // Nose tip
          ctx.lineTo(-actualShipLength / 2, -18);
          ctx.lineTo(-actualShipLength * 0.3, 0);
          ctx.lineTo(-actualShipLength / 2, 18);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Cockpit light
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(actualShipLength * 0.15, 0, 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();

          // Label above ship
          ctx.fillStyle = '#E2E8F0';
          ctx.font = '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Moving Ship (L = ${contractedLengthPercent.toFixed(0)}% L₀)`, Math.min(width - 80, Math.max(80, shipX)), shipY - 32);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, velocityFraction, gamma, earthTime, contractedLengthPercent]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 text-white shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Rocket className="w-5 h-5" />
            </span>
            <h3 className="text-xl font-bold bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              Interactive Special Relativity Simulator
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time Einstein Lorentz transformations: Time Dilation & Length Contraction
          </p>
        </div>

        <button
          onClick={() => setShowExplanation(!showExplanation)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
        >
          <Info className="w-3.5 h-3.5 text-indigo-400" />
          {showExplanation ? 'Hide Theory' : 'Physics Theory'}
        </button>
      </div>

      {showExplanation && (
        <div className="mb-6 p-4 rounded-xl bg-indigo-950/40 border border-indigo-800/40 text-xs text-slate-300 leading-relaxed space-y-2">
          <p>
            <strong className="text-indigo-300">Why does this happen?</strong> In 1905, Albert Einstein postulated that the speed of light <em>c</em> is identical for all inertial observers. For light to travel at speed <em>c</em> relative to both a stationary observer and an observer moving inside a high-speed craft, <strong>time itself must slow down</strong> for the moving craft, and <strong>distances along the direction of motion must contract</strong>.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
              <span className="text-cyan-300 font-semibold">Time Dilation Formula:</span>
              <p className="font-mono text-indigo-200 mt-1">Δt = γ · Δt₀ = Δt₀ / √(1 - v²/c²)</p>
            </div>
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
              <span className="text-cyan-300 font-semibold">Length Contraction Formula:</span>
              <p className="font-mono text-indigo-200 mt-1">L = L₀ / γ = L₀ · √(1 - v²/c²)</p>
            </div>
          </div>
        </div>
      )}

      {/* Canvas Viewport */}
      <div className="relative rounded-xl overflow-hidden border border-slate-800 mb-6 bg-black">
        <canvas ref={canvasRef} width={800} height={220} className="w-full h-[220px] block" />
        <div className="absolute top-3 left-3 flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/60 text-xs">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-slate-300">Observer Frame: Stationary Earth Grid</span>
        </div>
      </div>

      {/* Metrics Dashboard */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Lorentz Factor (γ)</span>
            <Gauge className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-purple-300">
            {gamma >= 100 ? '∞' : gamma.toFixed(3)}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            {gamma > 1.5 ? `${gamma.toFixed(1)}x time slowdown` : 'Near classical limit'}
          </div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Stationary Earth Clock</span>
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-blue-300">
            {earthTime.toFixed(1)}s
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Observer proper time</div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Onboard Craft Clock</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-300">
            {spaceshipTime.toFixed(1)}s
          </div>
          <div className="text-[10px] text-emerald-400/80 mt-1">
            {(earthTime - spaceshipTime).toFixed(1)}s younger!
          </div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Spaceship Length</span>
            <Rocket className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-300">
            {contractedLengthPercent.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Of rest length L₀</div>
        </div>
      </div>

      {/* Velocity Slider & Controls */}
      <div className="space-y-4 bg-slate-800/40 border border-slate-800 rounded-xl p-4">
        <div>
          <div className="flex justify-between items-center text-xs mb-1.5">
            <span className="font-semibold text-slate-300">Spaceship Velocity (v / c):</span>
            <span className="font-mono font-bold text-cyan-400 text-sm">
              {(velocityFraction * 100).toFixed(0)}% c ({(velocityFraction * 299792).toLocaleString()} km/s)
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={0.995}
            step={0.005}
            value={velocityFraction}
            onChange={(e) => setVelocityFraction(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
        </div>

        {/* Speed Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 mr-1">Presets:</span>
            {[
              { label: '0.0c (Rest)', val: 0.0 },
              { label: '0.50c', val: 0.5 },
              { label: '0.80c', val: 0.8 },
              { label: '0.95c', val: 0.95 },
              { label: '0.99c', val: 0.99 },
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => setVelocityFraction(p.val)}
                className={`px-2.5 py-1 rounded text-xs transition-all ${
                  Math.abs(velocityFraction - p.val) < 0.02
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Resume'}
            </button>
            <button
              onClick={() => {
                setEarthTime(0);
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Reset Clocks"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
