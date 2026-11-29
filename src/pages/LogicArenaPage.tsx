import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ShoppingBag,
  Code2,
  Clock,
  Boxes,
  Scale,
  Brain,
  Trophy,
  Flame,
  Target,
  Sparkles,
} from 'lucide-react';
import { ShopkeeperProfitLossPuzzle } from '../components/logicArena/puzzles/ShopkeeperProfitLossPuzzle';
import { ABCCodingPuzzle } from '../components/logicArena/puzzles/ABCCodingPuzzle';
import { ClockLogicPuzzle } from '../components/logicArena/puzzles/ClockLogicPuzzle';
import { DiceLogicPuzzle } from '../components/logicArena/puzzles/DiceLogicPuzzle';
import { MathObjectsPuzzle } from '../components/logicArena/puzzles/MathObjectsPuzzle';
import { RealLifeDecisionPuzzle } from '../components/logicArena/puzzles/RealLifeDecisionPuzzle';

type PuzzleUniverseId =
  | 'shopkeeper'
  | 'abc_coding'
  | 'clock_logic'
  | 'dice_logic'
  | 'math_objects'
  | 'real_life_decision';

type Difficulty = 'easy' | 'medium' | 'hard';

interface PuzzleWorldSpec {
  id: PuzzleUniverseId;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  badgeColor: string;
  accentColor: string;
}

const PUZZLE_WORLDS: PuzzleWorldSpec[] = [
  {
    id: 'shopkeeper',
    title: '3D Shopkeeper',
    subtitle: 'Profit, Loss & Transaction Reasoning',
    icon: <ShoppingBag className="w-5 h-5" />,
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    accentColor: 'from-amber-500 to-orange-600',
  },
  {
    id: 'abc_coding',
    title: 'ABC Coding Logic',
    subtitle: 'Pattern Shifts, Ciphers & Matrices',
    icon: <Code2 className="w-5 h-5" />,
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    accentColor: 'from-indigo-500 to-purple-600',
  },
  {
    id: 'clock_logic',
    title: '3D Clock Logic',
    subtitle: 'Hand Angles, Mirrors & Time Elapsed',
    icon: <Clock className="w-5 h-5" />,
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    accentColor: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'dice_logic',
    title: '3D Rotating Dice',
    subtitle: 'Opposite Faces & Spatial Deduction',
    icon: <Boxes className="w-5 h-5" />,
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    accentColor: 'from-purple-500 to-pink-600',
  },
  {
    id: 'math_objects',
    title: 'Interactive Math Lab',
    subtitle: 'Balance Scales, Ratios & Percentages',
    icon: <Scale className="w-5 h-5" />,
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
    accentColor: 'from-sky-500 to-blue-600',
  },
  {
    id: 'real_life_decision',
    title: 'Real-Life Decisions',
    subtitle: 'Emergency Allocations & Smart Routing',
    icon: <Brain className="w-5 h-5" />,
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    accentColor: 'from-rose-500 to-red-600',
  },
];

export const LogicArenaPage: React.FC = () => {
  const [activeWorld, setActiveWorld] = useState<PuzzleUniverseId>('shopkeeper');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [score, setScore] = useState(320);
  const [solvedCount, setSolvedCount] = useState(6);
  const [attemptCount, setAttemptCount] = useState(7);
  const [streak, setStreak] = useState(5);

  const handlePuzzleComplete = (correct: boolean) => {
    setAttemptCount((a) => a + 1);
    if (correct) {
      setScore((s) => s + (difficulty === 'easy' ? 50 : difficulty === 'medium' ? 100 : 180));
      setSolvedCount((c) => c + 1);
      setStreak((st) => st + 1);

      // Trigger celebratory confetti animation
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'],
        });
      } catch {
        // Fallback gracefully if confetti unavailable
      }
    } else {
      setStreak(0);
    }
  };

  const accuracy = Math.round((solvedCount / Math.max(1, attemptCount)) * 100);

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      {/* 1. Header Banner & Live Stats HUD */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-soft border border-slate-200/90 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold tracking-wide mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>3D Interactive Puzzle Universe</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Logical Thinking &amp; Reasoning Arena
          </h1>
          <p className="text-xs md:text-sm text-slate-600 mt-1 max-w-xl font-medium">
            Learn mathematical and deductive logic by manipulating realistic 3D scenes, objects,
            characters, and operational challenges.
          </p>
        </div>

        {/* Live Gamification Metrics HUD */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center space-x-2.5 shadow-2xs">
            <Trophy className="w-5 h-5 text-amber-600" />
            <div>
              <span className="text-[10px] font-bold uppercase text-amber-700 block">Score</span>
              <span className="text-sm font-extrabold font-mono text-amber-900">{score} pts</span>
            </div>
          </div>

          <div className="px-4 py-2.5 rounded-2xl bg-orange-50 border border-orange-200/80 flex items-center space-x-2.5 shadow-2xs">
            <Flame className="w-5 h-5 text-orange-600 animate-pulse" />
            <div>
              <span className="text-[10px] font-bold uppercase text-orange-700 block">Streak</span>
              <span className="text-sm font-extrabold font-mono text-orange-900">{streak} Days</span>
            </div>
          </div>

          <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center space-x-2.5 shadow-2xs">
            <Target className="w-5 h-5 text-emerald-600" />
            <div>
              <span className="text-[10px] font-bold uppercase text-emerald-700 block">Accuracy</span>
              <span className="text-sm font-extrabold font-mono text-emerald-900">{accuracy}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. World Selection Cards (6 Distinct 3D Environments) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {PUZZLE_WORLDS.map((world) => {
          const isActive = activeWorld === world.id;
          return (
            <button
              key={world.id}
              onClick={() => setActiveWorld(world.id)}
              className={`p-3.5 rounded-2xl text-left transition-all border flex flex-col justify-between ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-soft-lg ring-2 ring-blue-500/30'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 ${
                  isActive ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {world.icon}
              </div>
              <div>
                <h3 className="font-extrabold text-xs md:text-sm truncate">{world.title}</h3>
                <p className={`text-[10px] mt-0.5 line-clamp-1 ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                  {world.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Difficulty Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-slate-700">Active Challenge Environment:</span>
          <span className="text-xs font-extrabold text-blue-600 font-mono">
            {PUZZLE_WORLDS.find((w) => w.id === activeWorld)?.title}
          </span>
        </div>

        <div className="flex items-center space-x-1.5 p-1 bg-slate-100 rounded-xl">
          <span className="text-[11px] font-bold text-slate-500 px-2">Difficulty:</span>
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                difficulty === d
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Active 3D Puzzle Component View */}
      {activeWorld === 'shopkeeper' && (
        <ShopkeeperProfitLossPuzzle
          key={`shop_${difficulty}`}
          difficulty={difficulty}
          onPuzzleComplete={handlePuzzleComplete}
        />
      )}

      {activeWorld === 'abc_coding' && (
        <ABCCodingPuzzle
          key={`abc_${difficulty}`}
          difficulty={difficulty}
          onPuzzleComplete={handlePuzzleComplete}
        />
      )}

      {activeWorld === 'clock_logic' && (
        <ClockLogicPuzzle
          key={`clock_${difficulty}`}
          difficulty={difficulty}
          onPuzzleComplete={handlePuzzleComplete}
        />
      )}

      {activeWorld === 'dice_logic' && (
        <DiceLogicPuzzle
          key={`dice_${difficulty}`}
          difficulty={difficulty}
          onPuzzleComplete={handlePuzzleComplete}
        />
      )}

      {activeWorld === 'math_objects' && (
        <MathObjectsPuzzle
          key={`math_${difficulty}`}
          difficulty={difficulty}
          onPuzzleComplete={handlePuzzleComplete}
        />
      )}

      {activeWorld === 'real_life_decision' && (
        <RealLifeDecisionPuzzle
          key={`decision_${difficulty}`}
          difficulty={difficulty}
          onPuzzleComplete={handlePuzzleComplete}
        />
      )}
    </div>
  );
};
