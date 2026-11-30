import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  AIChatHistoryEntry,
  AnalyticsSummary,
  DailyChallengeStatus,
  UserLearningGoal,
  QuizHistoryRecord,
  TwinSimulationRecord,
} from '../types/progress';
import { PuzzleAttemptRecord, PuzzleCategory, DifficultyLevel } from '../types/puzzles';
import { useAuth } from './AuthContext';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import {
  getUserAIChatHistory,
  getUserAttempts,
  getUserCompletedQuestionIds,
  getUserDailyStatus,
  getUserGoals,
  getUserQuizHistory,
  getUserTwinSimulations,
  saveUserAIChatEntry,
  saveUserAttempt,
  saveUserCompletedQuestionId,
  saveUserDailyStatus,
  saveUserGoals,
  saveUserQuizHistory,
  saveUserTwinSimulation,
  setUserAIChatHistoryCache,
  setUserAttemptsCache,
  setUserTwinSimulationsCache,
} from '../services/userPersistenceService';

interface ProgressContextType {
  analytics: AnalyticsSummary;
  goals: UserLearningGoal;
  dailyStatus: DailyChallengeStatus;
  twinSimulations: TwinSimulationRecord[];
  aiChatHistory: AIChatHistoryEntry[];
  recordAttempt: (attempt: Omit<PuzzleAttemptRecord, 'id' | 'completedAt'>) => Promise<void>;
  recordQuizCompletion: (quiz: Omit<QuizHistoryRecord, 'id' | 'completedAt'>) => Promise<void>;
  recordTwinSimulation: (
    sim: Omit<TwinSimulationRecord, 'id' | 'savedAt'>
  ) => Promise<void>;
  recordAIChatEntry: (
    entry: Omit<AIChatHistoryEntry, 'id' | 'createdAt'>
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
  currentStreak: 0,
  longestStreak: 0,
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
  const activeUserId = user?.id || 'guest-student-01';
  const todayDateStr = new Date().toISOString().split('T')[0];

  const [analytics, setAnalytics] = useState<AnalyticsSummary>(defaultAnalytics);
  const [goals, setGoals] = useState<UserLearningGoal>(() => getUserGoals(activeUserId));
  const [twinSimulations, setTwinSimulations] = useState<TwinSimulationRecord[]>(() =>
    getUserTwinSimulations(activeUserId)
  );
  const [aiChatHistory, setAiChatHistory] = useState<AIChatHistoryEntry[]>(() =>
    getUserAIChatHistory(activeUserId)
  );
  const [dailyStatus, setDailyStatus] = useState<DailyChallengeStatus>(() =>
    getUserDailyStatus(activeUserId, todayDateStr)
  );

  const calculateAnalyticsFromAttempts = (
    attempts: PuzzleAttemptRecord[],
    uid: string
  ): AnalyticsSummary => {
    const completedQuestionIds = getUserCompletedQuestionIds(uid);
    const quizHistory = getUserQuizHistory(uid);

    if (!attempts || attempts.length === 0) {
      return {
        ...defaultAnalytics,
        completedQuestionIds,
        quizHistory,
        recentActivity: [],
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
        userAnswer: 'Incorrect submission',
        correctAnswer: 'Verified target solution',
        explanation: a.mistakeDetails || 'Review step-by-step logic and rules',
        date: a.completedAt.split('T')[0],
      }))
      .slice(0, 15);

    const activityMap: Record<string, number> = {};
    attempts.forEach((a) => {
      const d = a.completedAt.split('T')[0];
      activityMap[d] = (activityMap[d] || 0) + 1;
    });

    const recentActivity = Object.entries(activityMap)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const activeDays = Object.keys(activityMap).length;

    return {
      totalAttempted,
      totalCorrect,
      accuracyPercentage,
      averageSolvingTimeSeconds,
      currentStreak: activeDays,
      longestStreak: activeDays,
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
    const uid = user?.id || 'guest-student-01';
    setGoals(getUserGoals(uid));
    setDailyStatus(getUserDailyStatus(uid, todayDateStr));
    setTwinSimulations(getUserTwinSimulations(uid));
    setAiChatHistory(getUserAIChatHistory(uid));

    if (!user || user.isGuest || !isSupabaseConfigured || !supabase) {
      const localAttempts = getUserAttempts(uid);
      setAnalytics(calculateAnalyticsFromAttempts(localAttempts, uid));
      return;
    }

    try {
      const [attRes, simRes, goalRes, dailyRes, chatRes] = await Promise.all([
        supabase
          .from('puzzle_attempts')
          .select('*')
          .eq('user_id', uid)
          .order('created_at', { ascending: false }),
        supabase
          .from('twin_simulations')
          .select('*')
          .eq('user_id', uid)
          .order('created_at', { ascending: false })
          .limit(80),
        supabase
          .from('user_goals')
          .select('*')
          .eq('user_id', uid)
          .order('updated_at', { ascending: false })
          .limit(1),
        supabase
          .from('daily_challenges')
          .select('*')
          .eq('user_id', uid)
          .eq('challenge_date', todayDateStr)
          .limit(1),
        supabase
          .from('ai_chat_history')
          .select('*')
          .eq('user_id', uid)
          .order('created_at', { ascending: false })
          .limit(80),
      ]);

      if (attRes.error) throw attRes.error;
      const mappedAttempts: PuzzleAttemptRecord[] = (attRes.data || []).map((row: any) => ({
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
      setUserAttemptsCache(uid, mappedAttempts);
      setAnalytics(calculateAnalyticsFromAttempts(mappedAttempts, uid));

      if (!simRes.error && simRes.data) {
        const mappedSims: TwinSimulationRecord[] = simRes.data.map((row: any) => ({
          id: row.id,
          environmentId: row.environment_id,
          environmentName: row.environment_name,
          eventId: row.event_id,
          solutionsApplied: row.solutions_applied || [],
          severity: row.severity,
          summaryNote: row.summary_note || '',
          savedAt: row.created_at,
        }));
        setUserTwinSimulationsCache(uid, mappedSims);
        setTwinSimulations(mappedSims);
      }

      if (!goalRes.error && goalRes.data && goalRes.data[0]) {
        const g = goalRes.data[0];
        const hydratedGoal: UserLearningGoal = {
          logicalQuestionsTarget: g.logical_target ?? 5,
          technicalConceptsTarget: g.technical_target ?? 3,
          interactiveLessonsTarget: g.lessons_target ?? 1,
          reviewMistakesTarget: g.review_mistakes_target ?? 1,
        };
        saveUserGoals(uid, hydratedGoal);
        setGoals(hydratedGoal);
      }

      if (!dailyRes.error && dailyRes.data && dailyRes.data[0]) {
        const d = dailyRes.data[0];
        const hydratedDaily: DailyChallengeStatus = {
          date: d.challenge_date,
          logicalPuzzleCompleted: Boolean(d.logical_puzzle_completed),
          technicalConceptCompleted: Boolean(d.technical_concept_completed),
          mathChallengeCompleted: Boolean(d.math_challenge_completed),
        };
        saveUserDailyStatus(uid, hydratedDaily);
        setDailyStatus(hydratedDaily);
      }

      if (!chatRes.error && chatRes.data) {
        const mappedChats: AIChatHistoryEntry[] = chatRes.data.map((row: any) => ({
          id: row.id,
          contextEnv: row.context_env || 'general',
          question: row.question,
          answerSummary: row.answer_summary,
          conceptTitle: row.concept_title,
          difficultyLevel: row.difficulty_level,
          createdAt: row.created_at,
        }));
        setUserAIChatHistoryCache(uid, mappedChats);
        setAiChatHistory(mappedChats);
      }
    } catch (err) {
      console.warn('Error fetching Supabase user progress, loading local cache:', err);
      const localAttempts = getUserAttempts(uid);
      setAnalytics(calculateAnalyticsFromAttempts(localAttempts, uid));
    }
  };

  useEffect(() => {
    refreshStats();
  }, [user?.id, user?.isGuest]);

  const recordAttempt = async (attemptData: Omit<PuzzleAttemptRecord, 'id' | 'completedAt'>) => {
    const uid = user?.id || 'guest-student-01';
    const fullAttempt: PuzzleAttemptRecord = {
      ...attemptData,
      id: 'att-' + Date.now(),
      completedAt: new Date().toISOString(),
    };

    saveUserCompletedQuestionId(uid, attemptData.puzzleId);
    saveUserAttempt(uid, fullAttempt);

    if (!user || user.isGuest || !isSupabaseConfigured || !supabase) {
      await refreshStats();
      return;
    }

    try {
      await supabase.from('puzzle_attempts').insert({
        user_id: uid,
        puzzle_id: fullAttempt.puzzleId,
        puzzle_category: fullAttempt.category,
        difficulty: fullAttempt.difficulty,
        is_correct: fullAttempt.isCorrect,
        solving_time_seconds: fullAttempt.solvingTimeSeconds,
        moves_count: fullAttempt.movesCount,
        hints_used: fullAttempt.hintsUsed,
        mistake_details: fullAttempt.mistakeDetails ? { note: fullAttempt.mistakeDetails } : null,
      });
    } catch (err) {
      console.warn('Supabase puzzle_attempts insert cached locally:', err);
    }
    await refreshStats();
  };

  const recordQuizCompletion = async (quizData: Omit<QuizHistoryRecord, 'id' | 'completedAt'>) => {
    const uid = user?.id || 'guest-student-01';
    const fullRecord: QuizHistoryRecord = {
      ...quizData,
      id: 'quiz-' + Date.now(),
      completedAt: new Date().toISOString(),
    };
    saveUserQuizHistory(uid, fullRecord);
    await refreshStats();
  };

  const recordTwinSimulation = async (
    sim: Omit<TwinSimulationRecord, 'id' | 'savedAt'>
  ) => {
    const uid = user?.id || 'guest-student-01';
    const fullRecord: TwinSimulationRecord = {
      ...sim,
      id: 'twin-' + Date.now(),
      savedAt: new Date().toISOString(),
    };
    saveUserTwinSimulation(uid, fullRecord);
    setTwinSimulations(getUserTwinSimulations(uid));

    if (user && !user.isGuest && isSupabaseConfigured && supabase) {
      try {
        await supabase.from('twin_simulations').insert({
          user_id: uid,
          environment_id: fullRecord.environmentId,
          environment_name: fullRecord.environmentName,
          event_id: fullRecord.eventId,
          solutions_applied: fullRecord.solutionsApplied,
          severity: fullRecord.severity,
          summary_note: fullRecord.summaryNote,
        });
      } catch (err) {
        console.warn('Supabase twin_simulations insert cached locally:', err);
      }
    }
  };

  const recordAIChatEntry = async (
    entry: Omit<AIChatHistoryEntry, 'id' | 'createdAt'>
  ) => {
    const uid = user?.id || 'guest-student-01';
    const fullEntry: AIChatHistoryEntry = {
      ...entry,
      id: 'chat-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    saveUserAIChatEntry(uid, fullEntry);
    setAiChatHistory(getUserAIChatHistory(uid));

    if (user && !user.isGuest && isSupabaseConfigured && supabase) {
      try {
        await supabase.from('ai_chat_history').insert({
          user_id: uid,
          context_env: fullEntry.contextEnv,
          question: fullEntry.question,
          answer_summary: fullEntry.answerSummary,
          concept_title: fullEntry.conceptTitle || '',
          difficulty_level: fullEntry.difficultyLevel || 'intermediate',
        });
      } catch (err) {
        console.warn('Supabase ai_chat_history insert cached locally:', err);
      }
    }
  };

  const updateGoals = async (newGoals: Partial<UserLearningGoal>) => {
    const uid = user?.id || 'guest-student-01';
    const updated = { ...goals, ...newGoals };
    setGoals(updated);
    saveUserGoals(uid, updated);

    if (user && !user.isGuest && isSupabaseConfigured && supabase) {
      try {
        await supabase.from('user_goals').upsert(
          {
            user_id: uid,
            logical_target: updated.logicalQuestionsTarget,
            technical_target: updated.technicalConceptsTarget,
            lessons_target: updated.interactiveLessonsTarget,
            review_mistakes_target: updated.reviewMistakesTarget,
            active_date: todayDateStr,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,active_date' }
        );
      } catch (err) {
        console.warn('Supabase user_goals upsert cached locally:', err);
      }
    }
  };

  const markDailyItemCompleted = async (type: 'logical' | 'technical' | 'math') => {
    const uid = user?.id || 'guest-student-01';
    const updated: DailyChallengeStatus = {
      ...dailyStatus,
      logicalPuzzleCompleted: type === 'logical' ? true : dailyStatus.logicalPuzzleCompleted,
      technicalConceptCompleted: type === 'technical' ? true : dailyStatus.technicalConceptCompleted,
      mathChallengeCompleted: type === 'math' ? true : dailyStatus.mathChallengeCompleted,
    };
    setDailyStatus(updated);
    saveUserDailyStatus(uid, updated);

    if (user && !user.isGuest && isSupabaseConfigured && supabase) {
      try {
        await supabase.from('daily_challenges').upsert(
          {
            user_id: uid,
            challenge_date: updated.date,
            logical_puzzle_completed: updated.logicalPuzzleCompleted,
            technical_concept_completed: updated.technicalConceptCompleted,
            math_challenge_completed: updated.mathChallengeCompleted,
            completed_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,challenge_date' }
        );
      } catch (err) {
        console.warn('Supabase daily_challenges upsert cached locally:', err);
      }
    }
  };

  return (
    <ProgressContext.Provider
      value={{
        analytics,
        goals,
        dailyStatus,
        twinSimulations,
        aiChatHistory,
        recordAttempt,
        recordQuizCompletion,
        recordTwinSimulation,
        recordAIChatEntry,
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
