import React from 'react';
import { EngineeringSolutionSpec } from '../../../types/digitalTwin';
import { DataProvenanceBadge } from '../../common/DataProvenanceBadge';

interface EngineeringSolutionsPanelProps {
  title: string;
  solutions: EngineeringSolutionSpec[];
  appliedSolutionIds: string[];
  onToggleSolution: (solutionId: string) => void;
  onCompareBeforeAfter?: () => void;
}

export const EngineeringSolutionsPanel: React.FC<EngineeringSolutionsPanelProps> = ({
  title,
  solutions,
  appliedSolutionIds,
  onToggleSolution,
  onCompareBeforeAfter,
}) => {
  return (
    <div className="bg-white rounded-card border border-slate-200 p-5 shadow-soft space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-extrabold text-studioText">
              Interactive Engineering Solutions — {title}
            </h3>
            <DataProvenanceBadge type="SIMULATED" compact />
          </div>
          <p className="text-[11px] text-studioText-muted mt-0.5">
            Apply real-world engineering interventions directly to the 3D model, re-run the event, and compare outcomes.
          </p>
        </div>

        {onCompareBeforeAfter && (
          <button
            onClick={onCompareBeforeAfter}
            className="px-3 py-1.5 rounded-lg bg-studioPrimary text-white text-xs font-bold hover:bg-studioPrimary-hover transition-colors"
          >
            Compare Before / After
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {solutions.map((sol) => {
          const isApplied = appliedSolutionIds.includes(sol.id);
          return (
            <div
              key={sol.id}
              className={`p-4 rounded-xl border space-y-2.5 flex flex-col justify-between transition-all ${
                isApplied
                  ? 'bg-[#EAF7F1] border-[#319B70]'
                  : 'bg-studioBg border-slate-200'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white border border-slate-200 text-studioText-muted">
                    {sol.category}
                  </span>
                  <span
                    className={`text-[10px] font-bold ${
                      isApplied ? 'text-studioSuccess' : 'text-studioText-muted'
                    }`}
                  >
                    {isApplied ? 'APPLIED TO 3D MODEL' : 'Not Installed'}
                  </span>
                </div>

                <h4 className="text-xs font-extrabold text-studioText">{sol.title}</h4>
                <p className="text-[11px] text-studioText leading-relaxed">{sol.description}</p>

                <div className="p-2 rounded-lg bg-white/85 border border-slate-200 text-[11px]">
                  <strong className="text-studioPrimary">3D Model Change: </strong>
                  {sol.whatChangesIn3D}
                </div>
                <div className="text-[10px] text-studioText-muted">
                  <strong>Limitation:</strong> {sol.limitations}
                </div>
              </div>

              <button
                onClick={() => onToggleSolution(sol.id)}
                className={`w-full py-2 rounded-lg text-xs font-bold transition-colors ${
                  isApplied
                    ? 'bg-white text-studioDanger border border-studioDanger/40 hover:bg-red-50'
                    : 'bg-studioPrimary text-white hover:bg-studioPrimary-hover'
                }`}
              >
                {isApplied ? 'Remove Intervention' : 'Apply Engineering Solution'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
