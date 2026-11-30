import React, { useState, useMemo } from 'react';
import {
  SCIENTISTS_CATALOG,
  ScientistProfile,
  ScientistCategory,
} from '../../services/knowledgeUniverse/scientistsCatalog';
import {
  Compass,
  Search,
  Award,
  Sparkles,
  ArrowRight,
  Filter,
  CheckCircle2,
  Bookmark,
  ExternalLink,
  BookOpen,
  Atom,
  Binary,
  Globe,
  Layers,
  Heart,
  Calendar,
  MapPin,
} from 'lucide-react';

interface ScientistDiscoveryExplorerProps {
  onSelectScientist: (scientist: ScientistProfile) => void;
  selectedCategoryProp?: string;
}

type QuickFilterTag = 'all' | 'indian_pioneers' | 'women_in_science' | 'nobel_laureates' | 'ancient_masters';

function getCategoryBadge(cat: ScientistCategory) {
  switch (cat) {
    case 'mathematics':
      return { label: 'Mathematics', color: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40' };
    case 'physics':
      return { label: 'Physics', color: 'bg-indigo-950/80 text-indigo-300 border-indigo-500/40' };
    case 'computer_science':
      return { label: 'Logic & CS', color: 'bg-blue-950/80 text-blue-300 border-blue-500/40' };
    case 'astronomy':
      return { label: 'Astronomy', color: 'bg-amber-950/80 text-amber-300 border-amber-500/40' };
    case 'chemistry':
      return { label: 'Chemistry', color: 'bg-pink-950/80 text-pink-300 border-pink-500/40' };
    case 'biology_medicine':
      return { label: 'Biology & Med', color: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' };
    default:
      return { label: 'Science', color: 'bg-slate-900 text-slate-300 border-slate-700' };
  }
}

export const ScientistDiscoveryExplorer: React.FC<ScientistDiscoveryExplorerProps> = ({
  onSelectScientist,
  selectedCategoryProp = 'all',
}) => {
  const [activeCategory, setActiveCategory] = useState<string>(selectedCategoryProp);
  const [quickFilter, setQuickFilter] = useState<QuickFilterTag>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');

  // Sync if prop changes
  React.useEffect(() => {
    if (selectedCategoryProp) {
      setActiveCategory(selectedCategoryProp);
    }
  }, [selectedCategoryProp]);

  // Categories list
  const CATEGORIES: Array<{
    id: string;
    label: string;
    count: number;
    icon: React.ReactNode;
    color: string;
  }> = [
    {
      id: 'all',
      label: 'All Pioneers',
      count: SCIENTISTS_CATALOG.length,
      icon: <Globe className="w-4 h-4 text-sky-400" />,
      color: 'hover:border-sky-500',
    },
    {
      id: 'mathematics',
      label: 'A. Mathematics',
      count: SCIENTISTS_CATALOG.filter((s) => s.category === 'mathematics').length,
      icon: <Compass className="w-4 h-4 text-cyan-400" />,
      color: 'hover:border-cyan-500',
    },
    {
      id: 'physics',
      label: 'B. Physics',
      count: SCIENTISTS_CATALOG.filter((s) => s.category === 'physics').length,
      icon: <Atom className="w-4 h-4 text-indigo-400" />,
      color: 'hover:border-indigo-500',
    },
    {
      id: 'computer_science',
      label: 'C. Logic & CS',
      count: SCIENTISTS_CATALOG.filter((s) => s.category === 'computer_science').length,
      icon: <Binary className="w-4 h-4 text-blue-400" />,
      color: 'hover:border-blue-500',
    },
    {
      id: 'astronomy',
      label: 'Astronomy',
      count: SCIENTISTS_CATALOG.filter((s) => s.category === 'astronomy').length,
      icon: <Sparkles className="w-4 h-4 text-amber-400" />,
      color: 'hover:border-amber-500',
    },
    {
      id: 'chemistry',
      label: 'Chemistry',
      count: SCIENTISTS_CATALOG.filter((s) => s.category === 'chemistry').length,
      icon: <Layers className="w-4 h-4 text-pink-400" />,
      color: 'hover:border-pink-500',
    },
    {
      id: 'biology_medicine',
      label: 'Biology & Medicine',
      count: SCIENTISTS_CATALOG.filter((s) => s.category === 'biology_medicine').length,
      icon: <Heart className="w-4 h-4 text-emerald-400" />,
      color: 'hover:border-emerald-500',
    },
  ];

  // Filtering
  const filteredScientists = useMemo(() => {
    return SCIENTISTS_CATALOG.filter((s) => {
      // Category match
      const matchCat = activeCategory === 'all' || s.category === activeCategory;

      // Quick filter
      let matchQuick = true;
      if (quickFilter === 'indian_pioneers') {
        matchQuick = s.tags.includes('Indian Pioneer');
      } else if (quickFilter === 'women_in_science') {
        matchQuick = s.tags.includes('Women in Science');
      } else if (quickFilter === 'nobel_laureates') {
        matchQuick = Boolean(s.nobelPrize);
      } else if (quickFilter === 'ancient_masters') {
        matchQuick = s.historicalEra === 'ancient' || s.birthYear < 1000;
      }

      // Search match
      const q = searchQuery.toLowerCase().trim();
      let matchSearch = true;
      if (q) {
        matchSearch =
          s.name.toLowerCase().includes(q) ||
          s.fullName.toLowerCase().includes(q) ||
          s.nationality.toLowerCase().includes(q) ||
          s.tagline.toLowerCase().includes(q) ||
          s.field.some((f) => f.toLowerCase().includes(q)) ||
          s.majorDiscoveries.some((d) => d.toLowerCase().includes(q)) ||
          s.keyEquations.some((e) => e.toLowerCase().includes(q));
      }

      return matchCat && matchQuick && matchSearch;
    });
  }, [activeCategory, quickFilter, searchQuery]);

  return (
    <section id="scientist-explorer" className="space-y-6 pt-4">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-400/30 text-cyan-300 text-xs font-bold uppercase tracking-widest mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Interactive Scientist Catalog</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Scientist Discovery Explorer
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Dive into dedicated interactive profiles, authentic portraits, historical contexts, equations, and verified breakthroughs across Mathematics, Physics, Logic, Computer Science, and beyond.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 p-1 rounded-2xl">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'grid' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Detailed Cards ({filteredScientists.length})
          </button>
          <button
            onClick={() => setViewMode('compact')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'compact' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Compact Table
          </button>
        </div>
      </div>

      {/* Primary Category Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2.5 rounded-2xl border text-xs font-extrabold whitespace-nowrap flex items-center gap-2 transition-all shrink-0 ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/25 to-blue-500/25 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                  : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              } ${cat.color}`}
            >
              {cat.icon}
              <span>{cat.label}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${isActive ? 'bg-cyan-400 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'}`}>
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-slate-900/80 border border-slate-800/80 rounded-2xl p-3.5 backdrop-blur-md">
        {/* Search Input */}
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, equation, breakthrough, or country..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
          />
        </div>

        {/* Quick Filter Badges */}
        <div className="md:col-span-7 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          {[
            { id: 'all', label: 'All' },
            { id: 'indian_pioneers', label: 'Indian Pioneers (7)', icon: '🇮🇳' },
            { id: 'women_in_science', label: 'Women in Science (8)', icon: '👩‍🔬' },
            { id: 'nobel_laureates', label: 'Nobel Laureates (12+)', icon: '🏅' },
            { id: 'ancient_masters', label: 'Ancient Masters', icon: '📜' },
          ].map((qf) => (
            <button
              key={qf.id}
              onClick={() => setQuickFilter(qf.id as QuickFilterTag)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all ${
                quickFilter === qf.id
                  ? 'bg-cyan-400 text-slate-950 border-cyan-400 shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {qf.icon && <span className="mr-1">{qf.icon}</span>}
              {qf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scientist Cards Grid */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredScientists.map((scientist) => {
            const badge = getCategoryBadge(scientist.category);
            return (
              <div
                key={scientist.id}
                onClick={() => onSelectScientist(scientist)}
                className="group relative rounded-3xl bg-gradient-to-b from-slate-900/90 to-slate-950/90 border border-slate-800 hover:border-cyan-500/60 p-5 shadow-xl hover:shadow-[0_0_30px_rgba(56,189,248,0.18)] transition-all cursor-pointer flex flex-col justify-between overflow-hidden backdrop-blur-md"
              >
                {/* Background decorative subtle glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/15 transition-all" />

                <div>
                  {/* Top Row: Category Pill & Era */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${badge.color}`}>
                      {badge.label}
                    </span>
                    <span className="text-[11px] text-slate-400 font-bold flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {scientist.lifespan}
                    </span>
                  </div>

                  {/* Scientist Header: Avatar + Name + Nationality */}
                  <div className="flex items-start gap-3.5 mb-3.5">
                    {/* Portrait Avatar with fallback */}
                    <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-cyan-600 via-indigo-600 to-violet-600 p-[2px] shadow-md shrink-0 group-hover:scale-105 transition-transform">
                      <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center overflow-hidden text-cyan-300 font-black text-base border border-white/10">
                        {scientist.name.slice(0, 2).toUpperCase()}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-base font-extrabold text-white group-hover:text-cyan-300 transition-colors truncate">
                          {scientist.name}
                        </h3>
                        {scientist.nobelPrize && (
                          <span title={`Nobel Prize in ${scientist.nobelPrize.category} (${scientist.nobelPrize.year})`} className="shrink-0 text-xs">
                            🏅
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 font-medium flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                        {scientist.nationality}
                      </p>
                    </div>
                  </div>

                  {/* Special Badge if any */}
                  {scientist.specialBadge && (
                    <div className="mb-3 px-2.5 py-1 rounded-xl bg-cyan-950/40 border border-cyan-400/25 text-[11px] font-bold text-cyan-200">
                      ★ {scientist.specialBadge}
                    </div>
                  )}

                  {/* Tagline */}
                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed mb-4">
                    {scientist.tagline}
                  </p>

                  {/* Major Discovery Spotlight */}
                  <div className="space-y-1.5 mb-4 border-t border-slate-800/80 pt-3">
                    <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                      Key Breakthroughs:
                    </p>
                    <ul className="text-xs text-slate-300 space-y-1">
                      {scientist.majorDiscoveries.slice(0, 2).map((d, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 text-[11px] line-clamp-1">
                          <span className="text-cyan-400 font-black">•</span>
                          <span className="truncate">{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Key Equation Badge if available */}
                  {scientist.keyEquations && scientist.keyEquations.length > 0 && (
                    <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800 font-mono text-[11px] text-cyan-300 truncate">
                      {scientist.keyEquations[0]}
                    </div>
                  )}
                </div>

                {/* Card Footer: Explore Mind Button */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex flex-wrap gap-1">
                    {scientist.tags.slice(0, 2).map((tag, tIdx) => (
                      <span key={tIdx} className="text-[10px] px-2 py-0.5 rounded-lg bg-slate-800/80 text-slate-300 font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-400 group-hover:translate-x-1 transition-transform">
                    <span>Explore Mind</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Compact List View */
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/90 border-b border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-3.5 px-4">Scientist</th>
                  <th className="py-3.5 px-4">Discipline</th>
                  <th className="py-3.5 px-4">Lifespan &amp; Origin</th>
                  <th className="py-3.5 px-4">Key Discovery</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredScientists.map((scientist) => {
                  const badge = getCategoryBadge(scientist.category);
                  return (
                    <tr
                      key={scientist.id}
                      onClick={() => onSelectScientist(scientist)}
                      className="hover:bg-slate-850/60 transition-colors cursor-pointer group"
                    >
                      <td className="py-3 px-4 font-bold text-white flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-cyan-950 border border-cyan-400/40 text-cyan-300 font-black text-xs flex items-center justify-center">
                          {scientist.name.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <p className="group-hover:text-cyan-300 transition-colors font-extrabold">{scientist.name}</p>
                          <p className="text-[10px] text-slate-400 font-normal">{scientist.specialBadge || scientist.field.join(', ')}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.color}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        <p>{scientist.lifespan}</p>
                        <p className="text-[10px] text-slate-400">{scientist.nationality}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-300 max-w-xs truncate">
                        {scientist.majorDiscoveries[0]}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button className="px-3 py-1 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30 text-xs">
                          Profile &gt;
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
