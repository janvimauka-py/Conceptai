import React, { useState } from 'react';
import { CS_CATALOG, CSModule } from '../../../services/knowledgeUniverse/csCatalog';
import { DSAVisualizer } from '../dsa/DSAVisualizer';
import { Terminal, Cpu, Sparkles, CheckCircle2 } from 'lucide-react';

interface CSUniverseProps {
  onAskAI?: (topic: string) => void;
}

export const CSUniverse: React.FC<CSUniverseProps> = ({ onAskAI }) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedModule, setSelectedModule] = useState<CSModule>(CS_CATALOG[0]);
  const [showDSAVisualizer, setShowDSAVisualizer] = useState<boolean>(true);

  const filteredModules = CS_CATALOG.filter((m) => {
    if (activeCategory === 'all') return true;
    return m.category === activeCategory;
  });

  return (
    <div className="space-y-6">
      {/* Interactive DSA Visualizer Section */}
      {showDSAVisualizer && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Live Algorithmic Execution Lab
            </span>
            <button
              onClick={() => setShowDSAVisualizer(false)}
              className="text-xs text-indigo-400 hover:underline"
            >
              Collapse Visualizer
            </button>
          </div>
          <DSAVisualizer />
        </div>
      )}

      {!showDSAVisualizer && (
        <button
          onClick={() => setShowDSAVisualizer(true)}
          className="w-full py-3 rounded-2xl bg-slate-900 border border-indigo-500/30 text-indigo-300 font-semibold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
        >
          <Cpu className="w-4 h-4 text-indigo-400" />
          Open Interactive DSA Visualizer (Bubble/QuickSort, Binary Search, Stack)
        </button>
      )}

      {/* Main CS Knowledge Modules */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
                <Terminal className="w-5 h-5" />
              </span>
              <h3 className="text-xl font-bold text-white">
                Computer Science, C & C++ Programming Library
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Low-level hardware architectures, memory management, pointers, modern C++ OOP, and data structures.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs bg-slate-950 p-1 rounded-xl border border-slate-800">
            {[
              { id: 'all', label: 'All Modules' },
              { id: 'fundamentals', label: 'Fundamentals' },
              { id: 'c_programming', label: 'C Language' },
              { id: 'cpp_programming', label: 'C++ & OOP' },
              { id: 'dsa', label: 'DSA' },
              { id: 'advanced_cs', label: 'Advanced CS' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all font-semibold ${
                  activeCategory === cat.id
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Modules Grid & Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Module Selector (5 cols) */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {filteredModules.map((m) => {
              const isSelected = selectedModule.id === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedModule(m)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-950/50 border-slate-800 hover:bg-slate-800/40 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold mb-1">
                    <span className="line-clamp-1">{m.title}</span>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
                      {m.category.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">{m.summary}</p>
                </div>
              );
            })}
          </div>

          {/* Module Inspector (7 cols) */}
          <div className="lg:col-span-7">
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-5">
              <div>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800 uppercase font-semibold">
                  {selectedModule.category.replace('_', ' ')}
                </span>
                <h4 className="text-lg font-bold text-white mt-2">{selectedModule.title}</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{selectedModule.summary}</p>
              </div>

              {/* Key Architectural Concepts */}
              <div>
                <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2">
                  Key Concepts & Invariants
                </div>
                <div className="space-y-1.5">
                  {selectedModule.keyConcepts.map((kc, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80 text-xs text-slate-200 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 mt-0.5 shrink-0" />
                      <span>{kc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Code Snippet (if available) */}
              {selectedModule.codeSnippet && (
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-cyan-300 uppercase tracking-wider">
                      Verified Code Implementation ({selectedModule.codeSnippet.language.toUpperCase()})
                    </span>
                  </div>
                  <pre className="p-4 rounded-xl bg-black border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed">
                    <code>{selectedModule.codeSnippet.code}</code>
                  </pre>
                  <p className="text-[11px] text-slate-400 mt-1.5 italic">
                    {selectedModule.codeSnippet.explanation}
                  </p>
                </div>
              )}

              {/* Practical Production Utility */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
                <strong className="text-indigo-400">Industry Production Utility: </strong>
                {selectedModule.practicalUse}
              </div>

              {/* Ask AI button */}
              {onAskAI && (
                <button
                  onClick={() => onAskAI(selectedModule.title)}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs text-white transition-colors flex items-center justify-center gap-2 shadow"
                >
                  <Sparkles className="w-4 h-4" />
                  Ask Gemini AI Tutor about "{selectedModule.title}"
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
