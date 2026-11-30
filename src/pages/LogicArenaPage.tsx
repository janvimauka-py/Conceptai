import React, { useState, useRef } from 'react';
import {
  Brain,
  Trophy,
  Target,
  Flame,
  Sparkles,
  Play,
  Puzzle,
  Compass,
  Zap,
  Search,
  Swords,
  Box,
  Scale,
  Eye,
  Code2,
  Lightbulb,
  KeyRound,
  ShieldAlert,
  Atom,
  ShieldCheck,
  Hourglass,
  Rocket,
  Clock,
  ShoppingBag,
  ArrowLeft,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import {
  ActiveArenaGameId,
  ARENA_DIFFICULTIES,
  ArenaDifficulty,
  CLASSIC_3D_WORLDS,
  LOGIC_ARENA_17_GAMES,
  mapArenaToProgressDifficulty,
} from '../services/logicArena/logicArenaCatalog';
import {
  InteractiveLogic3DGames,
  Group1GameId,
} from '../components/logicArena/InteractiveLogic3DGames';
import {
  DetectiveStrategyObservationGames,
  Group2GameId,
} from '../components/logicArena/DetectiveStrategyObservationGames';
import {
  FiveNewArenaGames,
  Group3NewGameId,
} from '../components/logicArena/FiveNewArenaGames';
import { ClockLogicPuzzle } from '../components/logicArena/puzzles/ClockLogicPuzzle';
import { ShopkeeperProfitLossPuzzle } from '../components/logicArena/puzzles/ShopkeeperProfitLossPuzzle';
import { RealLifeDecisionPuzzle } from '../components/logicArena/puzzles/RealLifeDecisionPuzzle';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Puzzle,
  Compass,
  Sparkles,
  Zap,
  Search,
  Swords,
  Box,
  Scale,
  Eye,
  Code2,
  Lightbulb,
  KeyRound,
  ShieldAlert,
  Atom,
  ShieldCheck,
  Hourglass,
  Rocket,
};

const GROUP1_IDS: Set<string> = new Set([
  'puzzle_master',
  'maze_challenge',
  'pattern_detective',
  'circuit_breaker',
  'spatial_intelligence',
  'math_intelligence',
]);

const GROUP2_IDS: Set<string> = new Set([
  'mystery_detective',
  'strategy_arena',
  'observation_lab',
  'code_logic',
  'critical_thinking',
  'escape_room',
]);

const GROUP3_IDS: Set<string> = new Set([
  'disaster_mission',
  'quantum_lab',
  'cyber_heist',
  'time_traveler',
  'space_rescue',
]);

export const LogicArenaPage: React.FC = () => {
  const { analytics, recordAttempt } = useProgress();
  const [activeGameId, setActiveGameId] = useState<ActiveArenaGameId>('puzzle_master');
  const [difficulty, setDifficulty] = useState<ArenaDifficulty>('advanced');
  const [sessionFilter, setSessionFilter] = useState<'all' | 'new_5' | 'classic_12'>('all');
  const workspaceRef = useRef<HTMLDivElement>(null);

  const handleLaunchGame = (gameId: ActiveArenaGameId) => {
    setActiveGameId(gameId);
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleAttemptComplete = (
    correct: boolean,
    meta?: { hintsUsed?: number; seconds?: number }
  ) => {
    const gameMeta =
      LOGIC_ARENA_17_GAMES.find((g) => g.id === activeGameId) ||
      CLASSIC_3D_WORLDS.find((c) => c.id === activeGameId);

    const category = gameMeta ? gameMeta.progressCategory : 'logical_puzzles';
    recordAttempt({
      puzzleId: `arena_${activeGameId}_${difficulty}_${Date.now()}`,
      category,
      difficulty: mapArenaToProgressDifficulty(difficulty),
      isCorrect: correct,
      solvingTimeSeconds: meta?.seconds ?? 20,
      movesCount: 1,
      hintsUsed: meta?.hintsUsed ?? 0,
    });
  };

  const visible17Games =
    sessionFilter === 'new_5'
      ? LOGIC_ARENA_17_GAMES.filter((g) => g.isNew)
      : sessionFilter === 'classic_12'
      ? LOGIC_ARENA_17_GAMES.filter((g) => !g.isNew)
      : LOGIC_ARENA_17_GAMES;

  const accuracyPct = Math.round(analytics.accuracyPercentage);
  const arenaScore = analytics.totalCorrect * 25 + analytics.currentStreak * 15;

  return (
    <div className="min-h-screen pb-16 space-y-8 animate-fade-in">
      {/* 1. LOGIC ARENA HERO BANNER */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81] text-white p-6 md:p-9 shadow-soft-xl border border-indigo-400/25">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-extrabold tracking-wider uppercase text-cyan-300">
              <Brain className="w-3.5 h-3.5" />
              <span>17 3D Worlds + 3 Classic Real-World Studios</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-sky-100 to-cyan-300 bg-clip-text text-transparent">
              LOGIC ARENA
            </h1>
            <p className="text-base md:text-lg font-extrabold text-sky-200">
              Think Beyond Limits. Solve the Impossible.
            </p>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-xl">
              Enter immersive 3D worlds, challenge your intelligence and solve complex real-world problems with live Gemini AI coaching and visual 3D replays.
            </p>
          </div>

          {/* Live Synced Progress Telemetry */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/15 text-center min-w-[96px]">
              <Trophy className="w-4 h-4 text-amber-300 mx-auto mb-1" />
              <div className="text-lg md:text-xl font-black text-white">{arenaScore}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Arena Score</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/15 text-center min-w-[96px]">
              <Target className="w-4 h-4 text-emerald-300 mx-auto mb-1" />
              <div className="text-lg md:text-xl font-black text-white">{accuracyPct}%</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Accuracy</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/15 text-center min-w-[96px]">
              <Flame className="w-4 h-4 text-orange-400 mx-auto mb-1" />
              <div className="text-lg md:text-xl font-black text-white">{analytics.currentStreak}d</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Streak</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CLASSIC 3D STUDIOS BAR (Clock 6 Scenes, Indian 3D Market 5 Shops, Real-Life 8 Worlds) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base md:text-lg font-extrabold text-slate-900">
              Featured Real-World 3D Studios
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Upgraded with interactive 3D hands, Indian ₹ marketplace SI/CI labs &amp; 8 live operational environments
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CLASSIC_3D_WORLDS.map((cw) => {
            const active = activeGameId === cw.id;
            return (
              <button
                key={cw.id}
                type="button"
                onClick={() => handleLaunchGame(cw.id)}
                className={`group text-left rounded-2xl p-4 border transition-all flex flex-col justify-between gap-3 ${
                  active
                    ? 'bg-slate-900 text-white border-indigo-500 ring-2 ring-indigo-500/30 shadow-soft-xl'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-indigo-300 hover:shadow-md'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-9 h-9 rounded-xl bg-gradient-to-br ${cw.gradient} text-white flex items-center justify-center shadow-sm`}
                    >
                      {cw.id === 'clock_3d' ? (
                        <Clock className="w-4 h-4" />
                      ) : cw.id === 'market_3d' ? (
                        <ShoppingBag className="w-4 h-4" />
                      ) : (
                        <Brain className="w-4 h-4" />
                      )}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        active ? 'bg-white/15 text-cyan-300' : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {cw.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold">{cw.title}</h3>
                  <p className={`text-xs leading-relaxed ${active ? 'text-slate-300' : 'text-slate-600'}`}>
                    {cw.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/20 text-xs font-extrabold">
                  <span className={active ? 'text-cyan-300' : 'text-indigo-600'}>
                    {active ? 'Active in Studio Below' : 'Launch 3D Studio'}
                  </span>
                  <Play className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. ALL 17 INTERACTIVE 3D LOGIC ARENA GAMES */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base md:text-lg font-extrabold text-slate-900">
              17 Interactive 3D Intelligence Arenas
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              12 Core Upgraded Games + 5 Brand-New Sci-Fi &amp; Operations Missions
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
            {[
              { id: 'all' as const, label: 'All 17 Games' },
              { id: 'classic_12' as const, label: 'Core 12' },
              { id: 'new_5' as const, label: '5 New Missions' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSessionFilter(f.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  sessionFilter === f.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visible17Games.map((game) => {
            const IconComp = ICON_MAP[game.iconName] || Brain;
            const isActive = activeGameId === game.id;
            return (
              <div
                key={game.id}
                onClick={() => handleLaunchGame(game.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleLaunchGame(game.id)}
                className={`group cursor-pointer rounded-2xl p-4 border transition-all flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'bg-gradient-to-br from-slate-900 to-indigo-950 text-white border-indigo-400 ring-2 ring-indigo-500/35 shadow-soft-xl'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-indigo-300 hover:-translate-y-0.5 hover:shadow-md'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${game.accentGradient} text-white flex items-center justify-center shadow-sm`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {game.isNew && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950">
                          NEW
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                          isActive ? 'bg-white/10 text-cyan-200' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        #{game.order}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold leading-snug">{game.title}</h3>
                    <p className={`text-[11px] mt-1 leading-relaxed ${isActive ? 'text-slate-300' : 'text-slate-600'}`}>
                      {game.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {game.skillsTrained.slice(0, 2).map((sk) => (
                      <span
                        key={sk}
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                          isActive ? 'bg-white/10 text-indigo-200' : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/20">
                  <span className={`text-[11px] font-bold ${isActive ? 'text-cyan-300' : 'text-blue-600'}`}>
                    {isActive ? 'Playing Now' : 'Play Now →'}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 ${
                      isActive
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-800 transition-colors'
                    }`}
                  >
                    <Play className="w-3 h-3" />
                    Enter
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. ACTIVE 3D CHALLENGE STUDIO + DIFFICULTY SELECTOR */}
      <section ref={workspaceRef} className="space-y-4 pt-2">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
              title="Back to All 17 Arena Cards"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">
                Active 3D Arena Difficulty Tier
              </p>
              <p className="text-xs font-bold text-slate-700">
                Switch tiers anytime — every puzzle adapts constraints dynamically
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ARENA_DIFFICULTIES.map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setDifficulty(tier.id)}
                title={tier.description}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
                  difficulty === tier.id
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white border-transparent shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>
        </div>

        {/* Render Active Interactive 3D Game */}
        {activeGameId === 'clock_3d' && (
          <ClockLogicPuzzle difficulty={difficulty} onPuzzleComplete={handleAttemptComplete} />
        )}
        {activeGameId === 'market_3d' && (
          <ShopkeeperProfitLossPuzzle difficulty={difficulty} onPuzzleComplete={handleAttemptComplete} />
        )}
        {activeGameId === 'real_life_3d' && (
          <RealLifeDecisionPuzzle difficulty={difficulty} onPuzzleComplete={handleAttemptComplete} />
        )}
        {GROUP1_IDS.has(activeGameId) && (
          <InteractiveLogic3DGames
            gameId={activeGameId as Group1GameId}
            difficulty={difficulty}
            onAttemptComplete={handleAttemptComplete}
          />
        )}
        {GROUP2_IDS.has(activeGameId) && (
          <DetectiveStrategyObservationGames
            gameId={activeGameId as Group2GameId}
            difficulty={difficulty}
            onAttemptComplete={handleAttemptComplete}
          />
        )}
        {GROUP3_IDS.has(activeGameId) && (
          <FiveNewArenaGames
            gameId={activeGameId as Group3NewGameId}
            difficulty={difficulty}
            onAttemptComplete={handleAttemptComplete}
          />
        )}
      </section>
    </div>
  );
};
