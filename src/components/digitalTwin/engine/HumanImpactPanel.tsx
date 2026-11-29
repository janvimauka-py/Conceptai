import React from 'react';
import {
  HumanCharacterSpec,
  HumanImpactStage,
  HumanCharacterStatus,
} from '../../../types/digitalTwin';
import { DataProvenanceBadge } from '../../common/DataProvenanceBadge';

interface HumanImpactPanelProps {
  stage: HumanImpactStage;
  onSelectStage?: (stage: HumanImpactStage) => void;
  characters: HumanCharacterSpec[];
  selectedCharacterId: string | null;
  onSelectCharacter: (char: HumanCharacterSpec) => void;
  stageNarrative: string;
}

const STAGES: HumanImpactStage[] = ['NORMAL', 'EVENT', 'IMPACT', 'RESPONSE', 'SOLUTION'];

const STATUS_BADGE: Record<
  HumanCharacterStatus,
  { bg: string; text: string; border: string; label: string }
> = {
  normal: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    label: 'Normal',
  },
  attention: {
    bg: 'bg-[#FDF5EA]',
    text: 'text-[#9F6B1D]',
    border: 'border-[#D99B42]/40',
    label: 'Attention required',
  },
  critical: {
    bg: 'bg-[#FDEEEF]',
    text: 'text-[#A6353D]',
    border: 'border-[#D85D65]/40',
    label: 'Simulated critical impact',
  },
  improved: {
    bg: 'bg-[#EAF7F1]',
    text: 'text-[#21704F]',
    border: 'border-[#319B70]/40',
    label: 'Improved condition after solution',
  },
};

export const HumanImpactPanel: React.FC<HumanImpactPanelProps> = ({
  stage,
  onSelectStage,
  characters,
  selectedCharacterId,
  onSelectCharacter,
  stageNarrative,
}) => {
  const selectedChar =
    characters.find((c) => c.id === selectedCharacterId) || characters[0] || null;

  return (
    <div className="bg-white rounded-card border border-slate-200 p-5 shadow-soft space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-extrabold text-studioText">
              Human Impact &amp; Simulated Response Analysis
            </h3>
            <DataProvenanceBadge type="HYPOTHETICAL" compact />
          </div>
          <p className="text-[11px] text-studioText-muted mt-0.5">
            All people and roles shown are fictional simulated agents demonstrating infrastructure dependence. No real casualty counts are claimed.
          </p>
        </div>
      </div>

      {/* 5 Human Impact Stages Stepper */}
      <div className="grid grid-cols-5 gap-1.5">
        {STAGES.map((st, idx) => {
          const active = st === stage;
          return (
            <button
              key={st}
              onClick={() => onSelectStage && onSelectStage(st)}
              className={`py-2 px-2 rounded-lg text-center border text-[11px] font-bold transition-colors ${
                active
                  ? 'bg-studioPrimary text-white border-studioPrimary'
                  : 'bg-studioBg text-studioText-muted border-slate-200 hover:text-studioText'
              }`}
            >
              <div>
                {idx + 1}. {st}
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-3 rounded-lg bg-studioBg border border-slate-200 text-xs text-studioText leading-relaxed">
        <span className="font-bold text-studioPrimary">Stage Summary ({stage}): </span>
        {stageNarrative}
      </div>

      {/* Selectable Simulated People & Detailed Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 space-y-1.5 max-h-60 overflow-y-auto pr-1">
          {characters.map((ch) => {
            const b = STATUS_BADGE[ch.status];
            const isSel = selectedChar?.id === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => onSelectCharacter(ch)}
                className={`w-full p-2.5 rounded-lg border text-left transition-all flex items-center justify-between gap-2 ${
                  isSel
                    ? 'bg-studioPrimary/5 border-studioPrimary'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-studioText">{ch.label}</div>
                  <div className="text-[11px] text-studioText-muted">
                    {ch.role} • {ch.locationLabel}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded border text-[10px] font-bold whitespace-nowrap ${b.bg} ${b.text} ${b.border}`}
                >
                  {b.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-6">
          {selectedChar ? (
            <div className="p-4 rounded-xl bg-studioBg border border-slate-200 space-y-3 h-full">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-studioText">{selectedChar.label}</h4>
                  <p className="text-[11px] text-studioPrimary font-semibold">
                    {selectedChar.role} — {selectedChar.locationLabel}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                    STATUS_BADGE[selectedChar.status].bg
                  } ${STATUS_BADGE[selectedChar.status].text} ${
                    STATUS_BADGE[selectedChar.status].border
                  }`}
                >
                  {STATUS_BADGE[selectedChar.status].label}
                </span>
              </div>

              <div className="text-xs text-studioText space-y-1.5">
                <p>
                  <strong className="text-studioText-muted uppercase text-[10px] block">
                    Hypothetical Situation:
                  </strong>
                  {selectedChar.situation}
                </p>
                <div>
                  <strong className="text-studioText-muted uppercase text-[10px] block mb-1">
                    Dependent Infrastructure Systems:
                  </strong>
                  <div className="flex flex-wrap gap-1">
                    {selectedChar.affectedSystems.map((sys, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium text-studioText"
                      >
                        {sys}
                      </span>
                    ))}
                  </div>
                </div>
                <p>
                  <strong className="text-studioText-muted uppercase text-[10px] block">
                    Staff / Support Response Available:
                  </strong>
                  {selectedChar.supportAvailable}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-studioBg border border-slate-200 text-xs text-studioText-muted text-center">
              Select a person in the 3D scene or roster to inspect simulated human impact.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
