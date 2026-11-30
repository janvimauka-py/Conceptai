import React, { useState } from 'react';
import {
  Award,
  Sparkles,
  BookOpen,
  ArrowRight,
  Calculator,
  Compass,
  CheckCircle2,
  HelpCircle,
  Trophy,
  Flame,
  Globe,
  Atom,
  Cpu,
  Zap,
  ChevronRight,
  Shield,
  Layers,
  Heart,
} from 'lucide-react';
import {
  SCIENTISTS_CATALOG,
  getIndianScientists,
  getWomenInScience,
  getNobelScientists,
} from '../../services/knowledgeUniverse/scientistsCatalog';
import { DISCOVERIES_CATALOG } from '../../services/knowledgeUniverse/discoveriesCatalog';
import {
  GREATEST_SCIENTIFIC_THEORIES,
  KNOWLEDGE_CHALLENGES,
  KnowledgeChallengeQuestion,
} from '../../services/knowledgeUniverse/theoriesAndTimelineCatalog';
import { useProgress } from '../../context/ProgressContext';

interface FeaturedScientificSectionsProps {
  onSelectScientist: (scientistId: string) => void;
  onSelectDiscovery: (discoveryId: string) => void;
}

export const FeaturedScientificSections: React.FC<FeaturedScientificSectionsProps> = ({
  onSelectScientist,
  onSelectDiscovery,
}) => {
  const indianScientists = getIndianScientists();
  const womenScientists = getWomenInScience();
  const nobelScientists = getNobelScientists();

  // Daily rotating items (based on day of year)
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24
  );
  const spotlightScientist = SCIENTISTS_CATALOG[dayOfYear % SCIENTISTS_CATALOG.length];
  const discoveryOfTheDay = DISCOVERIES_CATALOG[dayOfYear % DISCOVERIES_CATALOG.length];

  // Quiz State
  const [activeQuizIndex, setActiveQuizIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizScore, setQuizScore] = useState(0);
  const [submittedQuizzes, setSubmittedQuizzes] = useState<Record<string, boolean>>({});
  const { recordQuizCompletion } = useProgress();

  const currentQuiz = KNOWLEDGE_CHALLENGES[activeQuizIndex];

  const handleSelectAnswer = (optionIndex: number) => {
    if (submittedQuizzes[currentQuiz.id]) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuiz.id]: optionIndex,
    }));
  };

  const handleSubmitAnswer = async () => {
    const selected = selectedAnswers[currentQuiz.id];
    if (selected === undefined || submittedQuizzes[currentQuiz.id]) return;

    const isCorrect = selected === currentQuiz.correctOptionIndex;
    setSubmittedQuizzes((prev) => ({ ...prev, [currentQuiz.id]: true }));

    if (isCorrect) {
      setQuizScore((prev) => prev + currentQuiz.points);
    }

    try {
      await recordQuizCompletion({
        category: 'mathematical_logic',
        difficulty: currentQuiz.difficulty,
        score: isCorrect ? currentQuiz.points : 0,
        totalQuestions: 1,
        percentage: isCorrect ? 100 : 0,
      });
    } catch {
      // Progress gracefully handled
    }
  };

  return (
    <div className="space-y-20 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* 1. SPOTLIGHT: SCIENTIST & DISCOVERY OF THE DAY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Today's Scientist Spotlight */}
        <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0F1E3D] via-[#091326] to-[#070D1E] border border-cyan-500/40 shadow-[0_0_40px_rgba(6,182,212,0.15)] flex flex-col justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Today's Scientist Spotlight</span>
            </div>

            <div className="flex items-start gap-5">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-cyan-400/50 shadow-md bg-[#081020] flex-shrink-0 flex items-center justify-center">
                {(spotlightScientist.avatarUrl || spotlightScientist.portraitUrl) ? (
                  <img
                    src={spotlightScientist.avatarUrl || spotlightScientist.portraitUrl}
                    alt={spotlightScientist.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <span className="text-xl font-bold text-cyan-400">
                    {spotlightScientist.name.slice(0, 2)}
                  </span>
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                  <span>{spotlightScientist.country || spotlightScientist.nationality}</span>
                  <span>•</span>
                  <span>{spotlightScientist.lifeSpan || spotlightScientist.lifespan}</span>
                </div>
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  {spotlightScientist.name}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-cyan-200/90 line-clamp-2">
                  {spotlightScientist.summary || spotlightScientist.tagline}
                </p>
              </div>
            </div>

            {(spotlightScientist.quote || spotlightScientist.tagline) && (
              <div className="mt-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs italic text-slate-300">
                "{spotlightScientist.quote || spotlightScientist.tagline}"
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {(spotlightScientist.discoveriesAndTheories?.length || spotlightScientist.majorDiscoveries?.length || 0)} Major Breakthroughs
            </span>
            <button
              onClick={() => onSelectScientist(spotlightScientist.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition shadow-lg shadow-cyan-500/20"
            >
              <span>Explore Full Profile</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Discovery of the Day */}
        <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#131C38] via-[#091326] to-[#070D1E] border border-indigo-500/40 shadow-[0_0_40px_rgba(99,102,241,0.15)] flex flex-col justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-4">
              <Atom className="w-3.5 h-3.5 text-indigo-400" />
              <span>Discovery of the Day</span>
            </div>

            <div className="flex items-center gap-2 text-xs text-indigo-300 font-mono mb-1">
              <span>{discoveryOfTheDay.era}</span>
              <span>•</span>
              <span>Year {discoveryOfTheDay.year}</span>
            </div>

            <h3 className="text-2xl font-bold text-white tracking-tight">
              {discoveryOfTheDay.title}
            </h3>

            <div className="mt-1 text-xs text-slate-400">
              Pioneered by{' '}
              <button
                onClick={() => onSelectScientist(discoveryOfTheDay.primaryScientistId)}
                className="text-cyan-400 font-medium hover:underline"
              >
                {discoveryOfTheDay.primaryScientistName}
              </button>
            </div>

            <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
              {discoveryOfTheDay.simpleExplanation}
            </p>

            <div className="mt-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-indigo-200/90">
              <strong className="text-indigo-300">Modern Impact: </strong>
              {discoveryOfTheDay.realLifeExamples[0]}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="text-xs text-slate-400">Interactive Simulation Ready</span>
            <button
              onClick={() => onSelectDiscovery(discoveryOfTheDay.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition shadow-lg shadow-indigo-600/25"
            >
              <span>Explore Interactive Model</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. GREATEST SCIENTIFIC THEORIES OF ALL TIME */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>Universal Foundations</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Greatest Scientific Theories of All Time
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              The fundamental theoretical frameworks that govern all physical laws, matter, and life in the cosmos.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GREATEST_SCIENTIFIC_THEORIES.map((theory) => (
            <div
              key={theory.id}
              className="p-6 rounded-2xl bg-gradient-to-b from-[#0B152A] to-[#070D1E] border border-slate-800 hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between shadow-lg group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-md bg-cyan-950/70 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300 uppercase tracking-wider">
                    {theory.discipline}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400">
                    <Atom className="w-4 h-4" />
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition">
                  {theory.title}
                </h3>

                <div className="mt-1 text-xs text-slate-400">
                  Key Architects: <span className="text-slate-300">{theory.proponents.join(', ')}</span>
                </div>

                {/* Key LaTeX Formula Badge */}
                <div className="my-3.5 p-3 rounded-xl bg-black/50 border border-cyan-500/20 text-center font-mono text-xs sm:text-sm text-cyan-300 font-bold overflow-x-auto scrollbar-none">
                  {theory.keyFormula}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {theory.corePrinciple}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                <strong className="text-cyan-300">Modern Application: </strong>
                {theory.practicalApplication}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. INDIAN SCIENTISTS & THEIR CONTRIBUTIONS */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Globe className="w-3.5 h-3.5" />
              <span>National Heritage & Scientific Pioneer Series</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Indian Scientists & Their Contributions
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              From Aryabhata's zero and planetary motion to Raman scattering, Bose-Einstein statistics, and cosmic black hole limits.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {indianScientists.map((scientist) => (
            <div
              key={scientist.id}
              onClick={() => onSelectScientist(scientist.id)}
              className="p-5 rounded-2xl bg-[#091224] border border-amber-500/25 hover:border-amber-400/60 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-[0_0_20px_rgba(245,158,11,0.15)] flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border border-amber-500/30 bg-slate-900 flex items-center justify-center flex-shrink-0">
                    {(scientist.avatarUrl || scientist.portraitUrl) ? (
                      <img
                        src={scientist.avatarUrl || scientist.portraitUrl}
                        alt={scientist.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="font-bold text-amber-400 text-sm">
                        {scientist.name.slice(0, 2)}
                      </span>
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] font-mono text-amber-300 uppercase tracking-wider">
                      {scientist.lifeSpan || scientist.lifespan}
                    </span>
                    <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition">
                      {scientist.name}
                    </h3>
                    <div className="text-xs text-slate-400">{scientist.country || scientist.nationality}</div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                  {scientist.summary || scientist.tagline}
                </p>

                {scientist.nobelPrize && (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-300 font-semibold">
                    <Award className="w-3 h-3 text-amber-400" />
                    <span>Nobel Prize in {scientist.nobelPrize.category} ({scientist.nobelPrize.year})</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-amber-400 font-medium">
                <span>View Discoveries & Equations</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. WOMEN WHO CHANGED SCIENCE */}
      <section className="space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-950/60 border border-fuchsia-500/40 text-fuchsia-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Trailblazers & Visionaries</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Women Who Changed Science
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Brilliant thinkers whose discoveries in radioactivity, programming, DNA, and quantum mechanics revolutionized civilization.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {womenScientists.map((scientist) => (
            <div
              key={scientist.id}
              onClick={() => onSelectScientist(scientist.id)}
              className="p-5 rounded-2xl bg-[#091122] border border-fuchsia-500/25 hover:border-fuchsia-400/60 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-[0_0_20px_rgba(217,70,239,0.15)] flex flex-col justify-between group"
            >
              <div>
                <div className="w-16 h-16 rounded-2xl overflow-hidden border border-fuchsia-400/40 mb-3 bg-slate-900 flex items-center justify-center">
                  {(scientist.avatarUrl || scientist.portraitUrl) ? (
                    <img
                      src={scientist.avatarUrl || scientist.portraitUrl}
                      alt={scientist.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="font-bold text-fuchsia-300">
                      {scientist.name.slice(0, 2)}
                    </span>
                  )}
                </div>

                <span className="text-[10px] font-mono text-fuchsia-400 block mb-0.5">
                  {scientist.lifeSpan || scientist.lifespan}
                </span>
                <h3 className="text-base font-bold text-white group-hover:text-fuchsia-300 transition">
                  {scientist.name}
                </h3>
                <p className="mt-1.5 text-xs text-slate-300 line-clamp-3 leading-relaxed">
                  {scientist.summary || scientist.tagline}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-fuchsia-400 font-medium">
                <span>Explore Life & Work</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. NOBEL PRIZE DISCOVERIES */}
      <section className="space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/60 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Award className="w-3.5 h-3.5" />
            <span>Highest Scientific Honors</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Nobel Prize Discoveries
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Groundbreaking breakthroughs honored with the Nobel Prize in Physics and Chemistry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {nobelScientists.slice(0, 6).map((scientist) => (
            <div
              key={scientist.id}
              onClick={() => onSelectScientist(scientist.id)}
              className="p-5 rounded-2xl bg-[#091224] border border-amber-500/30 hover:border-amber-400 transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-xs font-bold font-mono">
                    {scientist.nobelPrize?.year} Nobel in {scientist.nobelPrize?.category}
                  </span>
                  <Award className="w-4 h-4 text-amber-400" />
                </div>

                <h3 className="text-base font-bold text-white mb-1">{scientist.name}</h3>
                
                <p className="text-xs italic text-amber-200/90 bg-amber-950/30 p-2.5 rounded-xl border border-amber-500/20 mb-2">
                  "{scientist.nobelPrize?.citation}"
                </p>

                <p className="text-xs text-slate-300 line-clamp-2">
                  {scientist.summary || scientist.tagline}
                </p>
              </div>

              <div className="mt-3 pt-2 text-xs text-cyan-400 font-semibold flex items-center gap-1">
                <span>View Official Profile</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. INTERACTIVE KNOWLEDGE CHALLENGES (QUIZ ENGINE) */}
      <section className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-[#0D1833] via-[#091224] to-[#070D1E] border border-cyan-500/40 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Trophy className="w-3.5 h-3.5 text-cyan-400" />
              <span>Interactive Knowledge Challenge</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Test Your Scientific Acumen
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Solve real historical questions and earn learning points for your ConceptAI profile!
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-amber-300 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Points Earned: {quizScore} XP</span>
            </div>
          </div>
        </div>

        {/* Question Selector Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-4 scrollbar-none mb-6">
          {KNOWLEDGE_CHALLENGES.map((q, idx) => {
            const isCompleted = submittedQuizzes[q.id];
            const isActive = idx === activeQuizIndex;
            return (
              <button
                key={q.id}
                onClick={() => setActiveQuizIndex(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md'
                    : isCompleted
                    ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                <span>Q{idx + 1}</span>
                {isCompleted && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
              </button>
            );
          })}
        </div>

        {/* Current Question Box */}
        <div className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              {currentQuiz.scientistOrTopic} • {currentQuiz.difficulty.toUpperCase()}
            </span>
            <span className="text-xs font-mono text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-500/30">
              +{currentQuiz.points} XP
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-bold text-white leading-relaxed">
            {currentQuiz.question}
          </h3>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuiz.options.map((opt, idx) => {
              const isSelected = selectedAnswers[currentQuiz.id] === idx;
              const isSubmitted = submittedQuizzes[currentQuiz.id];
              const isCorrectOption = idx === currentQuiz.correctOptionIndex;

              let btnStyle = 'bg-slate-900 border-slate-800 text-slate-200 hover:border-cyan-500/40';
              if (isSubmitted) {
                if (isCorrectOption) {
                  btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-200';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-200';
                } else {
                  btnStyle = 'bg-slate-900/40 border-slate-800 text-slate-500';
                }
              } else if (isSelected) {
                btnStyle = 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow';
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectAnswer(idx)}
                  disabled={isSubmitted}
                  className={`p-4 rounded-xl border text-left text-xs sm:text-sm font-medium transition flex items-center justify-between ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {isSubmitted && isCorrectOption && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Submit / Status Bar */}
          <div className="flex items-center justify-between pt-2">
            {!submittedQuizzes[currentQuiz.id] ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={selectedAnswers[currentQuiz.id] === undefined}
                className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-30 text-slate-950 font-bold text-xs transition shadow-lg shadow-cyan-500/20"
              >
                Submit Answer
              </button>
            ) : (
              <div className="text-xs text-slate-300">
                {selectedAnswers[currentQuiz.id] === currentQuiz.correctOptionIndex ? (
                  <span className="text-emerald-400 font-bold">
                    ✓ Correct! +{currentQuiz.points} XP added to your profile!
                  </span>
                ) : (
                  <span className="text-rose-400 font-bold">
                    ✗ Incorrect. The correct answer was {currentQuiz.options[currentQuiz.correctOptionIndex]}.
                  </span>
                )}
              </div>
            )}

            {activeQuizIndex < KNOWLEDGE_CHALLENGES.length - 1 && (
              <button
                onClick={() => setActiveQuizIndex((prev) => prev + 1)}
                className="flex items-center gap-1.5 text-xs text-cyan-400 hover:underline font-semibold"
              >
                <span>Next Question</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Explanation reveal when submitted */}
          {submittedQuizzes[currentQuiz.id] && (
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed space-y-2 animate-fadeIn">
              <strong className="text-cyan-300 block">Historical & Scientific Context:</strong>
              <p>{currentQuiz.explanation}</p>
              <p className="text-slate-400 italic">{currentQuiz.historicalContext}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
