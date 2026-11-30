import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Sparkles,
  ChevronRight,
  Filter,
  ArrowRight,
  Atom,
  Cpu,
  Layers,
  Zap,
  Globe,
  Binary,
} from 'lucide-react';
import {
  TIMELINE_EPOCHS,
  TIMELINE_MILESTONES,
  TimelineMilestone,
} from '../../services/knowledgeUniverse/theoriesAndTimelineCatalog';

interface DiscoveryTimelineSectionProps {
  onSelectScientist: (scientistId: string) => void;
  onSelectDiscovery: (discoveryId: string) => void;
}

export const DiscoveryTimelineSection: React.FC<DiscoveryTimelineSectionProps> = ({
  onSelectScientist,
  onSelectDiscovery,
}) => {
  const [selectedEpoch, setSelectedEpoch] = useState<string>('all');
  const [selectedMilestone, setSelectedMilestone] = useState<TimelineMilestone | null>(null);

  const filteredMilestones = useMemo(() => {
    if (selectedEpoch === 'all') return TIMELINE_MILESTONES;
    return TIMELINE_MILESTONES.filter((m) => m.epoch === selectedEpoch);
  }, [selectedEpoch]);

  const getMilestoneIcon = (iconName: string) => {
    switch (iconName) {
      case 'Atom':
        return <Atom className="w-4 h-4 text-sky-400" />;
      case 'Cpu':
        return <Cpu className="w-4 h-4 text-indigo-400" />;
      case 'Zap':
        return <Zap className="w-4 h-4 text-amber-400" />;
      case 'Binary':
        return <Binary className="w-4 h-4 text-emerald-400" />;
      case 'Globe':
        return <Globe className="w-4 h-4 text-teal-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-cyan-400" />;
    }
  };

  return (
    <section className="relative py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
          <Calendar className="w-3.5 h-3.5" />
          <span>Interactive Chronological Journey</span>
        </div>

        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Scientific Discovery Timeline
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
          Journey through 2,600 years of human inquiry—from ancient Greek geometry and Indian decimal arithmetic to general relativity, quantum mechanics, and AI.
        </p>
      </div>

      {/* Epoch Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none justify-start lg:justify-center mb-8">
        <button
          onClick={() => setSelectedEpoch('all')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap border ${
            selectedEpoch === 'all'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900/80 text-slate-400 hover:text-white border-slate-800'
          }`}
        >
          All Epochs ({TIMELINE_MILESTONES.length})
        </button>

        {TIMELINE_EPOCHS.map((epoch) => {
          const isSelected = selectedEpoch === epoch.id;
          return (
            <button
              key={epoch.id}
              onClick={() => setSelectedEpoch(epoch.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap border flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white border-slate-800'
              }`}
            >
              <span>{epoch.name}</span>
              <span className="text-[10px] text-slate-500 font-mono">({epoch.timeRange})</span>
            </button>
          );
        })}
      </div>

      {/* Timeline Grid / Stream */}
      <div className="relative">
        {/* Center line for desktop */}
        <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyan-500 via-indigo-500 to-transparent -translate-x-1/2 opacity-30" />

        <div className="space-y-6 lg:space-y-8">
          {filteredMilestones.map((item, index) => {
            const isEven = index % 2 === 0;
            return (
              <div
                key={item.id}
                className={`relative flex flex-col lg:flex-row items-center ${
                  isEven ? 'lg:flex-row-reverse' : ''
                }`}
              >
                {/* Center Node Indicator */}
                <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#080F22] border-2 border-cyan-400 items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.6)] z-10">
                  {getMilestoneIcon(item.icon)}
                </div>

                {/* Milestone Card */}
                <div className={`w-full lg:w-[46%] ${isEven ? 'lg:pl-8' : 'lg:pr-8'}`}>
                  <div
                    onClick={() => setSelectedMilestone(item)}
                    className="p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-[#0B152A] to-[#070D1E] border border-slate-800 hover:border-cyan-500/50 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-[0_0_25px_rgba(6,182,212,0.15)] group"
                  >
                    {/* Top Row: Year and Epoch */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-xs font-mono font-bold text-cyan-300">
                          {item.yearDisplay}
                        </span>
                        <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                          {item.epochTitle}
                        </span>
                      </div>
                      <div className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg bg-slate-900 border border-slate-800">
                        {getMilestoneIcon(item.icon)}
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition">
                      {item.title}
                    </h3>

                    {/* Primary Scientist Link */}
                    <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-300">
                      <span>Pioneer:</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectScientist(item.scientistId);
                        }}
                        className="text-cyan-400 font-semibold hover:underline flex items-center gap-1"
                      >
                        <span>{item.scientistName}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Summary */}
                    <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {item.summary}
                    </p>

                    {/* Significance Strip */}
                    <div className="mt-3 p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs text-slate-400 leading-relaxed">
                      <strong className="text-cyan-300">Impact: </strong>
                      {item.significance}
                    </div>

                    {/* Action Links */}
                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      {item.relatedDiscoveryId ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectDiscovery(item.relatedDiscoveryId!);
                          }}
                          className="flex items-center gap-1 text-cyan-400 font-medium hover:text-cyan-300 transition"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>View Interactive Discovery</span>
                        </button>
                      ) : (
                        <span className="text-slate-500">Historical Milestone</span>
                      )}

                      <span className="text-slate-400 group-hover:text-cyan-300 transition flex items-center gap-1">
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Milestone Detail Modal */}
      {selectedMilestone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="fixed inset-0" onClick={() => setSelectedMilestone(null)} />
          <div className="relative w-full max-w-lg bg-[#0A1224] border border-cyan-500/40 rounded-2xl p-6 shadow-2xl text-slate-100 z-10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-md bg-cyan-950 border border-cyan-500/40 text-xs font-mono font-bold text-cyan-300">
                {selectedMilestone.yearDisplay} • {selectedMilestone.epochTitle}
              </span>
              <button
                onClick={() => setSelectedMilestone(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <h3 className="text-xl font-bold text-white">{selectedMilestone.title}</h3>

            <div className="text-xs text-slate-300 flex items-center gap-1.5">
              <span>Primary Pioneer:</span>
              <button
                onClick={() => {
                  const id = selectedMilestone.scientistId;
                  setSelectedMilestone(null);
                  onSelectScientist(id);
                }}
                className="text-cyan-400 font-semibold hover:underline"
              >
                {selectedMilestone.scientistName} →
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-sm text-slate-200 leading-relaxed space-y-3">
              <p>{selectedMilestone.detailedText}</p>
              <div className="text-xs text-slate-400 border-t border-slate-800 pt-2">
                <strong className="text-cyan-300">Historical Significance: </strong>
                {selectedMilestone.significance}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {selectedMilestone.relatedDiscoveryId && (
                <button
                  onClick={() => {
                    const discId = selectedMilestone.relatedDiscoveryId!;
                    setSelectedMilestone(null);
                    onSelectDiscovery(discId);
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition"
                >
                  Open Interactive Discovery
                </button>
              )}
              <button
                onClick={() => setSelectedMilestone(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
