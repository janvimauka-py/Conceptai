import React, { useState } from 'react';
import { TrendingUp, BarChart3, LineChart, DollarSign } from 'lucide-react';
import { ChartData } from '../../types/universalAI';

interface FinancialChartViewerProps {
  chartData: ChartData;
  title?: string;
  description?: string;
}

export const FinancialChartViewer: React.FC<FinancialChartViewerProps> = ({
  chartData,
  title = 'Financial & Economic Asset Analysis',
  description = 'Interactive historical performance and market metrics',
}) => {
  const [activeDatasetIdx, setActiveDatasetIdx] = useState(0);

  const labels = chartData.labels || ['2020', '2021', '2022', '2023', '2024'];
  const datasets = chartData.datasets || [
    { label: 'S&P 500 Index ($)', values: [3200, 3756, 4766, 3839, 4769] },
  ];

  const currentDataset = datasets[activeDatasetIdx] || datasets[0];
  const values = currentDataset.values;
  const maxVal = Math.max(...values, 1);
  const minVal = Math.min(...values, 0);

  const range = maxVal - minVal || 1;

  return (
    <div className="space-y-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30 p-5 md:p-6 shadow-xl backdrop-blur-md text-slate-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">{title}</h3>
            <p className="text-[11px] text-emerald-400/80 font-medium">{description}</p>
          </div>
        </div>

        {/* Dataset Switcher Tabs */}
        {datasets.length > 1 && (
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            {datasets.map((d, idx) => (
              <button
                key={idx}
                onClick={() => setActiveDatasetIdx(idx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeDatasetIdx === idx
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bar / Column Chart Visualizer */}
      <div className="space-y-3 rounded-xl bg-slate-950/80 p-4 border border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800/80">
          <span className="font-semibold text-slate-300">{currentDataset.label}</span>
          <span className="font-mono text-emerald-400 text-[11px]">
            Peak: {maxVal.toLocaleString()}
          </span>
        </div>

        {/* Visual Bar Columns */}
        <div className="flex items-end justify-between gap-2 sm:gap-4 h-48 pt-6 pb-2 px-2">
          {values.map((val, idx) => {
            const heightPercent = Math.max(12, Math.round(((val - minVal * 0.8) / (range * 1.1)) * 100));
            const isLatest = idx === values.length - 1;

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                {/* Tooltip on Hover */}
                <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-mono text-cyan-300 font-bold bg-slate-900 px-1.5 py-0.5 rounded border border-slate-700 whitespace-nowrap -mb-1">
                  {val.toLocaleString()}
                </span>

                {/* Animated Column Bar */}
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-t-lg transition-all duration-500 relative flex items-start justify-center pt-1 group-hover:brightness-125 ${
                    isLatest
                      ? 'bg-gradient-to-t from-emerald-600 to-cyan-400 shadow-md shadow-emerald-500/20'
                      : 'bg-gradient-to-t from-slate-700 to-indigo-500'
                  }`}
                >
                  <span className="text-[9px] font-mono font-bold text-white/90">
                    {val > 999 ? `${(val / 1000).toFixed(1)}k` : val}
                  </span>
                </div>

                {/* Label (Year or Category) */}
                <span className="text-[10px] font-mono text-slate-400 truncate max-w-[60px] text-center">
                  {labels[idx] || `Item ${idx + 1}`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Key Financial Takeaways */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5">
          <DollarSign className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Liquidity & Depth</div>
            <div className="text-white font-bold">Continuous Auction</div>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5">
          <BarChart3 className="w-4 h-4 text-cyan-400 shrink-0" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Primary vs Secondary</div>
            <div className="text-white font-bold">Capital Allocation</div>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5">
          <LineChart className="w-4 h-4 text-purple-400 shrink-0" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Risk & Return</div>
            <div className="text-white font-bold">Compounded Growth</div>
          </div>
        </div>
      </div>
    </div>
  );
};
