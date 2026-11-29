import React, { useState } from 'react';
import { PHYSICS_BRANCHES, PhysicsBranch, PhysicsTopic } from '../../../services/knowledgeUniverse/physicsCatalog';
import { RelativitySimulator } from '../simulators/RelativitySimulator';
import { QuantumWaveSimulator } from '../simulators/QuantumWaveSimulator';
import { ElectromagnetismSimulator } from '../simulators/ElectromagnetismSimulator';
import { Orbit, Sparkles, ChevronRight, CheckCircle2 } from 'lucide-react';

interface PhysicsUniverseProps {
  onAskAI?: (topic: string) => void;
}

export const PhysicsUniverse: React.FC<PhysicsUniverseProps> = ({ onAskAI }) => {
  const [selectedBranch, setSelectedBranch] = useState<PhysicsBranch>(PHYSICS_BRANCHES[0]);
  const [selectedTopic, setSelectedTopic] = useState<PhysicsTopic | null>(PHYSICS_BRANCHES[0].topics[0]);
  const [activeSimulator, setActiveSimulator] = useState<'relativity' | 'quantum' | 'em' | 'none'>('relativity');

  return (
    <div className="space-y-6">
      {/* Interactive 3D / Real-time Physics Simulators Section */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Sparkles className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-bold text-white">
              Interactive Physics Laboratories & 3D Visual Simulators
            </h3>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setActiveSimulator('relativity')}
              className={`px-3 py-1.5 rounded-lg transition-all font-semibold ${
                activeSimulator === 'relativity'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Relativity Lab
            </button>
            <button
              onClick={() => setActiveSimulator('quantum')}
              className={`px-3 py-1.5 rounded-lg transition-all font-semibold ${
                activeSimulator === 'quantum'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Quantum Double-Slit
            </button>
            <button
              onClick={() => setActiveSimulator('em')}
              className={`px-3 py-1.5 rounded-lg transition-all font-semibold ${
                activeSimulator === 'em'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Electromagnetism
            </button>
          </div>
        </div>

        {/* Simulator Display */}
        {activeSimulator === 'relativity' && <RelativitySimulator />}
        {activeSimulator === 'quantum' && <QuantumWaveSimulator />}
        {activeSimulator === 'em' && <ElectromagnetismSimulator />}
      </div>

      {/* Physics Branches Navigator */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <Orbit className="w-5 h-5 text-indigo-400" />
          The Physics Knowledge Universe: 9 Core Branches
        </h3>
        <p className="text-xs text-slate-400 mb-6">
          Explore Classical Mechanics, Electromagnetism, Thermodynamics, Optics, Relativity, Quantum Theory, and Modern Cosmology.
        </p>

        {/* Branch Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mb-6">
          {PHYSICS_BRANCHES.map((b) => (
            <button
              key={b.id}
              onClick={() => {
                setSelectedBranch(b);
                setSelectedTopic(b.topics[0] || null);
              }}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedBranch.id === b.id
                  ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md'
                  : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <div className="text-xs font-bold truncate">{b.name}</div>
              <div className="text-[10px] text-slate-400 mt-1">{b.topics.length} topics</div>
            </button>
          ))}
        </div>

        {/* Selected Branch Overview Banner */}
        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 mb-6">
          <h4 className="text-base font-bold text-indigo-300">{selectedBranch.name}</h4>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">{selectedBranch.overview}</p>
        </div>

        {/* Topics List & Detail Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Topics Accordion list (5 cols) */}
          <div className="lg:col-span-5 space-y-2">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Curated Topics ({selectedBranch.topics.length})
            </div>
            {selectedBranch.topics.map((t) => {
              const isSelected = selectedTopic?.id === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTopic(t)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-950/60 border-indigo-500/80 text-white shadow'
                      : 'bg-slate-950/40 border-slate-800 hover:bg-slate-800/50 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{t.title}</span>
                    <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'rotate-90 text-indigo-400' : 'text-slate-500'}`} />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{t.summary}</p>
                </div>
              );
            })}
          </div>

          {/* Detailed Topic View (7 cols) */}
          <div className="lg:col-span-7">
            {selectedTopic ? (
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-5">
                <div>
                  <h4 className="text-lg font-bold text-white">{selectedTopic.title}</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{selectedTopic.summary}</p>
                </div>

                {/* Key Concepts */}
                <div>
                  <div className="text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-2">
                    Key Theoretical Concepts
                  </div>
                  <div className="space-y-1.5">
                    {selectedTopic.keyConcepts.map((kc, kIdx) => (
                      <div key={kIdx} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 mt-0.5 shrink-0" />
                        <span>{kc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Key Equations */}
                {selectedTopic.keyEquations.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-purple-300 uppercase tracking-wider mb-2">
                      Core Governing Equations
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedTopic.keyEquations.map((eq, eIdx) => (
                        <div key={eIdx} className="px-3 py-1.5 rounded-lg bg-purple-950/40 border border-purple-800/40 font-mono text-xs font-bold text-purple-200">
                          {eq}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Real-World Applications */}
                <div>
                  <div className="text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-2">
                    Real-World Engineering Applications
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {selectedTopic.realWorldApplications.map((app, aIdx) => (
                      <div key={aIdx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                        • {app}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ask AI button */}
                {onAskAI && (
                  <div className="pt-2">
                    <button
                      onClick={() => onAskAI(selectedTopic.title)}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs text-white transition-colors flex items-center justify-center gap-2 shadow"
                    >
                      <Sparkles className="w-4 h-4" />
                      Explore "{selectedTopic.title}" with Gemini AI Tutor
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-64 rounded-2xl bg-slate-950/40 border border-slate-800 flex items-center justify-center text-slate-500 text-xs">
                Select a topic on the left to inspect its concepts and equations.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
