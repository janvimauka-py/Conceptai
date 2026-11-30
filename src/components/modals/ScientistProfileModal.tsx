import React, { useState } from 'react';
import {
  X,
  Award,
  Sparkles,
  BookOpen,
  Calculator,
  Compass,
  Cpu,
  ExternalLink,
  FlaskConical,
  Globe,
  Quote,
  Lightbulb,
  CheckCircle2,
  Share2,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { ScientistProfile } from '../../services/knowledgeUniverse/scientistTypes';
import { useProgress } from '../../context/ProgressContext';

interface ScientistProfileModalProps {
  scientist: ScientistProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectRelatedScientist?: (scientistId: string) => void;
  onExploreDiscovery?: (discoveryTitle: string) => void;
}

type TabType = 'overview' | 'discoveries' | 'equations' | 'experiments' | 'facts' | 'references';

export const ScientistProfileModal: React.FC<ScientistProfileModalProps> = ({
  scientist,
  isOpen,
  onClose,
  onSelectRelatedScientist,
  onExploreDiscovery,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isStudied, setIsStudied] = useState(false);
  const { markDailyItemCompleted } = useProgress();

  if (!isOpen || !scientist) return null;

  // Normalized properties across formats
  const portrait = scientist.avatarUrl || scientist.portraitUrl;
  const country = scientist.country || scientist.nationality;
  const lifespan = scientist.lifeSpan || scientist.lifespan;
  const summary = scientist.summary || scientist.tagline;
  const epoch = scientist.epoch || scientist.eraName;
  const bio = scientist.earlyLifeAndEducation || scientist.educationAndEarlyLife || scientist.biography;
  const fields = scientist.subDisciplines || scientist.field || [];
  const tags = scientist.tags || [];
  const quote = scientist.quote || scientist.tagline;
  const facts = scientist.interestingFacts || scientist.verifiedFacts || [];
  const experiments = scientist.famousExperiments || [];
  const applications = scientist.modernApplications || [];
  const equations = scientist.famousEquations || [];
  
  const discoveries = (scientist.discoveriesAndTheories && scientist.discoveriesAndTheories.length > 0)
    ? scientist.discoveriesAndTheories
    : (scientist.majorDiscoveries || []).map((d: any, idx: number) => {
        if (typeof d === 'string') {
          return {
            id: `disc_${idx}`,
            title: d,
            type: 'Discovery' as const,
            year: lifespan,
            description: d,
            significance: 'Fundamental breakthrough in scientific history.',
          };
        }
        return d;
      });

  const references = (scientist.referenceLinks && scientist.referenceLinks.length > 0)
    ? scientist.referenceLinks
    : (scientist.referencesAndFurtherReading || []).map((r) => ({
        label: r.title,
        url: r.url,
      }));

  const handleMarkAsStudied = async () => {
    setIsStudied(true);
    try {
      if (scientist.category === 'mathematics') {
        await markDailyItemCompleted('math');
      } else if (scientist.category === 'computer_science') {
        await markDailyItemCompleted('logical');
      } else {
        await markDailyItemCompleted('technical');
      }
    } catch {
      // Progress gracefully handled
    }
  };

  const getTagColor = (type?: string) => {
    switch (type) {
      case 'Discovery':
      case 'discovery':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Theory':
      case 'theory':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
      case 'Invention':
      case 'invention':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'Contribution':
      case 'contribution':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      {/* Click outside backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Main Modal Card */}
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#070D1C] border border-cyan-500/30 rounded-2xl sm:rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.18)] overflow-hidden z-10 text-slate-100">
        
        {/* Top Gradient Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500" />

        {/* Header Hero */}
        <div className="relative p-6 sm:p-8 bg-gradient-to-b from-[#0F1C36] to-[#070D1C] border-b border-slate-800/80">
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Action buttons (Close / Mark) */}
          <div className="absolute top-5 right-5 flex items-center gap-2">
            <button
              onClick={handleMarkAsStudied}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                isStudied
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-800/80 border-slate-700/80 text-slate-300 hover:border-cyan-500/50 hover:text-white'
              }`}
              title="Record to learning progress"
            >
              <CheckCircle2 className={`w-3.5 h-3.5 ${isStudied ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>{isStudied ? 'Studied' : 'Mark as Learned'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700/80 border border-slate-700 transition"
              aria-label="Close profile"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-7">
            {/* Scientist Portrait / Avatar */}
            <div className="relative flex-shrink-0 group">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.3)] bg-[#0B152A] flex items-center justify-center">
                {portrait ? (
                  <img
                    src={portrait}
                    alt={scientist.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center w-full h-full text-cyan-300 font-bold text-2xl">
                    {scientist.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-slate-900 border border-cyan-500/50 text-[10px] text-cyan-300 uppercase tracking-wider font-semibold">
                {scientist.category.replace('_', ' ')}
              </div>
            </div>

            {/* Basic Info */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-md bg-cyan-950/60 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
                  {epoch}
                </span>
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-800/80 border border-slate-700 text-xs text-slate-300">
                  <Globe className="w-3 h-3 text-cyan-400" />
                  {country}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-indigo-950/50 border border-indigo-500/30 text-xs text-indigo-300 font-mono">
                  {lifespan}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex flex-wrap items-center justify-center sm:justify-start gap-2">
                {scientist.name}
                {scientist.nativeName && (
                  <span className="text-base font-normal text-slate-400">({scientist.nativeName})</span>
                )}
              </h2>

              <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-2xl">
                {summary}
              </p>

              {/* Nobel Prize Highlight Badge if available */}
              {scientist.nobelPrize && (
                <div className="mt-3.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
                  <Award className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>
                    <strong>Nobel Prize in {scientist.nobelPrize.category} ({scientist.nobelPrize.year}):</strong>{' '}
                    <span className="text-amber-200/90 italic">"{scientist.nobelPrize.citation}"</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Quote Strip */}
          {quote && (
            <div className="mt-5 p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 flex items-start gap-3">
              <Quote className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs italic text-cyan-200/90 leading-relaxed">
                "{quote}"
              </p>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-6 pt-3 pb-2 bg-[#0A1224] border-b border-slate-800 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Early Life & Bio</span>
          </button>

          <button
            onClick={() => setActiveTab('discoveries')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
              activeTab === 'discoveries'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Breakthroughs ({discoveries.length})</span>
          </button>

          {equations.length > 0 && (
            <button
              onClick={() => setActiveTab('equations')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'equations'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Key Equations ({equations.length})</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('experiments')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
              activeTab === 'experiments'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>Lab & Modern Impact</span>
          </button>

          <button
            onClick={() => setActiveTab('facts')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
              activeTab === 'facts'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>Trivia & Honors</span>
          </button>

          <button
            onClick={() => setActiveTab('references')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
              activeTab === 'references'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <ExternalLink className="w-4 h-4" />
            <span>Authoritative Sources</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 p-6 sm:p-8 overflow-y-auto space-y-6 max-h-[60vh] scrollbar-thin scrollbar-thumb-slate-700">
          
          {/* TAB 1: OVERVIEW & EARLY LIFE */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-cyan-300 flex items-center gap-2 mb-2">
                  <Compass className="w-4 h-4 text-cyan-400" />
                  Early Life, Origins & Education
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                  {bio}
                </p>
              </div>

              {/* Subdisciplines and Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Primary Fields of Study
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {fields.map((sub: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-cyan-950/40 border border-cyan-500/20 text-xs text-cyan-300 font-medium"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Research Concepts & Tags
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((tag: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-xs text-slate-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Related Scientific Pioneers */}
              {scientist.relatedScientists && scientist.relatedScientists.length > 0 && (
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                    Connected Scientists & Influences
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {scientist.relatedScientists.map((rel, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSelectRelatedScientist && onSelectRelatedScientist(rel)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950/40 hover:bg-indigo-900/50 border border-indigo-500/30 text-xs font-medium text-indigo-300 transition hover:border-indigo-400"
                      >
                        <span>{rel.replace(/_/g, ' ')}</span>
                        <ArrowRight className="w-3 h-3 text-indigo-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DISCOVERIES & INVENTIONS */}
          {activeTab === 'discoveries' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-300">
                  Pioneering Discoveries & Scientific Theories
                </h3>
                <span className="text-xs text-slate-400">
                  Tagged by classification
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {discoveries.map((disc: any, idx: number) => (
                  <div
                    key={disc.id || idx}
                    className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-cyan-500/40 transition group relative"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getTagColor(
                            disc.type
                          )}`}
                        >
                          [{disc.type ? disc.type.toUpperCase() : 'DISCOVERY'}]
                        </span>
                        <h4 className="text-base font-bold text-white group-hover:text-cyan-300 transition">
                          {disc.title}
                        </h4>
                      </div>
                      {disc.year && (
                        <span className="text-xs font-mono text-cyan-400 bg-cyan-950/50 px-2 py-1 rounded-md border border-cyan-800/60">
                          {disc.year}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed mb-3">
                      {disc.description}
                    </p>

                    {(disc.significance || disc.impact) && (
                      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                        <div className="text-xs text-slate-300 leading-relaxed">
                          <strong className="text-amber-300">Significance: </strong>
                          {disc.significance || disc.impact}
                        </div>
                      </div>
                    )}

                    {disc.interactiveDemoAvailable && onExploreDiscovery && (
                      <div className="mt-3.5 flex justify-end">
                        <button
                          onClick={() => onExploreDiscovery(disc.title)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-semibold text-cyan-300 transition"
                        >
                          <span>Explore Interactive Model</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: KEY EQUATIONS */}
          {activeTab === 'equations' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">
                Mathematical formulas articulated by {scientist.name}, written in LaTeX syntax with everyday conceptual breakdowns.
              </p>

              <div className="grid grid-cols-1 gap-4">
                {equations.map((eq: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-gradient-to-r from-slate-900/90 via-[#0B152A] to-slate-900/90 border border-cyan-500/30 shadow-lg space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                        {eq.name}
                      </span>
                    </div>

                    {/* Formula Render Box */}
                    <div className="p-4 rounded-xl bg-black/60 border border-cyan-500/20 text-center">
                      <div className="font-mono text-xl sm:text-2xl text-cyan-300 font-bold tracking-wide">
                        {eq.equation || eq.latex}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-1">
                        LaTeX: {eq.latex}
                      </div>
                    </div>

                    {/* Plain English Explanation */}
                    {(eq.plainEnglishExplanation || eq.plainEnglish) && (
                      <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-200 leading-relaxed">
                        <strong className="text-cyan-300 block mb-1">
                          In Plain English:
                        </strong>
                        {eq.plainEnglishExplanation || eq.plainEnglish}
                      </div>
                    )}

                    {/* Significance */}
                    {eq.significance && (
                      <div className="text-xs text-slate-400">
                        <strong className="text-slate-300">Cosmological / Practical Impact: </strong>
                        {eq.significance}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: EXPERIMENTS & APPLICATIONS */}
          {activeTab === 'experiments' && (
            <div className="space-y-6">
              {/* Experiments */}
              <div>
                <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2 mb-3">
                  <FlaskConical className="w-4 h-4 text-cyan-400" />
                  Famous Experiments Conducted
                </h3>
                <div className="space-y-2.5">
                  {experiments.map((exp: string, idx: number) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-start gap-3"
                    >
                      <div className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-[11px] font-bold text-cyan-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {exp}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Modern Applications */}
              <div>
                <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-2 mb-3">
                  <Cpu className="w-4 h-4 text-emerald-400" />
                  Real-World Applications Powering Our World Today
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {applications.map((app: string, idx: number) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-slate-200">
                        {app}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: FACTS & TRIVIA */}
          {activeTab === 'facts' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2 mb-3">
                  <Lightbulb className="w-4 h-4 text-amber-400" />
                  Lesser-Known Trivia & Historical Insights
                </h3>
                <div className="space-y-3">
                  {facts.map((fact: string, idx: number) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-amber-950/15 border border-amber-500/25 flex items-start gap-3"
                    >
                      <span className="text-amber-400 font-bold text-base leading-none mt-0.5">
                        💡
                      </span>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {fact}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {scientist.awards && scientist.awards.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-3">
                    <Award className="w-4 h-4 text-amber-400" />
                    Major Scientific Honors & Medals
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {scientist.awards.map((award: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-amber-200 font-medium flex items-center gap-1.5"
                      >
                        <Award className="w-3.5 h-3.5 text-amber-400" />
                        {award}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: REFERENCES */}
          {activeTab === 'references' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-300">
                Peer-reviewed historical documents, authoritative encyclopedia entries, and Nobel archives:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {references.map((ref: any, idx: number) => (
                  <a
                    key={idx}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/80 hover:border-cyan-400/50 flex items-center justify-between group transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                        <ExternalLink className="w-4 h-4" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-slate-200 group-hover:text-cyan-300 transition">
                        {ref.label}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 px-6 bg-[#080E1E] border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>ConceptAI Scientist Knowledge Base</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition"
          >
            Close Explorer
          </button>
        </div>
      </div>
    </div>
  );
};
