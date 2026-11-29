import { z } from 'zod';

export type PuzzleCategory = 
  | 'number_patterns'
  | 'logical_puzzles'
  | 'verbal_reasoning'
  | 'spatial_reasoning'
  | 'mathematical_logic'
  | 'algorithmic_thinking';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export const AIPuzzleQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  category: z.enum([
    'number_patterns',
    'logical_puzzles',
    'verbal_reasoning',
    'spatial_reasoning',
    'mathematical_logic',
    'algorithmic_thinking'
  ]),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  questionType: z.enum(['multiple_choice', 'interactive_action', 'value_input', 'sequence_order']),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string(),
  explanation: z.string(),
  hints: z.array(z.string()).min(1),
  expectedReasoning: z.string(),
  interactiveData: z.record(z.string(), z.any()).optional(),
});

export type AIPuzzleQuestion = z.infer<typeof AIPuzzleQuestionSchema>;

export interface PuzzleAttemptRecord {
  id: string;
  puzzleId: string;
  category: PuzzleCategory;
  difficulty: DifficultyLevel;
  isCorrect: boolean;
  solvingTimeSeconds: number;
  movesCount: number;
  hintsUsed: number;
  completedAt: string;
  mistakeDetails?: string;
}
