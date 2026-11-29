import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  AnalyticsSummary,
  DailyChallengeStatus,
  UserLearningGoal,
  QuizHistoryRecord,
  TwinSimulationRecord,
} from '../types/progress';
import { PuzzleAttemptRecord, PuzzleCategory, DifficultyLevel } from '../types/puzzles';
import { useAuth } from './AuthContext';
import {
  supabase,
  isSupabaseConfigured,
  getLocalGuestAttempts,
  saveLocalGuestAttempt,
  getLocalGuestGoals,
  saveLocalGuestGoals,
  getLocalCompletedQuestionIds,
  saveLocalCompletedQuestionId,
  getLocalQuizHistory,
  saveLocalQuizHistory,
  getLocalTwinSimulations,
  saveLocalTwinSimulation,
} from '../services/supabaseClient';

interface ProgressContextType {
  analytics: AnalyticsSummary;
  goals: UserLearningGoal;
  dailyStatus: DailyChallengeStatus;
  twinSimulations: TwinSimulationRecord[];
  recordAttempt: (attempt: Omit<PuzzleAttemptRecord, 'id' | 'completedAt'>) => Promise<void>;
  recordQuizCompletion: (quiz: Omit<QuizHistoryRecord, 'id' | 'completedAt'>) => Promise<void>;
  recordTwinSimulation: (
    sim: Omit<TwinSimulationRecord, 'id' | 'savedAt'>
  ) => Promise<void>;
  updateGoals: (newGoals: Partial<UserLearningGoal>) => Promise<void>;
  markDailyItemCompleted: (type: 'logical' | 'technical' | 'math') => Promise<void>;
  refreshStats: () => Promise<void>;
}

const defaultAnalytics: AnalyticsSummary = {
  totalAttempted: 0,
  totalCorrect: 0,
  accuracyPercentage: 0,
  averageSolvingTimeSeconds: 0,
  currentStreak: 1,
  longestStreak: 1,
  categoryStats: {
    number_patterns: { attempted: 0, correct: 0 },
    logical_puzzles: { attempted: 0, correct: 0 },
    verbal_reasoning: { attempted: 0, correct: 0 },
    spatial_reasoning: { attempted: 0, correct: 0 },
    mathematical_logic: { attempted: 0, correct: 0 },
    algorithmic_thinking: { attempted: 0, correct: 0 },
  },
  difficultyStats: {
    easy: { attempted: 0, correct: 0 },
    medium: { attempted: 0, correct: 0 },
    hard: { attempted: 0, correct: 0 },
  },
  weakTopics: [],
  strongTopics: [],
  completedQuestionIds: [],
  quizHistory: [],
  mistakeHistory: [],
  recentActivity: [],
};

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(defaultAnalytics);
  const [goals, setGoals] = useState<UserLearningGoal>(getLocalGuestGoals());
  const [twinSimulations, setTwinSimulations] = useState<TwinSimulationRecord[]>(() =>
    getLocalTwinSimulations()
  );
  const [dailyStatus, setDailyStatus] = useState<DailyChallengeStatus>({
    date: new Date().toISOString().split('T')[0],
    logicalPuzzleCompleted: false,
    technicalConceptCompleted: false,
    mathChallengeCompleted: false,
  });

  const calculateAnalyticsFromAttempts = (attempts: PuzzleAttemptRecord[]): AnalyticsSummary => {
    const completedQuestionIds = getLocalCompletedQuestionIds();
    const quizHistory = getLocalQuizHistory();

    if (!attempts || attempts.length === 0) {
      return {
        ...defaultAnalytics,
        completedQuestionIds,
        quizHistory,
        recentActivity: [{ date: new Date().toISOString().split('T')[0], count: 0 }],
      };
    }

    const totalAttempted = attempts.length;
    const totalCorrect = attempts.filter((a) => a.isCorrect).length;
    const accuracyPercentage = Math.round((totalCorrect / totalAttempted) * 100);
    const totalTime = attempts.reduce((acc, curr) => acc + (curr.solvingTimeSeconds || 0), 0);
    const averageSolvingTimeSeconds = Math.round(totalTime / totalAttempted);

    const categoryStats: Record<PuzzleCategory, { attempted: number; correct: number }> = {
      number_patterns: { attempted: 0, correct: 0 },
      logical_puzzles: { attempted: 0, correct: 0 },
      verbal_reasoning: { attempted: 0, correct: 0 },
      spatial_reasoning: { attempted: 0, correct: 0 },
      mathematical_logic: { attempted: 0, correct: 0 },
      algorithmic_thinking: { attempted: 0, correct: 0 },
    };

    const difficultyStats: Record<DifficultyLevel, { attempted: number; correct: number }> = {
      easy: { attempted: 0, correct: 0 },
      medium: { attempted: 0, correct: 0 },
      hard: { attempted: 0, correct: 0 },
    };

    attempts.forEach((a) => {
      if (categoryStats[a.category]) {
        categoryStats[a.category].attempted += 1;
        if (a.isCorrect) categoryStats[a.category].correct += 1;
      }
      if (difficultyStats[a.difficulty]) {
        difficultyStats[a.difficulty].attempted += 1;
        if (a.isCorrect) difficultyStats[a.difficulty].correct += 1;
      }
    });

    const categoryAccuracies = Object.entries(categoryStats)
      .filter(([_, data]) => data.attempted > 0)
      .map(([cat, data]) => ({
        category: cat.replace('_', ' '),
        accuracy: data.correct / data.attempted,
      }));

    const weakTopics = categoryAccuracies
      .filter((c) => c.accuracy < 0.6)
      .map((c) => c.category);

    const strongTopics = categoryAccuracies
      .filter((c) => c.accuracy >= 0.75)
      .map((c) => c.category);

    const mistakes = attempts
      .filter((a) => !a.isCorrect)
      .map((a) => ({
        id: a.id,
        question: a.puzzleId,
        category: a.category,
        userAnswer: 'Incorrect move',
        correctAnswer: 'Target state',
        explanation: a.mistakeDetails || 'Review step-by-step logic and rules',
        date: a.completedAt.split('T')[0],
      }))
      .slice(0, 10);

    const activityMap: Record<string, number> = {};
    attempts.forEach((a) => {
      const d = a.completedAt.split('T')[0];
      activityMap[d] = (activityMap[d] || 0) + 1;
    });

    const recentActivity = Object.entries(activityMap)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalAttempted,
      totalCorrect,
      accuracyPercentage,
      averageSolvingTimeSeconds,
      currentStreak: Math.max(1, Object.keys(activityMap).length),
      longestStreak: Math.max(1, Object.keys(activityMap).length),
      categoryStats,
      difficultyStats,
      weakTopics: weakTopics.length ? weakTopics : ['Puzzles in progress'],
      strongTopics: strongTopics.length ? strongTopics : ['Building foundation'],
      completedQuestionIds,
      quizHistory,
      mistakeHistory: mistakes,
      recentActivity,
    };
  };

  const refreshStats = async () => {
    if (!user) return;
    if (user.isGuest || !isSupabaseConfigured || !supabase) {
      const attempts = getLocalGuestAttempts();
      setAnalytics(calculateAnalyticsFromAttempts(attempts));
      return;
    }

    try {
      const { data, error } = await supabase
        .from('puzzle_attempts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      const mappedAttempts: PuzzleAttemptRecord[] = (data || []).map((row: any) => ({
        id: row.id,
        puzzleId: row.puzzle_id,
        category: row.puzzle_category,
        difficulty: row.difficulty,
        isCorrect: row.is_correct,
        solvingTimeSeconds: row.solving_time_seconds,
        movesCount: row.moves_count || 0,
        hintsUsed: row.hints_used || 0,
        completedAt: row.created_at,
        mistakeDetails: row.mistake_details?.note,
      }));

      setAnalytics(calculateAnalyticsFromAttempts(mappedAttempts));
    } catch (err) {
      console.warn('Error fetching Supabase attempts, falling back:', err);
      const attempts = getLocalGuestAttempts();
      setAnalytics(calculateAnalyticsFromAttempts(attempts));
    }
  };

  useEffect(() => {
    refreshStats();
  }, [user]);

  const recordAttempt = async (attemptData: Omit<PuzzleAttemptRecord, 'id' | 'completedAt'>) => {
    const fullAttempt: PuzzleAttemptRecord = {
      ...attemptData,
      id: 'att-' + Date.now(),
      completedAt: new Date().toISOString(),
    };

    saveLocalCompletedQuestionId(attemptData.puzzleId);

    if (!user || user.isGuest || !isSupabaseConfigured || !supabase) {
      saveLocalGuestAttempt(fullAttempt);
      await refreshStats();
      return;
    }

    try {
      await supabase.from('puzzle_attempts').insert({
        user_id: user.id,
        puzzle_id: fullAttempt.puzzleId,
        puzzle_category: fullAttempt.category,
        difficulty: fullAttempt.difficulty,
        is_correct: fullAttempt.isCorrect,
        solving_time_seconds: fullAttempt.solvingTimeSeconds,
        moves_count: fullAttempt.movesCount,
        hints_used: fullAttempt.hintsUsed,
        mistake_details: fullAttempt.mistakeDetails ? { note: fullAttempt.mistakeDetails } : null,
      });
      await refreshStats();
    } catch (err) {
      console.error('Failed to save to Supabase, saving locally:', err);
      saveLocalGuestAttempt(fullAttempt);
      await refreshStats();
    }
  };

  const recordQuizCompletion = async (quizData: Omit<QuizHistoryRecord, 'id' | 'completedAt'>) => {
    const fullRecord: QuizHistoryRecord = {
      ...quizData,
      id: 'quiz-' + Date.now(),
      completedAt: new Date().toISOString(),
    };

    saveLocalQuizHistory(fullRecord);
    await refreshStats();
  };

  const recordTwinSimulation = async (
    sim: Omit<TwinSimulationRecord, 'id' | 'savedAt'>
  ) => {
    const fullRecord: TwinSimulationRecord = {
      ...sim,
      id: 'twin-' + Date.now(),
      savedAt: new Date().toISOString(),
    };
    saveLocalTwinSimulation(fullRecord);
    setTwinSimulations(getLocalTwinSimulations());

    if (user && !user.isGuest && isSupabaseConfigured && supabase) {
      try {
        await supabase.from('twin_simulations').insert({
          user_id: user.id,
          environment_id: fullRecord.environmentId,
          environment_name: fullRecord.environmentName,
          event_id: fullRecord.eventId,
          solutions_applied: fullRecord.solutionsApplied,
          severity: fullRecord.severity,
          summary_note: fullRecord.summaryNote,
        });
      } catch (err) {
        console.warn('Supabase twin_simulations save fallback to localStorage:', err);
      }
    }
  };

  const updateGoals = async (newGoals: Partial<UserLearningGoal>) => {
    const updated = { ...goals, ...newGoals };
    setGoals(updated);
    saveLocalGuestGoals(updated);
  };

  const markDailyItemCompleted = async (type: 'logical' | 'technical' | 'math') => {
    setDailyStatus((prev) => {
      const updated = {
        ...prev,
        logicalPuzzleCompleted: type === 'logical' ? true : prev.logicalPuzzleCompleted,
        technicalConceptCompleted: type === 'technical' ? true : prev.technicalConceptCompleted,
        mathChallengeCompleted: type === 'math' ? true : prev.mathChallengeCompleted,
      };
      localStorage.setItem('conceptai_daily_' + prev.date, JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <ProgressContext.Provider
      value={{
        analytics,
        goals,
        dailyStatus,
        twinSimulations,
        recordAttempt,
        recordQuizCompletion,
        recordTwinSimulation,
        updateGoals,
        markDailyItemCompleted,
        refreshStats,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};
