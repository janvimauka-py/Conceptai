import React from 'react';
import {
  Calendar,
  Flame,
  CheckCircle2,
  Brain,
  Box,
  Boxes,
  Building2,
  HeartPulse,
  GraduationCap,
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

            {/* 2. Technical / Digital Twin Challenge */}
            <div className="p-3.5 rounded-2xl bg-conceptBg border border-gray-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-700">
                  Twin Scenario
                </span>
                {dailyStatus.technicalConceptCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-conceptSuccess" />
                ) : (
                  <span className="text-[10px] text-conceptText-muted font-mono">Pending</span>
                )}
              </div>
              <h4 className="font-bold text-xs text-conceptText line-clamp-1">Smart City Power Grid</h4>
              <button
                onClick={() => {
                  onNavigate('digital_twin_lab');
                  markDailyItemCompleted('technical');
                }}
                className="w-full py-1.5 rounded-xl bg-white hover:bg-cyan-600 hover:text-white text-conceptText text-xs font-semibold shadow-xs border border-gray-200 transition-all text-center block"
              >
                {dailyStatus.technicalConceptCompleted ? 'Review Simulation' : 'Run Simulation'}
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

        {/* Digital Twin Simulation Environments */}
        <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Boxes className="w-5 h-5 text-cyan-600" />
              <div>
                <h3 className="font-bold text-base text-conceptText">Global Digital Twin Simulation Platform</h3>
                <p className="text-[11px] text-conceptText-muted">17 infrastructure twins with interior & underground X-ray, human impact & engineering solutions</p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('digital_twin_lab')}
              className="text-xs font-bold text-cyan-700 hover:underline flex items-center space-x-1"
            >
              <span>Explore 17 Hubs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div
              onClick={() => onNavigate('digital_twin_lab')}
              className="p-3.5 rounded-2xl bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-200/60 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="p-1.5 rounded-lg bg-[#526FC4] text-white">
                  <HeartPulse className="w-4 h-4" />
                </span>
                <span className="text-[10px] font-bold text-[#526FC4] uppercase">Flagship · ICU</span>
              </div>
              <h4 className="text-xs font-bold text-conceptText group-hover:text-[#526FC4] transition-colors">
                Hospital & ICU Twin
              </h4>
              <p className="text-[11px] text-conceptText-muted mt-1 line-clamp-2">
                Floor 2 ICU, backup UPS & diesel cascade, patient impact & microgrid fixes.
              </p>
            </div>

            <div
              onClick={() => onNavigate('digital_twin_lab')}
              className="p-3.5 rounded-2xl bg-cyan-50/50 hover:bg-cyan-50 border border-cyan-200/60 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="p-1.5 rounded-lg bg-[#70BFC1] text-white">
                  <GraduationCap className="w-4 h-4" />
                </span>
                <span className="text-[10px] font-bold text-cyan-700 uppercase">Campus · Hydrology</span>
              </div>
              <h4 className="text-xs font-bold text-conceptText group-hover:text-cyan-700 transition-colors">
                University Campus Twin
              </h4>
              <p className="text-[11px] text-conceptText-muted mt-1 line-clamp-2">
                AI & robotics labs, basement drainage, student safety & sponge-campus fixes.
              </p>
            </div>

            <div
              onClick={() => onNavigate('digital_twin_lab')}
              className="p-3.5 rounded-2xl bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-200/60 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="p-1.5 rounded-lg bg-[#319B70] text-white">
                  <Building2 className="w-4 h-4" />
                </span>
                <span className="text-[10px] font-bold text-emerald-700 uppercase">Urban District</span>
              </div>
              <h4 className="text-xs font-bold text-conceptText group-hover:text-emerald-700 transition-colors">
                Smart City Twin
              </h4>
              <p className="text-[11px] text-conceptText-muted mt-1 line-clamp-2">
                Subsurface mains, Rational Q runoff, traffic grid, hospital & school zones.
              </p>
            </div>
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
