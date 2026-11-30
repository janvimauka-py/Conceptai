import React, { useState, useMemo } from 'react';
import {
  Search,
  Sparkles,
  Atom,
  Cpu,
  Zap,
  Shield,
  Droplets,
  Gauge,
  Heart,
  Layers,
  ArrowRight,
  ExternalLink,
  HelpCircle,
  AlertCircle,
  Activity,
  Bot,
  RotateCcw,
  RefreshCw,
  BookOpen,
  Calculator,
  Award,
  Flame,
  ChevronDown,
  ChevronUp,
  User,
  Globe,
} from 'lucide-react';
import { exploreConceptAPI, ConceptExplanation } from '../../services/apiClient';
import { InteractiveConcept3DViewer } from './InteractiveConcept3DViewer';
import { NavTab } from '../common/Navbar';
import { TwinEnvironmentId } from '../../types/digitalTwin';

// Interactive specialized simulators
import { RelativitySimulator } from '../knowledgeUniverse/simulators/RelativitySimulator';
import { QuantumWaveSimulator } from '../knowledgeUniverse/simulators/QuantumWaveSimulator';
import { ElectromagnetismSimulator } from '../knowledgeUniverse/simulators/ElectromagnetismSimulator';
import { DSAVisualizer } from '../knowledgeUniverse/dsa/DSAVisualizer';
import { SCIENTISTS_CATALOG, ScientistProfile } from '../../services/knowledgeUniverse/scientistsCatalog';
import { EQUATIONS_CATALOG, EquationItem } from '../../services/knowledgeUniverse/equationsCatalog';

// Subcomponents for the optional Full Knowledge Universe
import { PhysicsUniverse } from '../knowledgeUniverse/physics/PhysicsUniverse';
import { ScientistsGallery } from '../knowledgeUniverse/scientists/ScientistsGallery';
import { EquationLab } from '../knowledgeUniverse/equations/EquationLab';
import { CSUniverse } from '../knowledgeUniverse/cs/CSUniverse';
import { MathUniverse } from '../knowledgeUniverse/math/MathUniverse';
import { RoadmapsAndResources } from '../knowledgeUniverse/roadmaps/RoadmapsAndResources';

interface MinimalAISearchExperienceProps {
  onNavigate: (tab: NavTab) => void;
  onSelectConceptPrompt: (prompt: string, envId?: TwinEnvironmentId) => void;
}

const SAMPLE_CONCEPTS = [
  'How does a nuclear power plant work?',
  'Explain quantum computing.',
  'How does rainfall affect a city?',
  'How does an electric vehicle work?',
  'Explain black holes.',
  'How does the human heart function?',
  "Newton's second law: F = ma",
  'Schrödinger wave equation',
  'Pointers in C language',
  'QuickSort vs MergeSort',
];

type KnowledgeTab = 'all' | 'physics' | 'scientists' | 'equations' | 'cs' | 'math' | 'roadmaps';

function getConceptIcon(iconName?: string) {
  switch (iconName?.toLowerCase()) {
    case 'atom':
      return <Atom className="w-5 h-5 text-sky-400" />;
    case 'cpu':
      return <Cpu className="w-5 h-5 text-indigo-400" />;
    case 'zap':
      return <Zap className="w-5 h-5 text-amber-400" />;
    case 'shield':
      return <Shield className="w-5 h-5 text-emerald-400" />;
    case 'droplets':
      return <Droplets className="w-5 h-5 text-blue-400" />;
    case 'gauge':
      return <Gauge className="w-5 h-5 text-violet-400" />;
    case 'heart':
      return <Heart className="w-5 h-5 text-rose-400" />;
    case 'activity':
      return <Activity className="w-5 h-5 text-rose-400" />;
    case 'flame':
      return <Flame className="w-5 h-5 text-orange-400" />;
    default:
      return <Layers className="w-5 h-5 text-blue-400" />;
  }
}

export const MinimalAISearchExperience: React.FC<MinimalAISearchExperienceProps> = ({
  onNavigate,
  onSelectConceptPrompt,
}) => {
  const [query, setQuery] = useState('');
  const [difficultyLevel, setDifficultyLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<ConceptExplanation | null>(null);
  const [provider, setProvider] = useState<string>('gemini');
  const [modelName, setModelName] = useState<string>('gemini-3.5-flash-lite');
  const [isGrounded, setIsGrounded] = useState<boolean>(false);
  const [groundingSources, setGroundingSources] = useState<Array<{ title: string; url: string }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [showFullUniverse, setShowFullUniverse] = useState(false);
  const [activeKnowledgeTab, setActiveKnowledgeTab] = useState<KnowledgeTab>('all');

  // Match specialized domain entities from catalogs
  const matchedScientist: ScientistProfile | null = useMemo(() => {
    if (!result && !query) return null;
    const text = `${query} ${result?.topic || ''} ${result?.subject || ''}`.toLowerCase();
    return (
      SCIENTISTS_CATALOG.find(
        (s) =>
          text.includes(s.name.toLowerCase()) ||
          s.name.toLowerCase().split(' ').some((part) => part.length > 3 && text.includes(part))
      ) || null
    );
  }, [result, query]);

  const matchedEquation: EquationItem | null = useMemo(() => {
    if (!result && !query) return null;
    const text = `${query} ${result?.topic || ''} ${result?.subject || ''}`.toLowerCase();
    return (
      EQUATIONS_CATALOG.find(
        (eq) =>
          text.includes(eq.name.toLowerCase()) ||
          text.includes(eq.formula.toLowerCase().replace(/[${}\\]/g, '')) ||
          text.includes(eq.branch.toLowerCase())
      ) || null
    );
  }, [result, query]);

  const isRelativityTopic = useMemo(() => {
    const text = `${query} ${result?.topic || ''}`.toLowerCase();
    return text.includes('relativity') || text.includes('time dilation') || text.includes('lorentz') || text.includes('light speed');
  }, [result, query]);

  const isQuantumTopic = useMemo(() => {
    const text = `${query} ${result?.topic || ''}`.toLowerCase();
    return text.includes('quantum') || text.includes('wave function') || text.includes('double slit') || text.includes('schrödinger') || text.includes('schrodinger');
  }, [result, query]);

  const isElectromagnetismTopic = useMemo(() => {
    const text = `${query} ${result?.topic || ''}`.toLowerCase();
    return text.includes('electromagnetism') || text.includes('lorentz force') || text.includes('magnetic field') || text.includes('electric field') || text.includes('coulomb') || text.includes('maxwell');
  }, [result, query]);

  const isDSATopic = useMemo(() => {
    const text = `${query} ${result?.topic || ''}`.toLowerCase();
    return text.includes('sort') || text.includes('binary search') || text.includes('stack') || text.includes('dsa') || text.includes('algorithm');
  }, [result, query]);

  const handleSearch = async (
    searchTerm: string,
    level: 'beginner' | 'intermediate' | 'advanced' = difficultyLevel
  ) => {
    const term = searchTerm.trim();
    if (!term) return;

    setQuery(term);
    setDifficultyLevel(level);
    setIsLoading(true);
    setError(null);
    setLoadingStep(1);

    const stepInterval = setInterval(() => {
      setLoadingStep((s) => (s < 3 ? s + 1 : 1));
    }, 850);

    try {
      const response = await exploreConceptAPI(term, level);
      clearInterval(stepInterval);
      if (response && response.concept) {
        setResult(response.concept);
        setProvider(response.provider || 'gemini');
        setModelName(response.model || 'gemini-3.5-flash-lite');
        setIsGrounded(Boolean(response.grounded));
        setGroundingSources(response.groundingSources || response.concept.groundingSources || []);
      } else {
        throw new Error('Unable to generate explanation. Please try again.');
      }
    } catch (err: any) {
      clearInterval(stepInterval);
      setError(err?.message || 'Error communicating with Gemini AI service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query, difficultyLevel);
  };

  const handleDifficultySwitch = (newLevel: 'beginner' | 'intermediate' | 'advanced') => {
    if (newLevel === difficultyLevel) return;
    setDifficultyLevel(newLevel);
    if (result && query) {
      handleSearch(query, newLevel);
    }
  };

  const handleAskAIFromChild = (topicPrompt: string) => {
    setQuery(topicPrompt);
    handleSearch(topicPrompt, difficultyLevel);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasSearched = Boolean(result || isLoading || error);

  return (
    <div className={`max-w-6xl mx-auto px-4 py-8 md:py-12 space-y-10 animate-fade-in text-slate-100 ${!hasSearched ? 'min-h-[70vh] flex flex-col justify-center' : ''}`}>
      {/* 1. Header & Minimal AI Search Bar */}
      <div className="text-center space-y-4">
        {/* Animated AI Icon with Pulsing Halo */}
        <div className="inline-flex items-center justify-center p-3 rounded-full bg-gradient-to-tr from-blue-500/20 via-sky-400/20 to-indigo-500/20 ring-1 ring-blue-400/40 shadow-glow-primary animate-pulse">
          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 via-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
            <Sparkles className="w-7 h-7 animate-spin-slow" />
          </div>
        </div>

        <div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white">
            WELCOME TO <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">CONCEPTAI</span>
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto font-medium mt-2">
            "Discover the science of everything. Understand how the world works."
          </p>
        </div>

        {/* The One Prominent AI Search Bar */}
        <form onSubmit={handleSubmit} className="pt-2 max-w-3xl mx-auto">
          <div className="relative flex items-center shadow-2xl rounded-2xl bg-slate-900/90 border border-slate-700/80 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/30 transition-all p-2 backdrop-blur-md">
            <div className="pl-3.5 pr-2 text-slate-400 flex items-center">
              <Search className="w-5 h-5 text-cyan-400 animate-pulse" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any concept, scientist, theory, equation or programming topic..."
              className="w-full py-2.5 px-2 bg-transparent text-white placeholder:text-slate-400 text-sm md:text-base font-medium outline-none"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-xs md:text-sm flex items-center space-x-2 transition-all shadow-lg shadow-indigo-600/25 shrink-0"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <span>Explore</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Depth Level Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-3 px-2">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-400 font-semibold mr-1">Depth Level:</span>
              {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleDifficultySwitch(lvl)}
                  className={`px-3 py-1 rounded-lg capitalize font-semibold transition-all border ${
                    difficultyLevel === lvl
                      ? 'bg-blue-600 text-white border-blue-400 shadow'
                      : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="text-[11px] text-slate-400 italic">
              Powered by Google Gemini 3.5 Flash Lite
            </div>
          </div>
        </form>

        {/* Suggestion Quick-Pills */}
        <div className="pt-2 flex flex-wrap justify-center items-center gap-2 max-w-3xl mx-auto">
          <span className="text-xs font-semibold text-slate-400">Quick Explore:</span>
          {SAMPLE_CONCEPTS.slice(0, 6).map((concept, i) => (
            <button
              key={i}
              onClick={() => handleSearch(concept)}
              disabled={isLoading}
              className="px-3 py-1 rounded-full text-xs font-medium bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 transition-colors"
            >
              {concept}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Loading Animation Panel */}
      {isLoading && (
        <div className="bg-slate-900/90 rounded-3xl p-8 shadow-2xl border border-slate-800 text-center space-y-4 animate-fade-in max-w-2xl mx-auto backdrop-blur-md">
          <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-900 border-t-cyan-400 animate-spin" />
            <Bot className="w-7 h-7 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              {loadingStep === 1 && 'Consulting Gemini 3.5 Flash Reasoning Engine...'}
              {loadingStep === 2 && 'Deconstructing physical invariants & equations...'}
              {loadingStep >= 3 && 'Synthesizing interactive diagrams & verified resources...'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Academic difficulty set to: <span className="font-mono text-cyan-300 uppercase">{difficultyLevel}</span>
            </p>
          </div>
          <div className="w-48 h-1.5 bg-slate-800 rounded-full mx-auto overflow-hidden">
            <div className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full animate-pulse w-3/4" />
          </div>
        </div>
      )}

      {/* 3. Error Alert */}
      {error && !isLoading && (
        <div className="bg-rose-950/60 border border-rose-800 rounded-2xl p-4 flex items-start space-x-3 text-rose-200 max-w-2xl mx-auto">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-400" />
          <div className="flex-1 text-xs">
            <p className="font-bold">Generation Notice</p>
            <p className="mt-0.5">{error}</p>
          </div>
          <button
            onClick={() => handleSearch(query, difficultyLevel)}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs flex items-center space-x-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* 4. Rich AI-Generated Explanation Panel */}
      {result && !isLoading && (
        <div className="bg-slate-900/95 rounded-3xl p-6 md:p-8 shadow-2xl border border-slate-800 space-y-8 animate-fade-in backdrop-blur-md">
          {/* Header */}
          <div className="border-b border-slate-800 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-blue-950 text-cyan-300 border border-blue-800">
                  {result.subject || 'Scientific Concept'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-purple-950 text-purple-300 border border-purple-800">
                  Level: {difficultyLevel}
                </span>
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Google Gemini 3.5 Flash</span>
                  {modelName && (
                    <span className="text-[10px] text-emerald-500/80 font-mono">({modelName})</span>
                  )}
                </div>
                {isGrounded && (
                  <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                    <Globe className="w-3 h-3 text-sky-400" />
                    <span>Search Grounded</span>
                  </div>
                )}
              </div>
              <h2 className="text-xl md:text-3xl font-extrabold text-white mt-2">
                {result.topic}
              </h2>
            </div>

            {/* Instant Level Switcher Pill */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs shrink-0 self-start sm:self-auto">
              {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => handleDifficultySwitch(lvl)}
                  className={`px-2.5 py-1 rounded-lg capitalize font-medium transition-all ${
                    difficultyLevel === lvl
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Simple Explanation Callout */}
          <div className="bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-slate-950 p-5 rounded-2xl border border-blue-800/40">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-2 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Simple Conceptual Overview</span>
            </h3>
            <p className="text-sm md:text-base text-slate-200 leading-relaxed font-medium">
              {result.simpleExplanation}
            </p>
          </div>

          {/* Detailed In-Depth Explanation */}
          {result.detailedExplanation && (
            <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center space-x-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                <span>In-Depth Scientific Analysis ({difficultyLevel} rigor)</span>
              </h3>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {result.detailedExplanation}
              </p>
            </div>
          )}

          {/* Scientist Spotlight (if query matched a scientist) */}
          {matchedScientist && (
            <div className="p-5 rounded-2xl bg-slate-950 border border-amber-900/40 space-y-3">
              <div className="flex items-center space-x-2 text-amber-400">
                <User className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  Scientist Profile: {matchedScientist.name} ({matchedScientist.lifespan})
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {matchedScientist.biography}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-amber-300 block mb-1">
                    Major Discoveries & Theories
                  </span>
                  <ul className="list-disc list-inside text-slate-400 space-y-0.5">
                    {matchedScientist.majorDiscoveries.map((d: string, dIdx: number) => (
                      <li key={dIdx}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-cyan-300 block mb-1">
                    Key Equations
                  </span>
                  <div className="space-y-1 font-mono text-cyan-200">
                    {matchedScientist.keyEquations.map((seq: string, sIdx: number) => (
                      <div key={sIdx} className="bg-slate-950 p-1.5 rounded border border-slate-800">
                        {seq}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Equations & Derivations Breakdown */}
          {result.equations && result.equations.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center space-x-1.5">
                <Calculator className="w-3.5 h-3.5 text-purple-400" />
                <span>Governing Mathematical Equations & Symbol Glossary</span>
              </h3>

              <div className="space-y-4">
                {result.equations.map((eq, eIdx) => (
                  <div key={eIdx} className="p-5 rounded-2xl bg-slate-950 border border-purple-900/40 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                      <h4 className="text-sm font-bold text-white">{eq.name}</h4>
                      <span className="font-mono text-base font-extrabold text-cyan-300 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800">
                        {eq.formula}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong className="text-purple-300">Plain English Meaning: </strong>
                      {eq.plainEnglish}
                    </p>

                    {/* Symbols & SI Units Table */}
                    {eq.symbols && eq.symbols.length > 0 && (
                      <div>
                        <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                          Symbol Dictionary & SI Units
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {eq.symbols.map((sym, sIdx) => (
                            <div key={sIdx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2.5 text-xs">
                              <span className="font-mono font-bold text-cyan-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                                {sym.symbol}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="text-slate-200 font-medium">{sym.meaning}</div>
                                <div className="text-[10px] text-slate-400 font-mono">{sym.siUnit}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Conditions and Derivation */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                      {eq.conditions && (
                        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                          <strong className="text-slate-300 block mb-1">Conditions of Validity:</strong>
                          <span className="text-slate-400">{eq.conditions}</span>
                        </div>
                      )}
                      {eq.derivation && (
                        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                          <strong className="text-slate-300 block mb-1">Derivation Summary:</strong>
                          <span className="text-slate-400">{eq.derivation}</span>
                        </div>
                      )}
                    </div>

                    {/* Numerical Example */}
                    {eq.numericalExample && (
                      <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-800/40 text-xs">
                        <strong className="text-purple-300 block mb-1">Solved Numerical Practice Problem:</strong>
                        <p className="text-slate-300">{eq.numericalExample.problem}</p>
                        <p className="font-mono text-emerald-400 mt-1.5 p-2 rounded bg-slate-950 border border-slate-800">
                          <strong>Solution: </strong> {eq.numericalExample.solution}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Matched Equation Interactive Calculator (if matched from catalog) */}
          {matchedEquation && (
            <div className="p-5 rounded-2xl bg-slate-950 border border-purple-800/50 space-y-3">
              <div className="flex items-center space-x-2 text-purple-300">
                <Calculator className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  Interactive Live Equation Lab: {matchedEquation.name}
                </h3>
              </div>
              <p className="text-xs text-slate-300">{matchedEquation.plainEnglish}</p>
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">Formula:</span>
                <span className="font-mono text-sm text-cyan-300 font-bold">{matchedEquation.formula}</span>
              </div>
            </div>
          )}

          {/* Important Concepts */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Important Concepts & Mechanics
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {result.importantConcepts.map((concept, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-colors space-y-1.5"
                >
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 rounded-lg bg-slate-900 shadow-xs">
                      {getConceptIcon(concept.icon)}
                    </div>
                    <h4 className="text-xs md:text-sm font-bold text-white">{concept.title}</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed pl-8">
                    {concept.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Real-World Applications */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Real-World Applications & Impact
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {result.realWorldApplications.map((app, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1"
                >
                  <h4 className="text-xs font-bold text-cyan-300 flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span>{app.title}</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{app.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Architecture / Flow Diagram */}
          {result.diagram && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Visual Architecture & Energy Flow
              </h3>
              <div className="p-4 rounded-2xl bg-slate-950 text-slate-200 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800 pb-2">
                  <span className="text-cyan-400 font-bold">{result.diagram.title}</span>
                  <span className="text-[10px] uppercase">{result.diagram.type}</span>
                </div>
                <div className="py-2 overflow-x-auto">
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                    {result.diagram.content
                      .split(/-->|-.->|\n/)
                      .map((step, idx) => {
                        const cleanStep = step.replace(/graph (LR|TD)|subgraph.*|end|\[|\]|\(|\)|\|.*\|/g, '').trim();
                        if (!cleanStep || cleanStep.length < 2) return null;
                        return (
                          <div key={idx} className="flex items-center space-x-2 my-1">
                            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 font-mono text-[11px]">
                              {cleanStep}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                          </div>
                        );
                      })}
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 italic pt-1 border-t border-slate-800/80">
                  {result.diagram.caption}
                </p>
              </div>
            </div>
          )}

          {/* Interactive Specialized 3D Simulators or Visualizers */}
          {isRelativityTopic ? (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center space-x-1.5">
                <Atom className="w-4 h-4 text-cyan-400" />
                <span>Special Relativity 3D Simulator (Lorentz Dilation & Contraction)</span>
              </h3>
              <RelativitySimulator />
            </div>
          ) : isQuantumTopic ? (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center space-x-1.5">
                <Atom className="w-4 h-4 text-cyan-400" />
                <span>Quantum Double-Slit Wave Interference Simulator</span>
              </h3>
              <QuantumWaveSimulator />
            </div>
          ) : isElectromagnetismTopic ? (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center space-x-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Electromagnetic Dipole Field & Cyclotron Lorentz Force Simulator</span>
              </h3>
              <ElectromagnetismSimulator />
            </div>
          ) : isDSATopic ? (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center space-x-1.5">
                <Cpu className="w-4 h-4 text-indigo-400" />
                <span>Interactive Algorithm & Data Structure Visualizer</span>
              </h3>
              <DSAVisualizer />
            </div>
          ) : result.interactive3DConcept ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span>Interactive 3D Simulation</span>
                </h3>
                <span className="text-[11px] text-cyan-300 font-medium">
                  {result.interactive3DConcept.title}
                </span>
              </div>

              <InteractiveConcept3DViewer
                modelType={result.interactive3DConcept.modelType}
                title={result.interactive3DConcept.title}
              />

              <p className="text-xs text-slate-400 italic">
                {result.interactive3DConcept.description}
              </p>
            </div>
          ) : null}

          {/* Matched Digital Twin CTA */}
          {result.matchedEnvironment && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/40 to-indigo-950/40 border border-blue-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-cyan-300 flex items-center space-x-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Explore in Simulation Universe: {result.matchedEnvironment.name}</span>
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  {result.matchedEnvironment.relevance}
                </p>
              </div>
              <button
                onClick={() => {
                  onSelectConceptPrompt(
                    result.topic,
                    result.matchedEnvironment?.id as TwinEnvironmentId
                  );
                  onNavigate('digital_twin_lab');
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center space-x-1.5 shadow-sm whitespace-nowrap self-start sm:self-auto"
              >
                <span>Launch 3D Twin</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Recommended Verified Learning Resources */}
          {result.learningResources && result.learningResources.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center space-x-1.5">
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                <span>Recommended Verified Learning Resources</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.learningResources.map((res, rIdx) => (
                  <div key={rIdx} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-white">{res.title}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                          {res.platform}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{res.whyRecommended}</p>
                    </div>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-emerald-300 font-semibold flex items-center justify-center gap-1.5 transition-colors self-start"
                    >
                      <span>Open Verified Resource</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Google Search Grounding Sources & Citations */}
          {groundingSources && groundingSources.length > 0 && (
            <div className="space-y-3 bg-sky-950/20 border border-sky-800/40 p-4 rounded-2xl">
              <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center space-x-1.5">
                <Globe className="w-3.5 h-3.5 text-sky-400" />
                <span>Google Search Grounded Citations & Sources</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {groundingSources.map((source, sIdx) => (
                  <a
                    key={sIdx}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-sky-800/60 text-xs text-sky-200 transition-colors"
                  >
                    <Globe className="w-3 h-3 text-sky-400" />
                    <span className="truncate max-w-[240px]">{source.title || source.url}</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Follow-up Questions */}
          {result.followUpQuestions && result.followUpQuestions.length > 0 && (
            <div className="border-t border-slate-800 pt-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
                <span>Conversational Follow-Up Questions</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.followUpQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleSearch(q, difficultyLevel)}
                    className="text-left px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-950 hover:bg-slate-800 hover:text-cyan-300 text-slate-300 border border-slate-800 transition-colors flex items-center space-x-1.5"
                  >
                    <span>{q}</span>
                    <ArrowRight className="w-3 h-3 text-slate-500" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. Optional Knowledge Universe Library (Revealed upon search or when user clicks Explore) */}
      {hasSearched && (
        <div className="space-y-6 pt-6 border-t border-slate-800/80">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <button
                onClick={() => setShowFullUniverse((prev) => !prev)}
                className="text-left flex items-center space-x-2 text-white hover:text-cyan-300 transition-colors"
              >
                <h2 className="text-xl md:text-2xl font-extrabold">
                  Explore Comprehensive Knowledge Library
                </h2>
                {showFullUniverse ? (
                  <ChevronUp className="w-5 h-5 text-cyan-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-cyan-400" />
                )}
              </button>
              <p className="text-xs text-slate-400 mt-1">
                Browse curated curricula across Physics, Scientists, Equation Lab, Computer Science, Mathematics, and Roadmaps.
              </p>
            </div>

            {showFullUniverse && (
              <div className="flex items-center gap-1 overflow-x-auto pb-1 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 text-xs">
                {[
                  { id: 'all', label: 'All Universes' },
                  { id: 'physics', label: 'Physics' },
                  { id: 'scientists', label: 'Scientists' },
                  { id: 'equations', label: 'Equation Lab' },
                  { id: 'cs', label: 'CS & DSA' },
                  { id: 'math', label: 'Mathematics' },
                  { id: 'roadmaps', label: 'Roadmaps' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveKnowledgeTab(tab.id as KnowledgeTab)}
                    className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all ${
                      activeKnowledgeTab === tab.id
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {showFullUniverse && (
            <div className="animate-fade-in pt-2">
              {activeKnowledgeTab === 'all' && (
                <div className="space-y-12">
                  <PhysicsUniverse onAskAI={handleAskAIFromChild} />
                  <ScientistsGallery onAskAI={handleAskAIFromChild} />
                  <EquationLab onAskAI={handleAskAIFromChild} />
                  <CSUniverse onAskAI={handleAskAIFromChild} />
                  <MathUniverse onAskAI={handleAskAIFromChild} />
                  <RoadmapsAndResources />
                </div>
              )}

              {activeKnowledgeTab === 'physics' && (
                <PhysicsUniverse onAskAI={handleAskAIFromChild} />
              )}

              {activeKnowledgeTab === 'scientists' && (
                <ScientistsGallery onAskAI={handleAskAIFromChild} />
              )}

              {activeKnowledgeTab === 'equations' && (
                <EquationLab onAskAI={handleAskAIFromChild} />
              )}

              {activeKnowledgeTab === 'cs' && (
                <CSUniverse onAskAI={handleAskAIFromChild} />
              )}

              {activeKnowledgeTab === 'math' && (
                <MathUniverse onAskAI={handleAskAIFromChild} />
              )}

              {activeKnowledgeTab === 'roadmaps' && (
                <RoadmapsAndResources />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
