import React, { useState } from 'react';
import { useProgress } from '../context/ProgressContext';
import {
  BarChart3,
  Flame,
  Clock,
  Target,
  CheckCircle2,
  AlertTriangle,
  Award,
  TrendingUp,
  Brain,
  Edit2,
  Check,
} from 'lucide-react';

export const ProgressPage: React.FC = () => {
  const { analytics, goals, updateGoals, twinSimulations } = useProgress();
  const [editingGoals, setEditingGoals] = useState(false);
  const [goalInputs, setGoalInputs] = useState({
    logical: goals.logicalQuestionsTarget,
    technical: goals.technicalConceptsTarget,
    lessons: goals.interactiveLessonsTarget,
  });

  const handleSaveGoals = () => {
    updateGoals({
      logicalQuestionsTarget: goalInputs.logical,
      technicalConceptsTarget: goalInputs.technical,
      interactiveLessonsTarget: goalInputs.lessons,
    });
    setEditingGoals(false);
  };

  const categories = Object.entries(analytics.categoryStats);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-white/60">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-conceptPrimary/10 text-conceptPrimary text-xs font-bold tracking-wide mb-2">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Real Progress Analytics</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-conceptText">
          Learning & Reasoning Analytics
        </h1>
        <p className="text-xs md:text-sm text-conceptText-muted mt-1 max-w-2xl">
          Track genuine performance data, accuracy trends, solving time, and identified knowledge gaps across all sessions.
        </p>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Questions Attempted */}
        <div className="bg-white rounded-card p-5 shadow-soft border border-white/60">
          <div className="flex items-center justify-between text-conceptText-muted mb-2">
            <span className="text-xs font-semibold uppercase">Total Attempted</span>
            <Brain className="w-4 h-4 text-conceptPrimary" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-conceptText font-mono">
            {analytics.totalAttempted}
          </div>
          <p className="text-[11px] text-conceptText-muted mt-1 font-medium">
            {analytics.totalCorrect} solved correctly
          </p>
        </div>

        {/* Accuracy Percentage */}
        <div className="bg-white rounded-card p-5 shadow-soft border border-white/60">
          <div className="flex items-center justify-between text-conceptText-muted mb-2">
            <span className="text-xs font-semibold uppercase">Accuracy Rate</span>
            <Award className="w-4 h-4 text-conceptSuccess" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-conceptSuccess font-mono">
            {analytics.accuracyPercentage}%
          </div>
          <p className="text-[11px] text-conceptText-muted mt-1 font-medium">
            Verified across all tests
          </p>
        </div>

        {/* Average Solving Time */}
        <div className="bg-white rounded-card p-5 shadow-soft border border-white/60">
          <div className="flex items-center justify-between text-conceptText-muted mb-2">
            <span className="text-xs font-semibold uppercase">Avg Solving Time</span>
            <Clock className="w-4 h-4 text-conceptSecondary-dark" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-conceptText font-mono">
            {analytics.averageSolvingTimeSeconds}s
          </div>
          <p className="text-[11px] text-conceptText-muted mt-1 font-medium">
            Per puzzle attempt
          </p>
        </div>

        {/* Current Streak */}
        <div className="bg-white rounded-card p-5 shadow-soft border border-white/60">
          <div className="flex items-center justify-between text-conceptText-muted mb-2">
            <span className="text-xs font-semibold uppercase">Current Streak</span>
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-amber-600 font-mono">
            {analytics.currentStreak} Days
          </div>
          <p className="text-[11px] text-conceptText-muted mt-1 font-medium">
            Longest: {analytics.longestStreak} days
          </p>
        </div>
      </div>

      {/* Category Performance Breakdown */}
      <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60 space-y-4">
        <h3 className="font-bold text-base text-conceptText">Category-Wise Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map(([cat, stats]) => {
            const acc = stats.attempted > 0 ? Math.round((stats.correct / stats.attempted) * 100) : 0;
            return (
              <div key={cat} className="p-4 rounded-2xl bg-conceptBg border border-gray-100">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-conceptText capitalize">
                    {cat.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-mono font-bold text-conceptPrimary">
                    {stats.correct} / {stats.attempted} ({acc}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-conceptPrimary h-full transition-all duration-300"
                    style={{ width: `${acc}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weak & Strong Topics Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60">
          <div className="flex items-center space-x-2 text-conceptDanger mb-3">
            <AlertTriangle className="w-4 h-4" />
            <h3 className="font-bold text-sm text-conceptText">Identified Weak Areas</h3>
          </div>
          <p className="text-xs text-conceptText-muted mb-3 leading-relaxed">
            Topics where accuracy is below 60%. Recommended for targeted practice:
          </p>
          <div className="flex flex-wrap gap-2">
            {analytics.weakTopics.map((topic, i) => (
              <span
                key={i}
                className="px-3 py-1.5 rounded-full bg-conceptDanger-light text-conceptDanger text-xs font-semibold capitalize border border-conceptDanger/20"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60">
          <div className="flex items-center space-x-2 text-conceptSuccess mb-3">
            <CheckCircle2 className="w-4 h-4" />
            <h3 className="font-bold text-sm text-conceptText">Demonstrated Strengths</h3>
          </div>
          <p className="text-xs text-conceptText-muted mb-3 leading-relaxed">
            Topics where accuracy is 75% or higher with solid conceptual reasoning:
          </p>
          <div className="flex flex-wrap gap-2">
            {analytics.strongTopics.map((topic, i) => (
              <span
                key={i}
                className="px-3 py-1.5 rounded-full bg-conceptSuccess-light text-conceptSuccess text-xs font-semibold capitalize border border-conceptSuccess/20"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Customizable Learning Goals */}
      <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-conceptPrimary" />
            <h3 className="font-bold text-base text-conceptText">Personalized Daily Goals</h3>
          </div>
          <button
            onClick={() => {
              if (editingGoals) handleSaveGoals();
              else setEditingGoals(true);
            }}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-conceptBg hover:bg-conceptPrimary/10 text-conceptPrimary text-xs font-bold transition-all"
          >
            {editingGoals ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Save Goals</span>
              </>
            ) : (
              <>
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Targets</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-conceptBg border border-gray-100">
            <span className="text-[11px] font-bold text-conceptText-muted uppercase block mb-1">
              Daily Logic Questions
            </span>
            {editingGoals ? (
              <input
                type="number"
                min="1"
                max="20"
                value={goalInputs.logical}
                onChange={(e) => setGoalInputs({ ...goalInputs, logical: parseInt(e.target.value) || 1 })}
                className="w-full text-lg font-bold font-mono text-conceptPrimary bg-white p-2 rounded-xl border border-gray-200 outline-none"
              />
            ) : (
              <div className="text-xl font-bold font-mono text-conceptPrimary">
                {goals.logicalQuestionsTarget} Questions / Day
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-conceptBg border border-gray-100">
            <span className="text-[11px] font-bold text-conceptText-muted uppercase block mb-1">
              Technical Concept Explanations
            </span>
            {editingGoals ? (
              <input
                type="number"
                min="1"
                max="10"
                value={goalInputs.technical}
                onChange={(e) => setGoalInputs({ ...goalInputs, technical: parseInt(e.target.value) || 1 })}
                className="w-full text-lg font-bold font-mono text-conceptSecondary-dark bg-white p-2 rounded-xl border border-gray-200 outline-none"
              />
            ) : (
              <div className="text-xl font-bold font-mono text-conceptSecondary-dark">
                {goals.technicalConceptsTarget} Concepts / Day
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-conceptBg border border-gray-100">
            <span className="text-[11px] font-bold text-conceptText-muted uppercase block mb-1">
              Interactive 3D Lessons
            </span>
            {editingGoals ? (
              <input
                type="number"
                min="1"
                max="5"
                value={goalInputs.lessons}
                onChange={(e) => setGoalInputs({ ...goalInputs, lessons: parseInt(e.target.value) || 1 })}
                className="w-full text-lg font-bold font-mono text-conceptSuccess bg-white p-2 rounded-xl border border-gray-200 outline-none"
              />
            ) : (
              <div className="text-xl font-bold font-mono text-conceptSuccess">
                {goals.interactiveLessonsTarget} 3D Lesson / Day
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mistake History Table */}
      <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60 space-y-4">
        <h3 className="font-bold text-base text-conceptText">Recent Mistake Log & Explanations</h3>
        {analytics.mistakeHistory.length === 0 ? (
          <p className="text-xs text-conceptText-muted p-4 bg-conceptBg rounded-xl text-center">
            Zero recorded mistakes! Keep solving to build your personalized review history.
          </p>
        ) : (
          <div className="space-y-2">
            {analytics.mistakeHistory.map((m, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-conceptBg border border-gray-100 text-xs text-conceptText flex flex-col md:flex-row items-start md:items-center justify-between gap-2"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-conceptPrimary block">
                    {m.category.replace('_', ' ')} • {m.date}
                  </span>
                  <span className="font-semibold text-conceptText">{m.question}</span>
                  <p className="text-[11px] text-conceptText-muted mt-0.5">{m.explanation}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-conceptDanger-light text-conceptDanger font-mono text-[10px] font-bold flex-shrink-0">
                  Needs Review
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Dynamic Quiz History */}
      <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-conceptText">Completed Dynamic Quiz Sessions</h3>
          <span className="text-xs font-mono font-bold text-conceptPrimary">
            {analytics.quizHistory.length} Sessions Logged
          </span>
        </div>
        {analytics.quizHistory.length === 0 ? (
          <p className="text-xs text-conceptText-muted p-4 bg-conceptBg rounded-xl text-center">
            No completed quiz sessions yet. Head to Logic Arena to practice continuous quizzes!
          </p>
        ) : (
          <div className="space-y-2">
            {analytics.quizHistory.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-xl bg-conceptBg border border-gray-100 text-xs text-conceptText flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-conceptText capitalize">
                      {q.category.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-conceptBg border border-gray-200">
                      {q.difficulty}
                    </span>
                  </div>
                  <span className="text-[10px] text-conceptText-muted font-mono mt-0.5 block">
                    {q.completedAt.split('T')[0]} • {q.score} / {q.totalQuestions} questions
                  </span>
                </div>
                <div className="text-right">
                  <span className={`text-base font-bold font-mono ${q.percentage >= 75 ? 'text-conceptSuccess' : 'text-conceptPrimary'}`}>
                    {q.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Digital Twin Lab Saved Experiments & Engineering Interventions */}
      <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-conceptText">
              Digital Twin Lab: Saved Infrastructure Experiments
            </h3>
            <p className="text-[11px] text-conceptText-muted">
              Tracks explored environments, saved scenarios, and applied engineering solutions. Achievements require saving solved engineering interventions.
            </p>
          </div>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-studioPrimary/10 text-studioPrimary">
            {twinSimulations.length} Saved Simulation{twinSimulations.length === 1 ? '' : 's'}
          </span>
        </div>

        {twinSimulations.length === 0 ? (
          <p className="text-xs text-conceptText-muted p-4 bg-conceptBg rounded-xl text-center">
            No Digital Twin simulations saved yet. Open an infrastructure twin, click Show Analysis, apply an engineering solution, and click Save Simulation.
          </p>
        ) : (
          <div className="space-y-2">
            {twinSimulations.map((sim) => (
              <div
                key={sim.id}
                className="p-3.5 rounded-xl bg-conceptBg border border-gray-100 text-xs text-conceptText flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-conceptText">{sim.environmentName}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-gray-200">
                      {sim.solutionsApplied.length} Solution(s) Applied
                    </span>
                  </div>
                  <p className="text-[11px] text-conceptText-muted mt-0.5">
                    Event: {sim.eventId} • Outcome: {sim.summaryNote}
                  </p>
                </div>
                <span className="text-[10px] font-mono text-conceptText-muted">
                  {sim.savedAt.split('T')[0]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
