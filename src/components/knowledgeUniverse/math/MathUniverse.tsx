import React, { useState } from 'react';
import { MATH_BRANCHES, MathBranch } from '../../../services/knowledgeUniverse/mathCatalog';
import { Calculator, Sparkles } from 'lucide-react';

interface MathUniverseProps {
  onAskAI?: (topic: string) => void;
}

export const MathUniverse: React.FC<MathUniverseProps> = ({ onAskAI }) => {
  const [selectedBranch, setSelectedBranch] = useState<MathBranch>(MATH_BRANCHES[0]);

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-pink-500/20 text-pink-400 rounded-xl border border-pink-500/30">
                <Calculator className="w-5 h-5" />
              </span>
              <h3 className="text-xl font-bold bg-gradient-to-r from-pink-400 via-purple-300 to-indigo-300 bg-clip-text text-transparent">
                The Mathematics Knowledge Universe & Scientific Bridges
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Pure mathematical structures and their direct engineering bridges powering Physics and Computer Science.
            </p>
          </div>
        </div>

        {/* Branch Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-6">
          {MATH_BRANCHES.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedBranch(b)}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedBranch.id === b.id
                  ? 'bg-pink-950/50 border-pink-500 text-white shadow-md'
                  : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <div className="text-xs font-bold truncate">{b.name}</div>
              <div className="text-[10px] text-pink-400/80 mt-1 line-clamp-1">{b.tagline}</div>
            </button>
          ))}
        </div>

        {/* Selected Branch Overview Banner */}
        <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-5">
          <div>
            <h4 className="text-xl font-bold text-white">{selectedBranch.name}</h4>
            <p className="text-xs text-pink-300 font-medium mt-0.5">{selectedBranch.tagline}</p>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">{selectedBranch.description}</p>
          </div>

          {/* Key Theorems and Formulas */}
          <div>
            <div className="text-xs font-semibold text-purple-300 uppercase tracking-wider mb-3">
              Foundational Theorems & Governing Formulas
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedBranch.keyTheoremsAndFormulas.map((thm, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2"
                >
                  <div className="text-xs font-bold text-white">{thm.name}</div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-purple-500/30 font-mono text-cyan-300 text-sm font-bold text-center">
                    {thm.formula}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-relaxed">{thm.explanation}</div>
                </div>
              ))}
            </div>
          </div>

          {/* The Bridges to Physics and Computer Science */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-800/40 space-y-1.5">
              <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-400" />
                Direct Bridge to Physics
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{selectedBranch.physicsBridge}</p>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-950/40 to-slate-900 border border-emerald-800/40 space-y-1.5">
              <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Direct Bridge to Computer Science & AI
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{selectedBranch.csBridge}</p>
            </div>
          </div>

          {/* Ask AI Tutor */}
          {onAskAI && (
            <div className="pt-2">
              <button
                onClick={() => onAskAI(selectedBranch.name)}
                className="w-full py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 font-semibold text-xs text-white transition-colors flex items-center justify-center gap-2 shadow"
              >
                <Sparkles className="w-4 h-4" />
                Explore "{selectedBranch.name}" with Gemini AI Tutor
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
