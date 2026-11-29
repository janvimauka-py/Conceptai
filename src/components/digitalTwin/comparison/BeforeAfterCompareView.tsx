import React from 'react';
import { DataProvenance } from '../../../types/digitalTwin';
import { DataProvenanceBadge } from '../../common/DataProvenanceBadge';

export interface ComparisonMetricRow {
  label: string;
  beforeEvent: string;
  duringEvent: string;
  afterSolution: string;
  provenance: DataProvenance;
}

interface BeforeAfterCompareViewProps {
  title: string;
  beforeCanvas: React.ReactNode;
  afterCanvas: React.ReactNode;
  beforeCaption: string;
  afterCaption: string;
  metrics: ComparisonMetricRow[];
  remainingLimitations: string;
}

export const BeforeAfterCompareView: React.FC<BeforeAfterCompareViewProps> = ({
  title,
  beforeCanvas,
  afterCanvas,
  beforeCaption,
  afterCaption,
  metrics,
  remainingLimitations,
}) => {
  return (
    <div className="bg-white rounded-card border border-slate-200 p-5 shadow-soft space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-extrabold text-studioText">
            Before / During Event vs. After Engineering Solution — {title}
          </h3>
          <p className="text-[11px] text-studioText-muted">
            Side-by-side synchronized 3D state comparison showing physical changes and calculated outcomes.
          </p>
        </div>
        <DataProvenanceBadge type="SIMULATED" />
      </div>

      {/* Side-by-Side 3D Viewports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-studioDanger/40 overflow-hidden bg-slate-900">
          <div className="px-3 py-2 bg-[#FDEEEF] border-b border-studioDanger/30 flex items-center justify-between text-xs">
            <span className="font-extrabold text-studioDanger">DURING EVENT (UNMITIGATED)</span>
            <span className="text-[11px] text-studioText-muted">{beforeCaption}</span>
          </div>
          <div className="h-[320px] relative">{beforeCanvas}</div>
        </div>

        <div className="rounded-xl border border-studioSuccess/40 overflow-hidden bg-slate-900">
          <div className="px-3 py-2 bg-[#EAF7F1] border-b border-studioSuccess/30 flex items-center justify-between text-xs">
            <span className="font-extrabold text-studioSuccess">AFTER ENGINEERING SOLUTION</span>
            <span className="text-[11px] text-studioText-muted">{afterCaption}</span>
          </div>
          <div className="h-[320px] relative">{afterCanvas}</div>
        </div>
      </div>

      {/* Calculated Outcomes Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-studioText-muted">
              <th className="py-2 pr-3">Metric</th>
              <th className="py-2 px-3">Before Event (Normal)</th>
              <th className="py-2 px-3 text-studioDanger">During Event (Failure)</th>
              <th className="py-2 px-3 text-studioSuccess">After Solution (Mitigated)</th>
              <th className="py-2 pl-3">Data Label</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {metrics.map((row, idx) => (
              <tr key={idx}>
                <td className="py-2 pr-3 font-bold text-studioText">{row.label}</td>
                <td className="py-2 px-3 font-mono text-studioText-muted">{row.beforeEvent}</td>
                <td className="py-2 px-3 font-mono font-bold text-studioDanger">
                  {row.duringEvent}
                </td>
                <td className="py-2 px-3 font-mono font-bold text-studioSuccess">
                  {row.afterSolution}
                </td>
                <td className="py-2 pl-3">
                  <DataProvenanceBadge type={row.provenance} compact />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 text-[11px] text-studioText">
        <strong className="text-amber-800">Remaining Limitations: </strong>
        {remainingLimitations}
      </div>
    </div>
  );
};
