import { z } from 'zod';

export const ObjectActionSchema = z.object({
  type: z.enum(['move', 'glow', 'split', 'scale', 'fade_in', 'rotate']),
  duration: z.number().min(0.5).max(12),
  delay: z.number().optional().default(0),
  targetPosition: z.tuple([z.number(), z.number(), z.number()]).optional(),
  targetRotation: z.tuple([z.number(), z.number(), z.number()]).optional(),
  targetScale: z.tuple([z.number(), z.number(), z.number()]).optional(),
  color: z.string().optional(),
});

export type ObjectAction = z.infer<typeof ObjectActionSchema>;

export const AssetTypeSchema = z.enum([
  'number_block',
  'cube',
  'sphere',
  'cylinder',
  'arrow',
  'graph_node',
  'connecting_line',
  'data_container',
  'stack_plate',
  'pointer_arrow',
  'server_box',
  'client_laptop',
  'memory_cell',
  'gate',
  'transformer_coil',
  'generic_labeled',
]);

export type AssetType = z.infer<typeof AssetTypeSchema>;

export const SceneObjectSchema = z.object({
  id: z.string(),
  assetType: AssetTypeSchema.catch('generic_labeled'),
  label: z.string(),
  initialPosition: z.tuple([z.number(), z.number(), z.number()]),
  initialRotation: z.tuple([z.number(), z.number(), z.number()]).optional(),
  initialScale: z.tuple([z.number(), z.number(), z.number()]).optional(),
  color: z.string().optional(),
  interactive: z.boolean().optional().default(false),
  interactionDescription: z.string().optional(),
  actions: z.array(ObjectActionSchema).optional().default([]),
});

export type SceneObject = z.infer<typeof SceneObjectSchema>;

export const CameraMovementSchema = z.object({
  type: z.enum(['orbit', 'zoom_in', 'pan', 'static']),
  target: z.tuple([z.number(), z.number(), z.number()]),
  position: z.tuple([z.number(), z.number(), z.number()]),
  duration: z.number().min(1).max(12),
});

export type CameraMovement = z.infer<typeof CameraMovementSchema>;

export const SceneSchema = z.object({
  sceneIndex: z.number().min(0).max(10),
  title: z.string(),
  durationSeconds: z.number().min(6).max(14),
  narrationText: z.string().min(8),
  camera: CameraMovementSchema,
  objects: z.array(SceneObjectSchema),
  highlightText: z.string().optional(),
});

export type Scene = z.infer<typeof SceneSchema>;

export const QuizQuestionSchema = z.object({
  id: z.string().optional(),
  question: z.string(),
  options: z.array(z.string()).min(2).max(4),
  correctOptionIndex: z.number().min(0).max(3),
  explanation: z.string(),
});

export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

export const StoryboardSchema = z.object({
  conceptTitle: z.string(),
  category: z.string(),
  explanationLevel: z.enum(['simple', 'detailed']).default('simple'),
  visualStyle: z.enum(['cartoon', 'minimal', 'chalkboard', 'realistic']).default('cartoon'),
  summary: z.string(),
  scenes: z.array(SceneSchema).min(3).max(8),
  quiz: z.array(QuizQuestionSchema).min(2).max(5),
  realWorldApplication: z.string(),
});

export type Storyboard = z.infer<typeof StoryboardSchema>;

export type VisualStyle = 'cartoon' | 'minimal' | 'chalkboard' | 'realistic';
export type ExplanationLevel = 'simple' | 'detailed';
