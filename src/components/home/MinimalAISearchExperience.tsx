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
  Car,
  Building2,
} from 'lucide-react';
import { exploreConceptAPI, UniversalConceptResponse } from '../../services/apiClient';
import { useProgress } from '../../context/ProgressContext';
import { InteractiveConcept3DViewer } from './InteractiveConcept3DViewer';
import { FuturisticEarthCanvas } from './FuturisticHomeHeroScene';
import { NavTab } from '../common/Navbar';
import { TwinEnvironmentId } from '../../types/digitalTwin';

// Interactive specialized simulators & universal visualizers
import { RelativitySimulator } from '../knowledgeUniverse/simulators/RelativitySimulator';
import { QuantumWaveSimulator } from '../knowledgeUniverse/simulators/QuantumWaveSimulator';
import { ElectromagnetismSimulator } from '../knowledgeUniverse/simulators/ElectromagnetismSimulator';
import { DSAVisualizer } from '../knowledgeUniverse/dsa/DSAVisualizer';
import { MedicalGuidanceViewer } from '../universal/MedicalGuidanceViewer';
import { MathGraphViewer } from '../universal/MathGraphViewer';
import { FinancialChartViewer } from '../universal/FinancialChartViewer';
import { HistoricalTimelineViewer } from '../universal/HistoricalTimelineViewer';
import { CodeDemonstrationViewer } from '../universal/CodeDemonstrationViewer';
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
  const { recordAIChatEntry, markDailyItemCompleted } = useProgress();
  const [query, setQuery] = useState('');
  const [difficultyLevel, setDifficultyLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<UniversalConceptResponse | null>(null);
  const [provider, setProvider] = useState<string>('groq');
  const [modelName, setModelName] = useState<string>('openai/gpt-oss-120b');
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
    const text = `${query} ${result?.topic || ''} ${result?.title || ''}`.toLowerCase();
    return (
      EQUATIONS_CATALOG.find(
        (eq) =>
          text.includes(eq.name.toLowerCase()) ||
          text.includes(eq.id.replace(/_/g, ' '))
      ) || null
    );
  }, [result, query]);

  const isRelativityTopic = useMemo(() => {
    const text = `${query} ${result?.topic || ''} ${result?.title || ''}`.toLowerCase();
    return text.includes('relativity') || text.includes('time dilation') || text.includes('lorentz') || text.includes('light speed');
  }, [result, query]);

  const isQuantumTopic = useMemo(() => {
    const text = `${query} ${result?.topic || ''} ${result?.title || ''}`.toLowerCase();
    return text.includes('quantum') || text.includes('wave function') || text.includes('double slit') || text.includes('schrödinger') || text.includes('schrodinger');
  }, [result, query]);

  const isElectromagnetismTopic = useMemo(() => {
    const text = `${query} ${result?.topic || ''} ${result?.title || ''}`.toLowerCase();
    return text.includes('electromagnetism') || text.includes('lorentz force') || text.includes('magnetic field') || text.includes('electric field') || text.includes('coulomb') || text.includes('maxwell');
  }, [result, query]);

  const isDSATopic = useMemo(() => {
    const text = `${query} ${result?.topic || ''} ${result?.title || ''}`.toLowerCase();
    return (
      Boolean(result?.dsaConfig) ||
      result?.domain === 'computer_science' && (text.includes('search') || text.includes('list') || text.includes('tree') || text.includes('sort')) ||
      text.includes('linked list') ||
      text.includes('binary search') ||
      text.includes('bubble sort') ||
      text.includes('quick sort') ||
      text.includes('stack') ||
      text.includes('dsa') ||
      (text.includes('algorithm') && !text.includes('machine learning'))
    );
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
        setProvider(response.provider || 'groq');
        setModelName(response.model || 'openai/gpt-oss-120b');
        setIsGrounded(Boolean(response.grounded));
        setGroundingSources(response.groundingSources || response.concept.groundingSources || []);
        void recordAIChatEntry({
          contextEnv: 'concept_search',
          question: term,
          answerSummary: response.concept.simpleExplanation || response.concept.answer || response.concept.summary || 'Concept explored',
          conceptTitle: response.concept.topic || response.concept.title || term,
          difficultyLevel: level,
        });
        void markDailyItemCompleted('technical');
      } else {
        throw new Error('Unable to generate explanation. Please try again.');
      }
    } catch (err: any) {
      clearInterval(stepInterval);
      const rawMsg = err?.message || '';
      const cleanMessage =
        rawMsg.includes('<') || rawMsg.includes('JSON')
          ? 'ConceptAI backend service is temporarily re-synchronizing. Please click Retry.'
          : rawMsg || 'Error communicating with ConceptAI service. Please try again.';
      setError(cleanMessage);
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

  const QUICK_EXPLORE_TOPICS: Array<{ prompt: string; icon: React.ReactNode }> = [
    {
      prompt: 'How does a nuclear power plant work?',
      icon: <Zap className="w-3.5 h-3.5 text-cyan-400 shrink-0" />,
    },
    {
      prompt: 'Explain quantum computing.',
      icon: <Atom className="w-3.5 h-3.5 text-sky-400 shrink-0" />,
    },
    {
      prompt: 'How does rainfall affect a city?',
      icon: <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />,
    },
    {
      prompt: 'How does an electric vehicle work?',
      icon: <Car className="w-3.5 h-3.5 text-cyan-300 shrink-0" />,
    },
    {
      prompt: 'Explain black holes.',
      icon: <Sparkles className="w-3.5 h-3.5 text-violet-400 shrink-0" />,
    },
    {
      prompt: 'How does the human heart function?',
      icon: <Heart className="w-3.5 h-3.5 text-sky-300 shrink-0" />,
    },
  ];

  const hasSearched = Boolean(result || isLoading || error);

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 pb-10 space-y-8 animate-fade-in">
      {/* 1. ORIGINAL CONCEPTAI FUTURISTIC EXPLORATION DASHBOARD HERO */}
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#DCEAFE] via-[#EFF5FF] to-[#DFDCFF] border border-white/90 shadow-[0_24px_60px_-15px_rgba(59,130,246,0.22)] px-5 sm:px-10 py-10 md:py-14 min-h-[540px] flex flex-col justify-center">
        {/* Soft Atmospheric Wave & Glowing Curves Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-blue-300/30 blur-3xl" />
          <div className="absolute -bottom-28 left-1/3 w-[520px] h-72 rounded-full bg-indigo-300/25 blur-3xl" />
          <div className="absolute -top-16 right-1/4 w-72 h-72 rounded-full bg-white/70 blur-2xl" />

          {/* Sweeping Orbit Ring behind AI Atom */}
          <svg
            viewBox="0 0 1200 500"
            className="absolute inset-0 w-full h-full opacity-55"
            preserveAspectRatio="none"
          >
            <ellipse
              cx="600"
              cy="125"
              rx="235"
              ry="42"
              fill="none"
              stroke="url(#heroOrbitGrad)"
              strokeWidth="2"
              transform="rotate(-8 600 125)"
            />
            <path
              d="M -40 430 Q 420 260 1260 440"
              fill="none"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="3"
            />
            <defs>
              <linearGradient id="heroOrbitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.1" />
                <stop offset="50%" stopColor="#6366F1" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.1" />
              </linearGradient>
            </defs>
          </svg>

          {/* Translucent Floating Spheres */}
          <div className="hidden md:block absolute top-16 left-[24%] w-7 h-7 rounded-full bg-gradient-to-br from-sky-300 to-blue-600 shadow-lg shadow-blue-500/30 opacity-85 animate-float-slow" />
          <div className="hidden md:block absolute top-24 right-[30%] w-6 h-6 rounded-full bg-gradient-to-br from-blue-300 to-indigo-500 shadow-md opacity-80 animate-bounce" />
          <div className="hidden md:block absolute bottom-28 right-[4%] w-10 h-10 rounded-full bg-gradient-to-br from-white via-sky-200 to-indigo-300 shadow-md opacity-80" />

          {/* Floating Open Book (Upper-Left) */}
          <div className="hidden md:block absolute top-14 left-6 lg:left-10 w-32 h-24 opacity-95 animate-float-slow drop-shadow-[0_14px_24px_rgba(37,99,235,0.22)]">
            <svg viewBox="0 0 160 110" className="w-full h-full">
              <defs>
                <linearGradient id="bookPageL" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#93C5FD" />
                </linearGradient>
                <linearGradient id="bookPageR" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E0E7FF" />
                  <stop offset="100%" stopColor="#3B82F6" />
                </linearGradient>
              </defs>
              {/* Book Cover Base */}
              <path d="M12 68 L80 94 L148 64 L80 42 Z" fill="#1D4ED8" opacity="0.85" />
              {/* Left Fanned Pages */}
              <path d="M22 40 Q52 24 80 78 Q48 76 18 62 Z" fill="url(#bookPageL)" />
              <path d="M28 24 Q55 16 80 74 Q54 64 24 48 Z" fill="#FFFFFF" opacity="0.92" />
              {/* Right Fanned Pages */}
              <path d="M80 78 Q106 20 142 36 L140 60 Q110 76 80 78 Z" fill="url(#bookPageR)" />
              <path d="M80 74 Q108 12 132 20 L135 42 Q106 58 80 74 Z" fill="#F8FAFC" opacity="0.92" />
            </svg>
          </div>

          {/* Precision Blue-Steel Microscope (Lower-Left) */}
          <div className="hidden md:block absolute bottom-12 left-4 lg:left-8 w-28 h-36 opacity-95 drop-shadow-[0_16px_26px_rgba(30,58,138,0.25)]">
            <svg viewBox="0 0 120 160" className="w-full h-full">
              {/* Base Plate */}
              <rect x="20" y="134" width="76" height="14" rx="5" fill="#1E3A8A" />
              <rect x="28" y="126" width="60" height="10" rx="3" fill="#3B82F6" />
              {/* Curved Arm */}
              <path
                d="M78 128 C98 112, 98 62, 66 44"
                fill="none"
                stroke="#334155"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Eyepiece & Optical Barrel */}
              <g transform="rotate(24 54 56)">
                <rect x="44" y="14" width="20" height="62" rx="4" fill="#1D4ED8" />
                <rect x="40" y="6" width="28" height="12" rx="3" fill="#0F172A" />
                <rect x="46" y="74" width="16" height="14" rx="2" fill="#94A3B8" />
              </g>
              {/* Specimen Stage */}
              <rect x="24" y="96" width="48" height="7" rx="2" fill="#0F172A" />
              <circle cx="80" cy="86" r="10" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="3" />
            </svg>
          </div>

          {/* Miniature Modern Research Facility Silhouette (Bottom-Right) */}
          <div className="hidden lg:block absolute bottom-6 right-5 w-36 h-24 opacity-90 drop-shadow-md">
            <svg viewBox="0 0 160 110" className="w-full h-full">
              <ellipse cx="80" cy="96" rx="68" ry="10" fill="#86EFAC" opacity="0.65" />
              <rect x="36" y="42" width="52" height="52" rx="4" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="2" />
              <rect x="88" y="54" width="38" height="40" rx="4" fill="#E0F2FE" stroke="#93C5FD" strokeWidth="2" />
              <rect x="44" y="52" width="14" height="12" rx="2" fill="#38BDF8" />
              <rect x="66" y="52" width="14" height="12" rx="2" fill="#38BDF8" />
              <rect x="44" y="70" width="14" height="12" rx="2" fill="#60A5FA" />
              <rect x="66" y="70" width="14" height="12" rx="2" fill="#60A5FA" />
              <rect x="94" y="62" width="10" height="14" rx="2" fill="#3B82F6" />
              <rect x="110" y="62" width="10" height="14" rx="2" fill="#3B82F6" />
              <circle cx="26" cy="86" r="10" fill="#22C55E" opacity="0.85" />
            </svg>
          </div>

          {/* Realistic Live Rotating 3D Earth Globe (Upper-Right) */}
          <div className="hidden md:block absolute -top-6 -right-8 lg:top-0 lg:-right-4 opacity-95">
            <FuturisticEarthCanvas />
          </div>
        </div>

        {/* Foreground Interactive Hero Content */}
        <div className="relative z-10 max-w-3xl mx-auto w-full text-center space-y-5">
          {/* Animated Glowing AI Atom Emblem */}
          <div className="inline-flex items-center justify-center relative w-24 h-24 mx-auto">
            <div className="absolute inset-1 rounded-full bg-blue-500/20 blur-xl animate-pulse" />
            <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-[0_10px_20px_rgba(59,130,246,0.35)]">
              <defs>
                <linearGradient id="atomRingA" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#6366F1" />
                </linearGradient>
                <radialGradient id="atomCoreGrad" cx="40%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#60A5FA" />
                  <stop offset="65%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#4F46E5" />
                </radialGradient>
              </defs>
              <g className="origin-center animate-[spin_18s_linear_infinite]">
                <ellipse cx="60" cy="60" rx="48" ry="18" fill="none" stroke="url(#atomRingA)" strokeWidth="4.5" transform="rotate(35 60 60)" />
                <ellipse cx="60" cy="60" rx="48" ry="18" fill="none" stroke="url(#atomRingA)" strokeWidth="4.5" transform="rotate(-35 60 60)" />
                <ellipse cx="60" cy="60" rx="48" ry="18" fill="none" stroke="url(#atomRingA)" strokeWidth="4.5" transform="rotate(90 60 60)" />
                <circle cx="24" cy="36" r="5.5" fill="#38BDF8" />
                <circle cx="96" cy="84" r="5.5" fill="#7C3AED" />
                <circle cx="94" cy="34" r="5" fill="#60A5FA" />
              </g>
              <circle cx="60" cy="60" r="21" fill="url(#atomCoreGrad)" stroke="#FFFFFF" strokeWidth="2.5" />
              <text
                x="60"
                y="65"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="16"
                fontWeight="900"
                fontFamily="system-ui, sans-serif"
              >
                AI
              </text>
            </svg>
          </div>

          {/* 1. Large Heading & 2. Subtitle */}
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-tight leading-none text-slate-900 drop-shadow-xs">
              WELCOME TO{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED]">
                CONCEPTAI
              </span>
            </h1>
            <p className="text-sm sm:text-lg text-slate-700 font-semibold max-w-2xl mx-auto">
              “Discover the science of everything. Understand how the world works.”
            </p>
          </div>

          {/* 3. Large Interactive AI Concept Search Bar */}
          <form onSubmit={handleSubmit} className="pt-2 space-y-3">
            <div className="relative flex items-center rounded-2xl bg-[#0B1736]/95 border border-blue-400/35 focus-within:border-cyan-400 focus-within:ring-4 focus-within:ring-blue-500/20 transition-all p-1.5 sm:p-2 shadow-[0_18px_40px_-10px_rgba(15,23,42,0.48)]">
              <div className="pl-3.5 pr-2 text-cyan-400 flex items-center">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any concept, scientist, theory, equation or programming topic..."
                className="w-full py-2.5 sm:py-3 px-2 bg-transparent text-white placeholder:text-slate-300/80 text-xs sm:text-base font-medium outline-none"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="px-5 sm:px-7 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-[#0EA5E9] via-[#3B82F6] to-[#7C3AED] hover:from-[#0284C7] hover:to-[#6D28D9] disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/30 shrink-0"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Exploring...</span>
                  </>
                ) : (
                  <>
                    <span>Explore</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* 4. Beginner, Intermediate & Advanced Depth Selectors + Gemini Badge */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-slate-800 mr-1">
                  Depth Level:
                </span>
                {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleDifficultySwitch(lvl)}
                    className={`px-4 py-1.5 rounded-full text-xs font-extrabold capitalize transition-all ${
                      difficultyLevel === lvl
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-md shadow-blue-500/30 scale-[1.03]'
                        : 'bg-[#101E3E] text-slate-200 hover:bg-[#192D5B] border border-slate-700/60'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <span>Powered by</span>
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-white shadow-xs text-[11px] font-black text-blue-600">
                  ⚡
                </span>
                <span className="font-bold text-slate-800">Groq AI • ConceptAI Engine</span>
              </div>
            </div>
          </form>

          {/* 5. Quick Explore Topic Buttons */}
          <div className="pt-2 space-y-2">
            <div className="flex flex-wrap justify-center items-center gap-2.5">
              <span className="text-xs sm:text-sm font-extrabold text-slate-800 mr-1">
                Quick Explore:
              </span>
              {QUICK_EXPLORE_TOPICS.slice(0, 3).map((item) => (
                <button
                  key={item.prompt}
                  type="button"
                  onClick={() => handleSearch(item.prompt)}
                  disabled={isLoading}
                  className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[#101E3E]/95 hover:bg-[#1B2F5E] text-white border border-blue-400/25 shadow-sm transition-all flex items-center gap-2 hover:-translate-y-0.5"
                >
                  {item.icon}
                  <span>{item.prompt}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap justify-center items-center gap-2.5">
              {QUICK_EXPLORE_TOPICS.slice(3).map((item) => (
                <button
                  key={item.prompt}
                  type="button"
                  onClick={() => handleSearch(item.prompt)}
                  disabled={isLoading}
                  className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[#101E3E]/95 hover:bg-[#1B2F5E] text-white border border-blue-400/25 shadow-sm transition-all flex items-center gap-2 hover:-translate-y-0.5"
                >
                  {item.icon}
                  <span>{item.prompt}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Loading Animation Panel */}
      {isLoading && (
        <div className="bg-slate-900/90 rounded-3xl p-8 shadow-2xl border border-slate-800 text-center space-y-4 animate-fade-in max-w-2xl mx-auto backdrop-blur-md">
          <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-900 border-t-cyan-400 animate-spin" />
            <Bot className="w-7 h-7 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              {loadingStep === 1 && 'Consulting ConceptAI Reasoning Engine...'}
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
                  {result.domain ? String(result.domain).replace(/_/g, ' ') : (result.subject || 'Concept Analysis')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-purple-950 text-purple-300 border border-purple-800">
                  Level: {difficultyLevel}
                </span>
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{provider === 'groq' ? 'Groq Reasoning Engine' : 'ConceptAI Engine'}</span>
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
                {result.topic || result.title || query}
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
              <span>
                {result.domain === 'general_conversation' || result.intent === 'conversation'
                  ? 'ConceptAI Response'
                  : 'Conceptual Overview & Core Answer'}
              </span>
            </h3>
            <p className="text-sm md:text-base text-slate-200 leading-relaxed font-medium">
              {result.simpleExplanation || result.answer || result.summary}
            </p>
          </div>

          {/* Detailed In-Depth Explanation */}
          {result.detailedExplanation && (
            <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center space-x-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                <span>In-Depth Analysis ({difficultyLevel} rigor)</span>
              </h3>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {result.detailedExplanation}
              </p>
            </div>
          )}

          {/* Rich Content Sections (if generated) */}
          {result.sections && result.sections.length > 0 && (
            <div className="space-y-4">
              {result.sections.map((sec, sIdx) => (
                <div key={sIdx} className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span>{sec.title}</span>
                  </h4>
                  {sec.type === 'code' ? (
                    <pre className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre">
                      <code>{sec.content}</code>
                    </pre>
                  ) : (
                    <p className="text-xs md:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                      {sec.content}
                    </p>
                  )}
                </div>
              ))}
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
          {result.importantConcepts && result.importantConcepts.length > 0 && (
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
          )}

          {/* Real-World Applications */}
          {result.realWorldApplications && result.realWorldApplications.length > 0 && (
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
          )}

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

          {/* Interactive Specialized Simulators, Visualizers or Adaptive Domain Views */}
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
              <DSAVisualizer
                initialAlgorithm={
                  result.dsaConfig?.algorithmType && result.dsaConfig.algorithmType !== 'binary_tree'
                    ? result.dsaConfig.algorithmType
                    : query.toLowerCase().includes('linked list')
                    ? 'linked_list'
                    : 'binary_search'
                }
                targetValue={result.dsaConfig?.target}
              />
            </div>
          ) : result.medicalInfo ? (
            <div className="space-y-3">
              <MedicalGuidanceViewer medicalInfo={result.medicalInfo} />
            </div>
          ) : result.mathData ? (
            <div className="space-y-3">
              <MathGraphViewer mathData={result.mathData} />
            </div>
          ) : result.chartData ? (
            <div className="space-y-3">
              <FinancialChartViewer chartData={result.chartData} />
            </div>
          ) : result.timelineEvents && result.timelineEvents.length > 0 ? (
            <div className="space-y-3">
              <HistoricalTimelineViewer timelineEvents={result.timelineEvents} />
            </div>
          ) : result.codeSnippet ? (
            <div className="space-y-3">
              <CodeDemonstrationViewer codeSnippet={result.codeSnippet} />
            </div>
          ) : result.interactive3DConcept &&
            result.interactive3DConcept.modelType &&
            result.interactive3DConcept.modelType !== 'generic_orbit' &&
            result.interactive3DConcept.modelType !== 'none' ? (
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

              {result.interactive3DConcept.description && (
                <p className="text-xs text-slate-400 italic">
                  {result.interactive3DConcept.description}
                </p>
              )}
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
                    result.topic || result.title || query,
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
