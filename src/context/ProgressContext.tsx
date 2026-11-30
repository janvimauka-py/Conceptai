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
  getUserUnlockedAchievements,
  pullUserSnapshotFromVault,
  pushUserSnapshotToVault,
  saveUserAIChatEntry,
  saveUserAttempt,
  saveUserCompletedQuestionId,
  saveUserDailyStatus,
  saveUserGoals,
  saveUserQuizHistory,
  saveUserTwinSimulation,
  saveUserUnlockedAchievements,
  setUserAIChatHistoryCache,
  setUserAttemptsCache,
  setUserCompletedQuestionIdsCache,
  setUserQuizHistoryCache,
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

  const syncUnlockedAchievements = (
    uid: string,
    summary: AnalyticsSummary,
    simCount: number
  ) => {
    const existing = getUserUnlockedAchievements(uid);
    const unlockedSet = new Set<string>(existing);

    if (summary.totalAttempted >= 1) unlockedSet.add('first_spark');
    if (summary.currentStreak >= 3) unlockedSet.add('streak_starter');
    if (summary.quizHistory.length >= 1) unlockedSet.add('quiz_champion');
    if (summary.totalAttempted >= 5 && summary.accuracyPercentage >= 80) {
      unlockedSet.add('sharp_accuracy');
    }
    if (summary.totalAttempted >= 10) unlockedSet.add('arena_conqueror');
    if (summary.totalCorrect >= 20) unlockedSet.add('master_thinker');
    if (simCount >= 1) unlockedSet.add('twin_explorer');
    if (summary.totalAttempted >= 1 && simCount >= 1 && summary.quizHistory.length >= 1) {
      unlockedSet.add('consistency_star');
    }

    const updated = Array.from(unlockedSet);
    if (updated.length !== existing.length) {
      saveUserUnlockedAchievements(uid, updated);
      if (user && !user.isGuest && isSupabaseConfigured && supabase) {
        const newlyAdded = updated.filter((id) => !existing.includes(id));
        if (newlyAdded.length > 0) {
          void (async () => {
            try {
              await supabase!.from('user_achievements').upsert(
                newlyAdded.map((achievementId) => ({
                  user_id: uid,
                  achievement_id: achievementId,
                  unlocked_at: new Date().toISOString(),
                })),
                { onConflict: 'user_id,achievement_id' }
              );
            } catch {
              // Local persistence already stores achievements safely
            }
          })();
        }
      }
    }
  };

  const refreshStats = async (pullRemote = false) => {
    const uid = user?.id || 'guest-student-01';

    if (!user || user.isGuest || !isSupabaseConfigured || !supabase) {
      if (pullRemote && user && !user.isGuest && !isSupabaseConfigured) {
        await pullUserSnapshotFromVault(uid);
      }
      setGoals(getUserGoals(uid));
      setDailyStatus(getUserDailyStatus(uid, todayDateStr));
      const localSims = getUserTwinSimulations(uid);
      setTwinSimulations(localSims);
      setAiChatHistory(getUserAIChatHistory(uid));
      const localAttempts = getUserAttempts(uid);
      const summary = calculateAnalyticsFromAttempts(localAttempts, uid);
      setAnalytics(summary);
      syncUnlockedAchievements(uid, summary, localSims.length);
      return;
    }

    setGoals(getUserGoals(uid));
    setDailyStatus(getUserDailyStatus(uid, todayDateStr));
    setTwinSimulations(getUserTwinSimulations(uid));
    setAiChatHistory(getUserAIChatHistory(uid));

    try {
      const [attRes, simRes, goalRes, dailyRes, chatRes, quizRes, achRes] = await Promise.all([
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
        supabase
          .from('quiz_history')
          .select('*')
          .eq('user_id', uid)
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('user_achievements')
          .select('achievement_id')
          .eq('user_id', uid),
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
      setUserCompletedQuestionIdsCache(
        uid,
        Array.from(new Set(mappedAttempts.map((a) => a.puzzleId).filter(Boolean)))
      );

      if (!quizRes.error && quizRes.data) {
        const mappedQuizzes: QuizHistoryRecord[] = quizRes.data.map((row: any) => ({
          id: row.id,
          topic: row.topic,
          category: row.category || 'general',
          score: row.score ?? 0,
          totalQuestions: row.total_questions ?? 1,
          percentage: row.percentage ?? 0,
          difficulty: row.difficulty || 'medium',
          completedAt: row.created_at || new Date().toISOString(),
        }));
        setUserQuizHistoryCache(uid, mappedQuizzes);
      }

      if (!achRes.error && achRes.data) {
        const cloudAchIds = achRes.data
          .map((row: any) => row.achievement_id)
          .filter(Boolean);
        saveUserUnlockedAchievements(uid, cloudAchIds);
      }

      let syncedSimsCount = getUserTwinSimulations(uid).length;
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
        syncedSimsCount = mappedSims.length;
      }

      const summary = calculateAnalyticsFromAttempts(mappedAttempts, uid);
      setAnalytics(summary);
      syncUnlockedAchievements(uid, summary, syncedSimsCount);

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
    void refreshStats(true);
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

    const currentDaily = getUserDailyStatus(uid, todayDateStr);
    if (!currentDaily.logicalPuzzleCompleted) {
      const updatedDaily: DailyChallengeStatus = {
        ...currentDaily,
        logicalPuzzleCompleted: true,
      };
      setDailyStatus(updatedDaily);
      saveUserDailyStatus(uid, updatedDaily);
      if (user && !user.isGuest && isSupabaseConfigured && supabase) {
        try {
          await supabase.from('daily_challenges').upsert(
            {
              user_id: uid,
              challenge_date: updatedDaily.date,
              logical_puzzle_completed: updatedDaily.logicalPuzzleCompleted,
              technical_concept_completed: updatedDaily.technicalConceptCompleted,
              math_challenge_completed: updatedDaily.mathChallengeCompleted,
              completed_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,challenge_date' }
          );
        } catch {
          // Local cache updated
        }
      }
    }

    const updatedAttempts = getUserAttempts(uid);
    const updatedSummary = calculateAnalyticsFromAttempts(updatedAttempts, uid);
    setAnalytics(updatedSummary);
    syncUnlockedAchievements(uid, updatedSummary, getUserTwinSimulations(uid).length);

    if (!user || user.isGuest || !isSupabaseConfigured || !supabase) {
      if (user && !user.isGuest && !isSupabaseConfigured) {
        void pushUserSnapshotToVault(uid);
      }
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
    await refreshStats(false);
  };

  const recordQuizCompletion = async (quizData: Omit<QuizHistoryRecord, 'id' | 'completedAt'>) => {
    const uid = user?.id || 'guest-student-01';
    const fullRecord: QuizHistoryRecord = {
      ...quizData,
      id: 'quiz-' + Date.now(),
      completedAt: new Date().toISOString(),
    };
    saveUserQuizHistory(uid, fullRecord);

    const updatedSummary = calculateAnalyticsFromAttempts(getUserAttempts(uid), uid);
    setAnalytics(updatedSummary);
    syncUnlockedAchievements(uid, updatedSummary, getUserTwinSimulations(uid).length);

    if (user && !user.isGuest && isSupabaseConfigured && supabase) {
      try {
        const quizAny = fullRecord as any;
        await supabase.from('quiz_history').insert({
          user_id: uid,
          topic: quizAny.topic || 'Concept Quiz',
          category: quizAny.category || 'general',
          score: quizAny.score ?? 0,
          total_questions: quizAny.totalQuestions ?? 1,
          percentage: quizAny.percentage ?? 0,
          difficulty: quizAny.difficulty || 'medium',
        });
      } catch (err) {
        console.warn('Supabase quiz_history insert cached locally:', err);
      }
    } else if (user && !user.isGuest && !isSupabaseConfigured) {
      void pushUserSnapshotToVault(uid);
    }

    await refreshStats(false);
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
    const updatedSims = getUserTwinSimulations(uid);
    setTwinSimulations(updatedSims);
    syncUnlockedAchievements(uid, analytics, updatedSims.length);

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
    } else if (user && !user.isGuest && !isSupabaseConfigured) {
      void pushUserSnapshotToVault(uid);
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
    } else if (user && !user.isGuest && !isSupabaseConfigured) {
      void pushUserSnapshotToVault(uid);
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
    } else if (user && !user.isGuest && !isSupabaseConfigured) {
      void pushUserSnapshotToVault(uid);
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
    } else if (user && !user.isGuest && !isSupabaseConfigured) {
      void pushUserSnapshotToVault(uid);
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
