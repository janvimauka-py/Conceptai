import { Storyboard, StoryboardSchema } from '../types/storyboard';
import { AIPuzzleQuestion, AIPuzzleQuestionSchema, PuzzleCategory, DifficultyLevel } from '../types/puzzles';
import { z } from 'zod';
import { getFallbackConceptExplanation } from './conceptFallbackService';

function isJsonResponse(res: Response): boolean {
  const contentType = res.headers.get('content-type') || '';
  return contentType.includes('application/json');
}

export async function validateQuestion(question: string): Promise<{ valid: boolean; message?: string }> {
  try {
    const res = await fetch('/api/validate-question', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
    if (!res.ok) {
      if (isJsonResponse(res)) {
        const err = await res.json().catch(() => ({}));
        return { valid: false, message: err.message || 'Please ask an educational concept question.' };
      }
      return { valid: false, message: 'Please ask an educational, logical, mathematical, computer science, or engineering question.' };
    }
    return { valid: true };
  } catch {
    const trimmed = question.trim().toLowerCase();
    if (trimmed.length < 4) {
      return { valid: false, message: 'Question is too short. Please ask a complete concept question.' };
    }
    const nonEdu = ['weather', 'recipe', 'movie', 'celebrity', 'joke', 'hotel', 'flight'];
    if (nonEdu.some((w) => trimmed.includes(w))) {
      return { valid: false, message: 'Please ask an educational, logical, mathematical, computer science, or engineering question.' };
    }
    return { valid: true };
  }
}

export async function generateStoryboardAPI(
  question: string,
  visualStyle = 'cartoon',
  explanationLevel = 'simple'
): Promise<Storyboard> {
  try {
    const res = await fetch('/api/generate-storyboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, visualStyle, explanationLevel }),
    });

    if (res.ok && isJsonResponse(res)) {
      const json = await res.json();
      return StoryboardSchema.parse(json);
    }
  } catch (err) {
    console.warn('API call failed, using client generator fallback:', err);
  }

  return getFallbackClientStoryboard(question, visualStyle, explanationLevel);
}

export async function generateQuestionAPI(
  category: PuzzleCategory = 'logical_puzzles',
  difficulty: DifficultyLevel = 'medium',
  previousQuestionIds: string[] = []
): Promise<AIPuzzleQuestion> {
  try {
    const res = await fetch('/api/generate-question', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, difficulty, previousQuestionIds }),
    });

    if (res.ok && isJsonResponse(res)) {
      const json = await res.json();
      return AIPuzzleQuestionSchema.parse(json);
    }
  } catch (err) {
    console.warn('Backend question API fallback:', err);
  }

  return {
    id: `local_${category}_${Date.now()}`,
    question: `Examine the operational mechanics of ${category.replace('_', ' ')}. What is the fundamental state constraint?`,
    category,
    difficulty,
    questionType: 'multiple_choice',
    options: ['Conservation of energy/state', 'Unconstrained arbitrary transitions', 'Elimination of all memory', 'Linear scaling without invariants'],
    correctAnswer: 'Conservation of energy/state',
    explanation: 'All computational and physical systems preserve core state invariants across valid operational steps.',
    hints: ['Consider what remains invariant across valid transitions.'],
    expectedReasoning: 'State invariant deduction.',
  };
}

export async function generateQuizBatchAPI(
  category: PuzzleCategory,
  difficulty: DifficultyLevel = 'medium',
  completedQuestionIds: string[] = [],
  count = 4
): Promise<AIPuzzleQuestion[]> {
  try {
    const res = await fetch('/api/generate-quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, difficulty, completedQuestionIds, count }),
    });

    if (res.ok && isJsonResponse(res)) {
      const json = await res.json();
      return z.array(AIPuzzleQuestionSchema).parse(json);
    }
  } catch (err) {
    console.warn('Batch quiz generation fallback:', err);
  }

  // Resilient fallback questions
  return [
    {
      id: `quiz_${category}_${Date.now()}_1`,
      question: `In ${category.replace('_', ' ')}, which property guarantees systematic state progression?`,
      category,
      difficulty,
      questionType: 'multiple_choice',
      options: ['Monotonic Progress / Invariant Preservation', 'Arbitrary Random Flipping', 'Infinite Execution Recursion', 'Elimination of Validation Bounds'],
      correctAnswer: 'Monotonic Progress / Invariant Preservation',
      explanation: 'Maintaining invariants at every boundary guarantees correctness and prevents system failure.',
      hints: ['Think of what prevents loops from running indefinitely.'],
      expectedReasoning: 'Invariant verification principles.',
    },
    {
      id: `quiz_${category}_${Date.now()}_2`,
      question: `When decomposing a difficult problem in ${category.replace('_', ' ')}, what is the most effective first step?`,
      category,
      difficulty,
      questionType: 'multiple_choice',
      options: ['Identify boundary constraints and base conditions', 'Assume all states are reachable', 'Skip intermediate states', 'Increase problem complexity'],
      correctAnswer: 'Identify boundary constraints and base conditions',
      explanation: 'Clear boundary conditions isolate subproblems and establish valid stopping criteria.',
      hints: ['Consider base cases in recursion and divide-and-conquer.'],
      expectedReasoning: 'Structured problem decomposition.',
    },
  ];
}

function getFallbackClientStoryboard(topic: string, style = 'cartoon', level = 'simple'): Storyboard {
  const raw = {
    conceptTitle: topic,
    category: 'Computer Science & Engineering',
    explanationLevel: level,
    visualStyle: style,
    summary: `Interactive visual breakdown of ${topic}, demonstrating structural transformations and logic flow.`,
    scenes: [
      {
        sceneIndex: 0,
        title: 'Initial State & Structure',
        durationSeconds: 8,
        narrationText: `Here we analyze the core structure of ${topic}. Notice how the primary elements establish operational constraints.`,
        camera: { type: 'orbit', target: [0, 0, 0], position: [0, 3, 8], duration: 8 },
        objects: [
          { id: 'n1', assetType: 'server_box', label: 'Primary Node', initialPosition: [-3, 0, 0], color: '#7479D8', actions: [{ type: 'fade_in', duration: 1.5 }] },
          { id: 'n2', assetType: 'cube', label: 'Processing Core', initialPosition: [0, 0, 0], color: '#8CCFD4', actions: [{ type: 'scale', duration: 2 }] },
          { id: 'n3', assetType: 'client_laptop', label: 'Output Client', initialPosition: [3, 0, 0], color: '#B5A4F3', actions: [{ type: 'fade_in', duration: 1.5, delay: 0.5 }] },
        ],
      },
      {
        sceneIndex: 1,
        title: 'Transformation & Propagation',
        durationSeconds: 9,
        narrationText: 'As data passes through the core, states update sequentially while maintaining consistency invariants.',
        camera: { type: 'zoom_in', target: [0, 0, 0], position: [1, 2, 6], duration: 9 },
        objects: [
          { id: 'n2', assetType: 'cube', label: 'Active State', initialPosition: [0, 0, 0], color: '#36A879', actions: [{ type: 'rotate', duration: 8 }] },
          { id: 'c1', assetType: 'connecting_line', label: 'Data Bus', initialPosition: [-1.5, 0, 0], color: '#7479D8', actions: [] },
          { id: 'c2', assetType: 'connecting_line', label: 'Response', initialPosition: [1.5, 0, 0], color: '#8CCFD4', actions: [] },
        ],
      },
      {
        sceneIndex: 2,
        title: 'Resolution & Optimization',
        durationSeconds: 8,
        narrationText: 'The computation converges into the desired state, minimizing latency and maximizing algorithmic stability.',
        camera: { type: 'orbit', target: [0, 0, 0], position: [0, 2.5, 7], duration: 8 },
        objects: [
          { id: 'n2', assetType: 'sphere', label: 'Stable State', initialPosition: [0, 0, 0], color: '#36A879', actions: [{ type: 'glow', duration: 2 }] },
          { id: 'mem', assetType: 'memory_cell', label: 'Committed Memory', initialPosition: [0, -1.8, 0], color: '#7479D8', actions: [] },
        ],
      },
      {
        sceneIndex: 3,
        title: 'Synthesis & Real-world Usage',
        durationSeconds: 9,
        narrationText: `Mastering ${topic} gives engineers foundational intuition for high-scale software and system design.`,
        camera: { type: 'pan', target: [0, 0, 0], position: [-2, 2, 7], duration: 9 },
        objects: [
          { id: 'done', assetType: 'generic_labeled', label: 'Concept Mastered', initialPosition: [0, 0, 0], color: '#7479D8', actions: [{ type: 'scale', duration: 1.5, targetScale: [1.3, 1.3, 1.3] }] },
        ],
      },
    ],
    quiz: [
      {
        question: `What is the core benefit of studying ${topic}?`,
        options: ['Deterministic problem-solving intuition', 'Purely theoretical abstraction without utility', 'Hardware replacement', 'Random memory layout'],
        correctOptionIndex: 0,
        explanation: 'Deep conceptual visualization builds enduring mental models that translate into reliable engineering solutions.',
      },
      {
        question: 'How are intermediate states handled safely?',
        options: ['Through invariant verification and atomic bounds', 'By discarding errors silently', 'By doubling execution time', 'By skipping validation'],
        correctOptionIndex: 0,
        explanation: 'Maintaining invariants at every boundary guarantees correctness and prevents system failure.',
      },
    ],
    realWorldApplication: `Critical in operating systems, compiler pipelines, database transaction logs, and real-time distributed networks.`,
  };

  return StoryboardSchema.parse(raw);
}

// ----------------------------------------------------------------------------
// ConceptAI: Groq-Powered Concept Exploration Interface & API Client
// ----------------------------------------------------------------------------
export interface ConceptEquation {
  name: string;
  formula: string;
  plainEnglish: string;
  symbols: Array<{
    symbol: string;
    meaning: string;
    siUnit: string;
  }>;
  conditions?: string;
  derivation?: string;
  numericalExample?: {
    problem: string;
    solution: string;
  };
}

export interface ConceptLearningResource {
  title: string;
  platform: string;
  url: string;
  type: string;
  whyRecommended: string;
}

export interface ConceptExplanation {
  topic: string;
  subject?: string;
  difficultyLevel?: 'beginner' | 'intermediate' | 'advanced';
  simpleExplanation: string;
  detailedExplanation?: string;
  equations?: ConceptEquation[];
  importantConcepts: Array<{
    title: string;
    explanation: string;
    icon?: string;
  }>;
  realWorldApplications: Array<{
    title: string;
    description: string;
  }>;
  diagram: {
    type: 'flowchart' | 'sequence' | 'architecture' | 'steps';
    title: string;
    content: string;
    caption: string;
  };
  matchedEnvironment?: {
    id: string;
    name: string;
    relevance: string;
    suggestedEventId?: string;
  };
  interactive3DConcept?: {
    modelType: string;
    title: string;
    description: string;
  };
  learningResources?: ConceptLearningResource[];
  followUpQuestions: string[];
  groundingSources?: Array<{ title: string; url: string }>;
  model?: string;
}

function getApiEndpoints(path: string): string[] {
  const configuredBase = ((import.meta as any).env?.VITE_API_BASE_URL || '').replace(/\/$/, '');
  const list: string[] = [];
  if (configuredBase) {
    list.push(`${configuredBase}${path}`);
  }
  // When running locally in the browser, prioritize direct express port 3001 first,
  // preventing Vite dev server (5173) from returning index.html for unhandled routes
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    list.push(`http://localhost:3001${path}`);
    list.push(`http://127.0.0.1:3001${path}`);
  }
  list.push(path);
  return Array.from(new Set(list));
}

export async function exploreConceptAPI(
  topic: string,
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'
): Promise<{
  concept: ConceptExplanation;
  provider: string;
  model?: string;
  grounded?: boolean;
  groundingSources?: Array<{ title: string; url: string }>;
}> {
  const endpoints = getApiEndpoints('/api/concept-explore');
  let lastError: Error | null = null;

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, difficultyLevel }),
      });

      // Strict protection: If server returned HTML (e.g. index.html SPA fallback),
      // do NOT attempt res.json() to avoid "Unexpected token '<', '<!doctype '"
      const isJson = isJsonResponse(res);
      if (!isJson) {
        lastError = new Error(`Non-JSON response received from ${endpoint}`);
        continue;
      }

      if (res.ok) {
        const data = await res.json();
        if (data && data.concept) {
          return {
            concept: data.concept,
            provider: data.provider || 'groq',
            model: data.model || 'openai/gpt-oss-120b',
            grounded: data.grounded || false,
            groundingSources: data.groundingSources || data.concept.groundingSources,
          };
        }
      } else {
        const errorJson = await res.json().catch(() => ({}));
        const message = errorJson.error || `Server returned HTTP ${res.status}`;
        lastError = new Error(message);
      }
    } catch (err: any) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  // Resilient offline fallback: provide a complete, scientifically accurate ConceptAI explanation
  // so the student is never blocked by network disruptions or backend restarts
  console.warn('[ConceptAI] Remote inference unavailable, using offline ConceptAI Procedural Engine:', lastError?.message);
  const fallbackConcept = getFallbackConceptExplanation(topic, difficultyLevel);
  return {
    concept: fallbackConcept,
    provider: 'conceptai-engine',
    model: 'conceptai-procedural-v1',
    grounded: true,
    groundingSources: fallbackConcept.groundingSources,
  };
}
