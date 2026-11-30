import React, { useState, useMemo } from 'react';
import { SCIENTISTS_CATALOG, ScientistProfile } from '../../../services/knowledgeUniverse/scientistsCatalog';
import { Search, Sparkles, BookOpen, ExternalLink, Compass, Award, X } from 'lucide-react';

interface ScientistsGalleryProps {
  onAskAI?: (topic: string) => void;
}

export const ScientistsGallery: React.FC<ScientistsGalleryProps> = ({ onAskAI }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedField, setSelectedField] = useState<string>('All');
  const [selectedScientist, setSelectedScientist] = useState<ScientistProfile | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'timeline'>('cards');

  // Filter scientists
  const filteredScientists = useMemo(() => {
    return SCIENTISTS_CATALOG.filter((s) => {
      const matchField = selectedField === 'All' || s.field.some((f) => f.toLowerCase().includes(selectedField.toLowerCase()));
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchField;

      const matchSearch =
        s.name.toLowerCase().includes(q) ||
        s.nationality.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.majorDiscoveries.some((d) => d.toLowerCase().includes(q)) ||
        s.keyEquations.some((e) => e.toLowerCase().includes(q));

      return matchField && matchSearch;
    });
  }, [searchQuery, selectedField]);

  // Chronologically sorted for timeline view
  const timelineSortedScientists = useMemo(() => {
    return [...filteredScientists].sort((a, b) => a.birthYear - b.birthYear);
  }, [filteredScientists]);

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
                <Compass className="w-5 h-5" />
              </span>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-300 bg-clip-text text-transparent">
                Meet the Scientists Who Changed the World
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Explore 20+ legendary minds, their revolutionary discoveries, equations, experiments, and lectures.
            </p>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-2">
            <div className="bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 text-xs flex items-center">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === 'cards' ? 'bg-amber-600 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Cards View
              </button>
              <button
                onClick={() => setViewMode('timeline')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === 'timeline' ? 'bg-amber-600 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Discovery Timeline
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar & Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scientists (e.g. Einstein, Curie, Newton, Schrödinger, Raman, Tesla)..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950/70 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs">
            {['All', 'Physics', 'Quantum', 'Mechanics', 'Electromagnetism', 'Cosmology'].map((field) => (
              <button
                key={field}
                onClick={() => setSelectedField(field)}
                className={`px-3 py-2 rounded-xl whitespace-nowrap transition-all border ${
                  selectedField === field
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 font-semibold'
                    : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {field}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* View Mode: Cards View */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredScientists.map((s) => (
            <div
              key={s.id}
              onClick={() => setSelectedScientist(s)}
              className="group bg-slate-900/70 border border-slate-800 hover:border-amber-500/60 rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:shadow-xl hover:shadow-amber-500/10 flex flex-col justify-between"
            >
              <div>
                {/* Top Badge: Lifespan & Avatar */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-lg group-hover:scale-105 transition-transform">
                    {s.name.split(' ').slice(-1)[0][0]}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700/60">
                    {s.lifespan}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                  {s.name}
                </h3>
                <div className="text-xs text-amber-400/90 font-medium mt-0.5">{s.nationality}</div>

                <p className="text-xs text-slate-400 line-clamp-3 mt-2.5 leading-relaxed">
                  {s.tagline}
                </p>

                {/* Key Equations preview */}
                {s.keyEquations.length > 0 && (
                  <div className="mt-3 p-2 rounded-lg bg-slate-950/70 border border-slate-800/80 font-mono text-xs text-cyan-300 truncate">
                    {s.keyEquations[0]}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span className="truncate max-w-[120px]">{s.field[0]}</span>
                <span className="text-amber-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  Read Profile →
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* View Mode: Chronological Timeline */
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl relative">
          <div className="absolute left-8 sm:left-1/2 top-10 bottom-10 w-0.5 bg-gradient-to-b from-amber-500 via-orange-500 to-purple-500 opacity-30" />

          <div className="space-y-8 relative">
            {timelineSortedScientists.map((s, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedScientist(s)}
                  className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 cursor-pointer group ${
                    isEven ? 'sm:flex-row-reverse' : ''
                  }`}
                >
                  {/* Content Card */}
                  <div className="w-full sm:w-[45%] bg-slate-800/40 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-500/50 p-4 rounded-xl transition-all shadow-md">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-amber-400">{s.birthYear}</span>
                      <span className="text-slate-400 font-mono">{s.lifespan}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                      {s.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{s.tagline}</p>
                    <div className="mt-2 text-[11px] text-cyan-300 font-mono line-clamp-1">
                      {s.majorDiscoveries[0]}
                    </div>
                  </div>

                  {/* Center Node on Timeline */}
                  <div className="w-7 h-7 rounded-full bg-slate-900 border-2 border-amber-400 flex items-center justify-center text-amber-300 text-xs font-bold z-10 shrink-0 group-hover:scale-125 transition-transform shadow-lg shadow-amber-500/30">
                    •
                  </div>

                  {/* Empty Spacer on other side for desktop zigzag */}
                  <div className="hidden sm:block sm:w-[45%]" />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Detailed Scientist Modal Popup */}
      {selectedScientist && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-6">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/30 to-orange-500/30 border border-amber-500/50 flex items-center justify-center text-amber-300 font-bold text-2xl shrink-0">
                  {selectedScientist.name.split(' ').slice(-1)[0][0]}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{selectedScientist.name}</h3>
                  <div className="text-xs text-amber-400 font-medium mt-0.5">
                    {selectedScientist.fullName} • {selectedScientist.nationality} ({selectedScientist.lifespan})
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {selectedScientist.field.map((f, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedScientist(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Biography */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 leading-relaxed">
              <h4 className="font-semibold text-amber-300 mb-1.5 uppercase tracking-wider text-[11px]">
                Biography & Legacy
              </h4>
              <p>{selectedScientist.biography}</p>
            </div>

            {/* Major Discoveries */}
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                Major Scientific Breakthroughs
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {selectedScientist.majorDiscoveries.map((disc, idx) => (
                  <li key={idx} className="p-2.5 rounded-lg bg-slate-800/40 border border-slate-800 text-slate-200 flex items-start gap-2">
                    <span className="text-amber-400 font-bold">✓</span>
                    <span>{disc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Key Equations */}
            {selectedScientist.keyEquations.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  Key Equations & Mathematical Formulations
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedScientist.keyEquations.map((eq, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-slate-950 border border-cyan-500/30 font-mono text-cyan-300 text-xs font-semibold">
                      {eq}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Modern Applications */}
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                Modern Technological Applications
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {selectedScientist.modernApplications.map((app, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-800/30 border border-slate-800 text-slate-300">
                    • {app}
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Lectures & Actions */}
            {Boolean(selectedScientist.recommendedLectures && selectedScientist.recommendedLectures.length > 0) && (
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-purple-400" />
                  Recommended Verified Lectures
                </h4>
                <div className="space-y-2">
                  {selectedScientist.recommendedLectures?.map((lec, idx) => (
                    <a
                      key={idx}
                      href={lec.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-xl bg-purple-950/20 hover:bg-purple-950/40 border border-purple-800/40 flex items-center justify-between text-xs text-purple-200 transition-colors block"
                    >
                      <div>
                        <div className="font-semibold text-white">{lec.title}</div>
                        <div className="text-[11px] text-purple-300">{lec.speakerOrHost} ({lec.platform})</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-purple-400 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
              {onAskAI && (
                <button
                  onClick={() => {
                    const name = selectedScientist.name;
                    setSelectedScientist(null);
                    onAskAI(name);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Explore {selectedScientist.name} with AI
                </button>
              )}

              <button
                onClick={() => setSelectedScientist(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
