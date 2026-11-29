import React from 'react';
import { User, X, ShieldCheck, Wrench, Sparkles } from 'lucide-react';
import { HumanCharacterSpec, HumanCharacterStatus } from '../../../types/digitalTwin';
import { DataProvenanceBadge } from '../../common/DataProvenanceBadge';

interface HumanViewportOverlayCardProps {
  character: HumanCharacterSpec | null;
  onClose: () => void;
  onOpenSolutions?: () => void;
  highlightAffected: boolean;
  onToggleHighlightAffected?: () => void;
  affectedCount: number;
  totalCount: number;
}

const STATUS_STYLE: Record<HumanCharacterStatus, { badge: string; label: string }> = {
  normal: { badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', label: 'Normal' },
  attention: { badge: 'bg-amber-100 text-amber-800 border-amber-200', label: 'Attention Required' },
  critical: { badge: 'bg-rose-100 text-rose-800 border-rose-200', label: 'Critical Impact' },
  improved: { badge: 'bg-cyan-100 text-cyan-800 border-cyan-200', label: 'Improved After Fix' },
};

export const HumanViewportOverlayCard: React.FC<HumanViewportOverlayCardProps> = ({
  character,
  onClose,
  onOpenSolutions,
  highlightAffected,
  onToggleHighlightAffected,
  affectedCount,
  totalCount,
}) => {
  if (!character) return null;
  const st = STATUS_STYLE[character.status];

  return (
    <div className="absolute bottom-3 right-3 z-20 w-72 sm:w-80 bg-white/95 backdrop-blur-md rounded-xl border border-slate-200 shadow-lg p-3.5 text-studioText pointer-events-auto space-y-2.5">
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2 min-w-0">
          <span className="p-1.5 rounded-lg bg-[#526FC4]/10 text-[#526FC4] flex-shrink-0">
            <User className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs font-extrabold text-studioText truncate">{character.label}</h4>
              <DataProvenanceBadge type="HYPOTHETICAL" compact />
            </div>
            <p className="text-[11px] font-semibold text-[#526FC4] truncate">
              {character.role} • {character.locationLabel}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          title="Close human card"
          className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 text-[10px]">
        <span className={`px-2 py-0.5 rounded-full border font-bold ${st.badge}`}>{st.label}</span>
        <span className="text-slate-500 font-medium">
          {affectedCount}/{totalCount} people affected in view
        </span>
      </div>

      <div className="space-y-1.5 text-[11px] leading-snug">
        <div>
          <span className="font-bold text-slate-500 uppercase text-[9px] block">
            Hypothetical Situation
          </span>
          <p className="text-studioText">{character.situation}</p>
        </div>

        <div className="flex items-start gap-1.5 bg-slate-50 p-2 rounded-lg border border-slate-200/70">
          <ShieldCheck className="w-3.5 h-3.5 text-[#319B70] flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-500 uppercase text-[9px] block">
              Staff &amp; Response Action
            </span>
            <p className="text-studioText">{character.staffResponse || character.supportAvailable}</p>
          </div>
        </div>

        {character.recommendedSolution && (
          <div className="flex items-start gap-1.5 bg-[#526FC4]/5 p-2 rounded-lg border border-[#526FC4]/20">
            <Wrench className="w-3.5 h-3.5 text-[#526FC4] flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#526FC4] uppercase text-[9px] block">
                Relevant Engineering Solution
              </span>
              <p className="text-studioText">{character.recommendedSolution}</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-1.5 pt-1">
        {onToggleHighlightAffected && (
          <button
            onClick={onToggleHighlightAffected}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
              highlightAffected
                ? 'bg-[#D99B42]/15 text-[#9F6B1D] border-[#D99B42]/40'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-3 h-3 inline mr-1" />
            {highlightAffected ? 'Outlines ON' : 'Highlight Affected'}
          </button>
        )}
        {onOpenSolutions && (
          <button
            onClick={onOpenSolutions}
            className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#319B70] hover:bg-[#27825D] text-white transition-colors ml-auto"
          >
            Apply Engineering Solution
          </button>
        )}
      </div>
    </div>
  );
};
