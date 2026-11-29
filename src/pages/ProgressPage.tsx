import React, { useState, useMemo } from 'react';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../context/AuthContext';
import {
  BarChart3,
  Flame,
  Clock,
  Target,
  CheckCircle2,
  AlertTriangle,
  Award,
  Brain,
  Edit2,
  Check,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  User,
  Sparkles,
  BookOpen,
  X,
  ShieldCheck,
  HelpCircle,
  FileText,
} from 'lucide-react';
import { getLocalGuestAttempts } from '../services/supabaseClient';
import { PuzzleAttemptRecord } from '../types/puzzles';

export const ProgressPage: React.FC = () => {
  const { analytics, goals, updateGoals, twinSimulations } = useProgress();
  const { user, isGuest } = useAuth();

  const [editingGoals, setEditingGoals] = useState(false);
  const [goalInputs, setGoalInputs] = useState({
    logical: goals.logicalQuestionsTarget,
    technical: goals.technicalConceptsTarget,
    lessons: goals.interactiveLessonsTarget,
  });

  // Calendar State
  const [currentCalendarDate, setCurrentCalendarDate] = useState(() => new Date());
  const [selectedDateDetails, setSelectedDateDetails] = useState<{
    dateStr: string;
    formattedDate: string;
    hasActivity: boolean;
    attempted: number;
    completed: number;
    incorrect: number;
    topicsPracticed: string[];
  } | null>(null);

  const handleSaveGoals = () => {
    updateGoals({
      logicalQuestionsTarget: goalInputs.logical,
      technicalConceptsTarget: goalInputs.technical,
      interactiveLessonsTarget: goalInputs.lessons,
    });
    setEditingGoals(false);
  };

  // Load all attempts for granular date lookup
  const allAttempts: PuzzleAttemptRecord[] = useMemo(() => {
    try {
      return getLocalGuestAttempts();
    } catch {
      return [];
    }
  }, [analytics.totalAttempted]);

  // Map of date (YYYY-MM-DD) -> attempts
  const attemptsByDate = useMemo(() => {
    const map = new Map<string, PuzzleAttemptRecord[]>();
    allAttempts.forEach((att) => {
      if (!att.completedAt) return;
      const d = att.completedAt.split('T')[0];
      if (!map.has(d)) map.set(d, []);
      map.get(d)!.push(att);
    });
    return map;
  }, [allAttempts]);

  // Today's date in YYYY-MM-DD
  const todayStr = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  // Calendar calculations
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth(); // 0-indexed

  const monthName = useMemo(() => {
    return currentCalendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }, [currentCalendarDate]);

  const daysInMonth = useMemo(() => {
    return new Date(year, month + 1, 0).getDate();
  }, [year, month]);

  const firstDayOfWeek = useMemo(() => {
    return new Date(year, month, 1).getDay(); // 0 = Sunday
  }, [year, month]);

  const prevMonth = () => {
    setCurrentCalendarDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentCalendarDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleDateClick = (dayNumber: number) => {
    const y = year;
    const m = String(month + 1).padStart(2, '0');
    const d = String(dayNumber).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;

    // No future attendance
    if (dateStr > todayStr) return;

    const dateObj = new Date(year, month, dayNumber);
    const formattedDate = dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    const dayAttempts = attemptsByDate.get(dateStr) || [];
    const quizzesOnDay = (analytics.quizHistory || []).filter(
      (q) => q.completedAt && q.completedAt.split('T')[0] === dateStr
    );
    const simsOnDay = (twinSimulations || []).filter(
      (s) => s.savedAt && s.savedAt.split('T')[0] === dateStr
    );

    const hasActivity = dayAttempts.length > 0 || quizzesOnDay.length > 0 || simsOnDay.length > 0;
    const attempted = dayAttempts.length + quizzesOnDay.reduce((acc, q) => acc + q.totalQuestions, 0);
    const completed = dayAttempts.filter((a) => a.isCorrect).length + quizzesOnDay.reduce((acc, q) => acc + q.score, 0);
    const incorrect = Math.max(0, attempted - completed);

    const topicsSet = new Set<string>();
    dayAttempts.forEach((a) => topicsSet.add(a.category.replace('_', ' ')));
    quizzesOnDay.forEach((q) => topicsSet.add(q.category.replace('_', ' ')));
    simsOnDay.forEach((s) => topicsSet.add(`${s.environmentName} Simulation`));

    setSelectedDateDetails({
      dateStr,
      formattedDate,
      hasActivity,
      attempted,
      completed,
      incorrect,
      topicsPracticed: Array.from(topicsSet),
    });
  };

  // One tailored recommendation based on actual metrics
  const personalizedRecommendation = useMemo(() => {
    if (analytics.weakTopics.length > 0 && analytics.weakTopics[0] !== 'Puzzles in progress') {
      const weak = analytics.weakTopics[0];
      return `Targeted Focus on ${weak}: Your recent accuracy indicates opportunities for improvement in this area. We recommend exploring governing formulas in the Equation Lab and testing concepts in the 3D Simulation Universe before retrying questions.`;
    }
    if (analytics.accuracyPercentage >= 80 && analytics.totalAttempted >= 5) {
      return `Advanced Mastery Recommended: You are demonstrating strong conceptual accuracy (${analytics.accuracyPercentage}%). Try switching your learning depth to 'Advanced' in the AI Search Experience and explore relativistic physics and algorithmic complexity.`;
    }
    return `Foundational Practice: Begin each session with 5 questions in the Logic Arena and inspect real-world physical systems in the Digital Twin Lab to establish robust physical intuitions.`;
  }, [analytics.weakTopics, analytics.accuracyPercentage, analytics.totalAttempted]);

  const reportDateFormatted = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const totalIncorrect = Math.max(0, analytics.totalAttempted - analytics.totalCorrect);

  return (
    <div className="space-y-8 pb-12 animate-fade-in max-w-6xl mx-auto">
      {/* 1. Official Report Card Header */}
      <div className="bg-white rounded-card-xl p-6 md:p-8 shadow-soft border border-slate-200/90 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-blue-100/50 via-cyan-100/30 to-transparent rounded-bl-full pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          {/* Profile Details */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.displayName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-conceptPrimary shadow-md"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-glow-primary">
                  {(user?.displayName || 'C').slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-emerald-500 text-white ring-2 ring-white">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
                  ConceptAI Official Student Record
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  ID: #{user?.id ? user.id.slice(0, 8) : 'GUEST-01'}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">
                {user?.displayName || 'Concept Explorer'}
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                {user?.email || 'learner@conceptai.app'} • {isGuest ? 'Guest Session' : 'Verified Learner'}
              </p>
            </div>
          </div>

          {/* Report Date & Status */}
          <div className="flex flex-col sm:items-end justify-center border-t md:border-t-0 md:border-l border-slate-200 pt-3 md:pt-0 md:pl-6 space-y-1">
            <span className="text-[10px] uppercase font-black tracking-wider text-slate-400">
              Report Generation Date
            </span>
            <div className="flex items-center space-x-1.5 text-slate-800 font-bold text-sm">
              <CalendarIcon className="w-4 h-4 text-conceptPrimary" />
              <span>{reportDateFormatted}</span>
            </div>
            <span className="text-[11px] text-emerald-600 font-bold flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Academic Invariants Verified</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Key Report Card Performance Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Questions Attempted */}
        <div className="bg-white rounded-card p-5 shadow-soft border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Questions Attempted</span>
            <Brain className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-slate-900 font-mono">
            {analytics.totalAttempted}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">
            Across Logic Arena & Quizzes
          </p>
        </div>

        {/* Questions Completed (Correct) */}
        <div className="bg-white rounded-card p-5 shadow-soft border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Questions Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-emerald-600 font-mono">
            {analytics.totalCorrect}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">
            Solved with sound reasoning
          </p>
        </div>

        {/* Incorrect Answers */}
        <div className="bg-white rounded-card p-5 shadow-soft border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Incorrect Answers</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-rose-600 font-mono">
            {totalIncorrect}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">
            Recorded for review & practice
          </p>
        </div>

        {/* Accuracy Rate */}
        <div className="bg-white rounded-card p-5 shadow-soft border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Accuracy Rate</span>
            <Award className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-indigo-600 font-mono">
            {analytics.accuracyPercentage}%
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">
            {analytics.currentStreak} Day Genuine Streak
          </p>
        </div>
      </div>

      {/* 3. Strengths, Weaknesses & Personalized Recommendation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Topics Requiring Improvement */}
        <div className="bg-white rounded-card-lg p-6 shadow-soft border border-slate-200/80 space-y-3">
          <div className="flex items-center space-x-2 text-rose-600">
            <AlertTriangle className="w-4 h-4" />
            <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider">
              Topics Requiring Improvement
            </h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Concepts where accuracy is below 60%. Prioritize these areas for targeted review:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {analytics.weakTopics.map((topic, i) => (
              <span
                key={i}
                className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold capitalize border border-rose-200"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>

        {/* Demonstrated Strengths */}
        <div className="bg-white rounded-card-lg p-6 shadow-soft border border-slate-200/80 space-y-3">
          <div className="flex items-center space-x-2 text-emerald-600">
            <CheckCircle2 className="w-4 h-4" />
            <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider">
              Demonstrated Academic Strengths
            </h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Domains where you maintain high accuracy (75%+) and solid logical deduction:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {analytics.strongTopics.map((topic, i) => (
              <span
                key={i}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold capitalize border border-emerald-200"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 4. One Personalized Recommendation Box */}
      <div className="p-5 md:p-6 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-soft-lg space-y-2">
        <div className="flex items-center space-x-2 text-cyan-300">
          <Sparkles className="w-4 h-4" />
          <h3 className="text-xs font-black uppercase tracking-wider">
            Personalized Academic Recommendation
          </h3>
        </div>
        <p className="text-sm md:text-base text-slate-100 font-medium leading-relaxed">
          "{personalizedRecommendation}"
        </p>
      </div>

      {/* 5. MY ATTENDANCE – Interactive Monthly Calendar */}
      <div className="bg-white rounded-card-xl p-6 md:p-8 shadow-soft border border-slate-200/90 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <CalendarIcon className="w-5 h-5 text-conceptPrimary" />
              <h2 className="text-lg md:text-xl font-black text-slate-900">
                My Attendance Calendar
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Attendance is strictly recorded on genuine learning activity (puzzles attempted, quizzes taken, simulations saved).
            </p>
          </div>

          {/* Month Navigation Controls */}
          <div className="flex items-center space-x-3 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 self-start sm:self-auto">
            <button
              onClick={prevMonth}
              className="p-1 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-extrabold text-xs md:text-sm text-slate-900 min-w-[140px] text-center font-mono">
              {monthName}
            </span>
            <button
              onClick={nextMonth}
              className="p-1 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="space-y-2">
          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 gap-1 md:gap-2 text-center text-xs font-black text-slate-400 uppercase tracking-wider py-1">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Date Bubbles */}
          <div className="grid grid-cols-7 gap-1 md:gap-2">
            {/* Empty offset padding for days before month begins */}
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-10 md:h-12" />
            ))}

            {/* Days in Month */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const y = year;
              const m = String(month + 1).padStart(2, '0');
              const d = String(dayNum).padStart(2, '0');
              const dateStr = `${y}-${m}-${d}`;

              const isToday = dateStr === todayStr;
              const isFuture = dateStr > todayStr;

              // Check genuine activity on this date
              const dayAttempts = attemptsByDate.get(dateStr) || [];
              const dayQuizzes = (analytics.quizHistory || []).filter(
                (q) => q.completedAt && q.completedAt.split('T')[0] === dateStr
              );
              const daySims = (twinSimulations || []).filter(
                (s) => s.savedAt && s.savedAt.split('T')[0] === dateStr
              );
              const hasActivity = dayAttempts.length > 0 || dayQuizzes.length > 0 || daySims.length > 0;

              return (
                <button
                  key={dayNum}
                  onClick={() => handleDateClick(dayNum)}
                  disabled={isFuture}
                  className={`h-10 md:h-12 rounded-xl text-xs md:text-sm font-bold flex flex-col items-center justify-center relative transition-all border ${
                    isFuture
                      ? 'bg-slate-50/60 text-slate-300 border-transparent cursor-not-allowed'
                      : hasActivity
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
                  } ${isToday ? 'ring-2 ring-blue-500 font-black' : ''}`}
                  title={
                    isFuture
                      ? 'Future date — no attendance'
                      : hasActivity
                      ? `${dateStr}: Learning activity recorded`
                      : `${dateStr}: No activity recorded`
                  }
                >
                  <span>{dayNum}</span>
                  {hasActivity && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-500 pt-3 border-t border-slate-100">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-md bg-emerald-500" />
            <span>Genuine Learning Activity</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-md bg-slate-200 border border-slate-300" />
            <span>No Activity Recorded</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-md bg-slate-100 ring-2 ring-blue-500" />
            <span>Today's Date</span>
          </div>
          <div className="flex items-center space-x-1.5 text-slate-400">
            <span className="w-3 h-3 rounded-md bg-slate-50 border border-slate-200 opacity-60" />
            <span>Future Date (No Attendance)</span>
          </div>
        </div>
      </div>

      {/* Date Detail Inspection Modal */}
      {selectedDateDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-card-lg shadow-2xl w-full max-w-md p-6 border border-slate-200 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Attendance Detail Record
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {selectedDateDetails.formattedDate}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDateDetails(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedDateDetails.hasActivity ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center space-x-2 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Genuine Learning Activity Recorded</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Attempted</span>
                    <span className="text-base font-mono font-black text-slate-900">{selectedDateDetails.attempted}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 block">Completed</span>
                    <span className="text-base font-mono font-black text-emerald-600">{selectedDateDetails.completed}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200">
                    <span className="text-[10px] uppercase font-bold text-rose-700 block">Incorrect</span>
                    <span className="text-base font-mono font-black text-rose-600">{selectedDateDetails.incorrect}</span>
                  </div>
                </div>

                {selectedDateDetails.topicsPracticed.length > 0 && (
                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-slate-700 block">Topics & Scenarios Practiced:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedDateDetails.topicsPracticed.map((t, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold capitalize text-[11px]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center mx-auto text-slate-500">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-slate-700">
                  No learning activity recorded on this date.
                </h4>
                <p className="text-[11px] text-slate-500">
                  Attendance is only marked when puzzles or quizzes are actively completed.
                </p>
              </div>
            )}

            <button
              onClick={() => setSelectedDateDetails(null)}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* 6. Customizable Daily Targets */}
      <div className="bg-white rounded-card-lg p-6 shadow-soft border border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-conceptPrimary" />
            <h3 className="font-bold text-base text-conceptText">Personalized Daily Targets</h3>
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
                <span>Save Targets</span>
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

      {/* 7. Mistake History Log */}
      <div className="bg-white rounded-card-lg p-6 shadow-soft border border-slate-200/80 space-y-4">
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
    </div>
  );
};
