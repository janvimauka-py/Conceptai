import { PuzzleCategory, DifficultyLevel } from './puzzles';

export interface UserPreferences {
  notificationsEnabled: boolean;
  soundEffects: boolean;
  autoSaveEnabled: boolean;
  reducedMotion: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  phone?: string;
  preferredStyle: 'cartoon' | 'minimal' | 'chalkboard' | 'realistic';
  preferredLevel: 'simple' | 'detailed';
  preferences?: UserPreferences;
  isGuest?: boolean;
}

export interface AIChatHistoryEntry {
  id: string;
  contextEnv: string;
  question: string;
  answerSummary: string;
  conceptTitle?: string;
  difficultyLevel?: string;
  createdAt: string;
}

export interface UserLearningGoal {
  logicalQuestionsTarget: number;
  technicalConceptsTarget: number;
  interactiveLessonsTarget: number;
  reviewMistakesTarget: number;
}

export interface DailyChallengeStatus {
  date: string; // YYYY-MM-DD
  logicalPuzzleCompleted: boolean;
  technicalConceptCompleted: boolean;
  mathChallengeCompleted: boolean;
  logicalScore?: number;
  technicalScore?: number;
}

export interface QuizHistoryRecord {
  id: string;
  category: PuzzleCategory;
  difficulty: DifficultyLevel;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
}

export interface TwinSimulationRecord {
  id: string;
  environmentId: string;
  environmentName: string;
  eventId: string;
  solutionsApplied: string[];
  severity: string;
  summaryNote: string;
  savedAt: string;
}

export interface AnalyticsSummary {
  totalAttempted: number;
  totalCorrect: number;
  accuracyPercentage: number;
  averageSolvingTimeSeconds: number;
  currentStreak: number;
  longestStreak: number;
  categoryStats: Record<PuzzleCategory, { attempted: number; correct: number }>;
  difficultyStats: Record<DifficultyLevel, { attempted: number; correct: number }>;
  weakTopics: string[];
  strongTopics: string[];
  completedQuestionIds: string[];
  quizHistory: QuizHistoryRecord[];
  mistakeHistory: Array<{
    id: string;
    question: string;
    category: string;
    userAnswer: string;
    correctAnswer: string;
    explanation: string;
    date: string;
  }>;
  recentActivity: Array<{
    date: string;
    count: number;
  }>;
}
