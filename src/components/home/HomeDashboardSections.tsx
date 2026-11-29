import React from 'react';
import {
  Calendar,
  Flame,
  CheckCircle2,
  Brain,
  Box,
  TrendingUp,
  Target,
  Sparkles,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { NavTab } from '../common/Navbar';

interface HomeDashboardSectionsProps {
  onNavigate: (tab: NavTab) => void;
  onSelectConceptPrompt: (prompt: string) => void;
}

export const HomeDashboardSections: React.FC<HomeDashboardSectionsProps> = ({
  onNavigate,
  onSelectConceptPrompt,
}) => {
  const { analytics, goals, dailyStatus, markDailyItemCompleted } = useProgress();

  const popularPuzzles = [
    { title: 'The Night Bridge Crossing', time: '17 min target', category: 'Logic & Time', actionTab: 'logic_arena' },
    { title: 'Water Jug Measurement', time: 'Die Hard riddle', category: 'Physics & Math', actionTab: 'logic_arena' },
    { title: 'Three Switches & One Bulb', time: 'Thermal deduction', category: 'Lateral Logic', actionTab: 'logic_arena' },
    { title: 'Spatial Cube Face Rotation', time: '3D Geometry', category: 'Spatial Insight', actionTab: 'logic_arena' },
  ];

  const popularConcepts = [
    { title: 'How Recursion Works: Call Stack', category: 'DSA', prompt: 'How does recursion work?' },
    { title: 'Binary Search in 3D Array', category: 'Algorithms', prompt: 'Why do we use binary search?' },
    { title: 'Neural Network Forward Propagation', category: 'AI & ML', prompt: 'How does a neural network learn?' },
    { title: 'Compiler Lexer and AST Tree', category: 'Computer Science', prompt: 'How does a compiler work?' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left 2 Columns: Daily Challenge, Continue Learning, Popular Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* Daily Challenge Section */}
        <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-conceptAccent/20 text-conceptPrimary flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-base text-conceptText">Daily Challenge</h3>
                <p className="text-[11px] text-conceptText-muted">
                  Persists by user & date • Refresh will not reset
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-conceptBg text-conceptPrimary">
              {dailyStatus.date}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* 1. Logical Puzzle */}
            <div className="p-3.5 rounded-2xl bg-conceptBg border border-gray-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-conceptPrimary">
                  Logic Puzzle
                </span>
                {dailyStatus.logicalPuzzleCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-conceptSuccess" />
                ) : (
                  <span className="text-[10px] text-conceptText-muted font-mono">Pending</span>
                )}
              </div>
              <h4 className="font-bold text-xs text-conceptText line-clamp-1">The Night Bridge</h4>
              <button
                onClick={() => {
                  onNavigate('logic_arena');
                  markDailyItemCompleted('logical');
                }}
                className="w-full py-1.5 rounded-xl bg-white hover:bg-conceptPrimary hover:text-white text-conceptText text-xs font-semibold shadow-xs border border-gray-200 transition-all text-center block"
              >
                {dailyStatus.logicalPuzzleCompleted ? 'Review Solution' : 'Solve Challenge'}
              </button>
            </div>

            {/* 2. Technical Concept */}
            <div className="p-3.5 rounded-2xl bg-conceptBg border border-gray-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-conceptSecondary-dark">
                  Tech Concept
                </span>
                {dailyStatus.technicalConceptCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-conceptSuccess" />
                ) : (
                  <span className="text-[10px] text-conceptText-muted font-mono">Pending</span>
                )}
              </div>
              <h4 className="font-bold text-xs text-conceptText line-clamp-1">How Recursion Works</h4>
              <button
                onClick={() => {
                  onSelectConceptPrompt('How does recursion work?');
                  markDailyItemCompleted('technical');
                }}
                className="w-full py-1.5 rounded-xl bg-white hover:bg-conceptSecondary hover:text-conceptText text-conceptText text-xs font-semibold shadow-xs border border-gray-200 transition-all text-center block"
              >
                {dailyStatus.technicalConceptCompleted ? 'Replay 3D Scene' : 'Explore Concept'}
              </button>
            </div>

            {/* 3. Math Challenge */}
            <div className="p-3.5 rounded-2xl bg-conceptBg border border-gray-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-conceptSuccess">
                  Math Logic
                </span>
                {dailyStatus.mathChallengeCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-conceptSuccess" />
                ) : (
                  <span className="text-[10px] text-conceptText-muted font-mono">Pending</span>
                )}
              </div>
              <h4 className="font-bold text-xs text-conceptText line-clamp-1">Ascending Blocks</h4>
              <button
                onClick={() => {
                  onNavigate('logic_arena');
                  markDailyItemCompleted('math');
                }}
                className="w-full py-1.5 rounded-xl bg-white hover:bg-conceptSuccess hover:text-white text-conceptText text-xs font-semibold shadow-xs border border-gray-200 transition-all text-center block"
              >
                {dailyStatus.mathChallengeCompleted ? 'Completed' : 'Test Deductions'}
              </button>
            </div>
          </div>
        </div>

        {/* Popular Logical Puzzles */}
        <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Brain className="w-5 h-5 text-conceptPrimary" />
              <h3 className="font-bold text-base text-conceptText">Popular Logical Puzzles</h3>
            </div>
            <button
              onClick={() => onNavigate('logic_arena')}
              className="text-xs font-bold text-conceptPrimary hover:underline flex items-center space-x-1"
            >
              <span>Explore Arena</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {popularPuzzles.map((p, i) => (
              <div
                key={i}
                onClick={() => onNavigate('logic_arena')}
                className="p-3.5 rounded-2xl bg-conceptBg hover:bg-conceptPrimary/5 border border-gray-200/70 hover:border-conceptPrimary/30 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold text-conceptPrimary uppercase">
                    {p.category}
                  </span>
                  <span className="text-[10px] text-conceptText-muted font-mono">{p.time}</span>
                </div>
                <h4 className="text-xs font-bold text-conceptText group-hover:text-conceptPrimary transition-colors">
                  {p.title}
                </h4>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Technical Concepts */}
        <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Box className="w-5 h-5 text-conceptSecondary-dark" />
              <h3 className="font-bold text-base text-conceptText">Popular 3D Technical Concepts</h3>
            </div>
            <button
              onClick={() => onNavigate('three_learn')}
              className="text-xs font-bold text-conceptSecondary-dark hover:underline flex items-center space-x-1"
            >
              <span>Browse Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {popularConcepts.map((c, i) => (
              <div
                key={i}
                onClick={() => onSelectConceptPrompt(c.prompt)}
                className="p-3.5 rounded-2xl bg-conceptBg hover:bg-conceptSecondary/10 border border-gray-200/70 hover:border-conceptSecondary/40 transition-all cursor-pointer group"
              >
                <span className="text-[10px] font-semibold text-conceptSecondary-dark uppercase block mb-1">
                  {c.category}
                </span>
                <h4 className="text-xs font-bold text-conceptText group-hover:text-conceptSecondary-dark transition-colors">
                  {c.title}
                </h4>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Learning Goals, Streak, Recommendations */}
      <div className="space-y-6">
        {/* Streak & Weekly Progress */}
        <div className="bg-gradient-to-br from-white to-amber-50/40 rounded-card-lg p-6 shadow-soft border border-amber-100">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Current Streak
            </span>
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500 animate-pulse" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-4xl font-black text-conceptText font-mono">
              {analytics.currentStreak}
            </span>
            <span className="text-xs font-bold text-conceptText-muted uppercase">Days active</span>
          </div>
          <p className="text-xs text-conceptText-muted mt-2 leading-relaxed">
            Consistently challenging your reasoning sharpens spatial intuition and algorithmic mastery.
          </p>
        </div>

        {/* Today's Learning Goals (Real Data) */}
        <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Target className="w-4 h-4 text-conceptPrimary" />
              <h3 className="font-bold text-sm text-conceptText">Today's Learning Goals</h3>
            </div>
            <button
              onClick={() => onNavigate('progress')}
              className="text-[11px] text-conceptPrimary font-bold hover:underline"
            >
              Customize
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-conceptText font-medium">Solve Logic Questions</span>
                <span className="font-bold text-conceptPrimary font-mono">
                  {Math.min(goals.logicalQuestionsTarget, analytics.totalAttempted)} / {goals.logicalQuestionsTarget}
                </span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-conceptPrimary h-full transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      (analytics.totalAttempted / Math.max(1, goals.logicalQuestionsTarget)) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-conceptText font-medium">Interactive 3D Lessons</span>
                <span className="font-bold text-conceptSecondary-dark font-mono">
                  {analytics.totalCorrect > 0 ? 1 : 0} / {goals.interactiveLessonsTarget}
                </span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-conceptSecondary h-full transition-all"
                  style={{
                    width: `${analytics.totalCorrect > 0 ? 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Personalized Recommendations */}
        <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60 space-y-3">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-conceptPrimary" />
            <h3 className="font-bold text-sm text-conceptText">Recommended Next</h3>
          </div>
          <p className="text-xs text-conceptText-muted leading-relaxed">
            Based on your recent reasoning accuracy in{' '}
            <span className="font-bold text-conceptText">
              {analytics.weakTopics[0] || 'Logical Reasoning'}
            </span>:
          </p>
          <div
            onClick={() => onNavigate('logic_arena')}
            className="p-3 bg-conceptPrimary/5 rounded-xl border border-conceptPrimary/20 hover:border-conceptPrimary/40 transition-all cursor-pointer"
          >
            <h4 className="text-xs font-bold text-conceptText">Practice Spatial Reasoning & Nets</h4>
            <p className="text-[11px] text-conceptText-muted mt-0.5">
              Reinforce 3D cube rotation and face prediction mechanics.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
