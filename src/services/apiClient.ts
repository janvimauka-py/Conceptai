import { Storyboard, StoryboardSchema } from '../types/storyboard';
import { AIPuzzleQuestion, AIPuzzleQuestionSchema, PuzzleCategory, DifficultyLevel } from '../types/puzzles';
import { z } from 'zod';

export async function validateQuestion(question: string): Promise<{ valid: boolean; message?: string }> {
  try {
    const res = await fetch('/api/validate-question', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { valid: false, message: err.message || 'Please ask an educational concept question.' };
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

    if (res.ok) {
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

    if (res.ok) {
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

    if (res.ok) {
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
// ConceptAI: Gemini-Powered Concept Exploration Interface & API Client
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
}

export async function exploreConceptAPI(
  topic: string,
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'
): Promise<{ concept: ConceptExplanation; provider: string }> {
  try {
    const res = await fetch('/api/gemini-concept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, difficultyLevel }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.concept) {
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend concept exploration request failed, using local engine:', err);
  }

  // Graceful fallback if backend is unreachable
  const cleanTitle = topic.charAt(0).toUpperCase() + topic.slice(1);
  return {
    concept: {
      topic: cleanTitle,
      subject: 'Science & Engineering',
      difficultyLevel,
      simpleExplanation: `${cleanTitle} is a physical and engineering system that transforms energy and states according to conservation principles. It coordinates inputs, components, and automated feedback loops to deliver reliable operation.`,
      detailedExplanation: `In-depth analysis of ${cleanTitle}: This system adheres to thermodynamic, mechanical, or computational laws. By analyzing boundary constraints, input vectors, and internal loss mechanisms, we can predict system equilibrium with high numerical accuracy.`,
      equations: [
        {
          name: 'Conservation Law / State Transfer Function',
          formula: 'dE/dt = P_in - P_out - P_loss',
          plainEnglish: 'Rate of system energy change equals power in minus power out and dissipation losses.',
          symbols: [
            { symbol: 'E', meaning: 'Internal energy / accumulated state', siUnit: 'Joules (J)' },
            { symbol: 'P_in', meaning: 'Input power / influx rate', siUnit: 'Watts (W)' },
            { symbol: 'P_out', meaning: 'Useful output power delivered', siUnit: 'Watts (W)' },
            { symbol: 'P_loss', meaning: 'Thermal / frictional loss power', siUnit: 'Watts (W)' },
          ],
          conditions: 'Valid for all closed or open control volumes in thermodynamic balance.',
          derivation: 'Directly follows from the First Law of Thermodynamics and Reynolds Transport Theorem.',
          numericalExample: {
            problem: 'If P_in = 1000 W and P_out = 850 W with steady state (dE/dt = 0), calculate dissipation.',
            solution: 'P_loss = P_in - P_out = 1000 - 850 = 150 W (85% thermal efficiency).',
          },
        },
      ],
      importantConcepts: [
        {
          title: 'System Invariants & Operating State',
          explanation: 'Core physical parameters that must be maintained to ensure stable and safe operation.',
          icon: 'Gauge',
        },
        {
          title: 'Energy & Work Transformation',
          explanation: 'Converts primary energy into mechanical, electrical, or chemical work with high efficiency.',
          icon: 'Zap',
        },
        {
          title: 'Protective Safety & Isolation',
          explanation: 'Automated interlocks and thermal dissipation mechanisms that prevent cascading failure.',
          icon: 'Shield',
        },
      ],
      realWorldApplications: [
        {
          title: 'Industrial & Urban Infrastructure',
          description: 'Deployed across smart grids, transport corridors, and modern civil facilities.',
        },
        {
          title: 'Digital Twin Telemetry & Control',
          description: 'Monitored with continuous sensor telemetry for real-time failure prediction.',
        },
      ],
      diagram: {
        type: 'flowchart',
        title: `${cleanTitle} Architecture`,
        content: `graph LR\n  In[Input Demand / Sensors] --> Core[Core Operating Subsystem]\n  Core --> Out[Output Delivery]\n  Out -.->|Feedback Loop| Safe[Safety & Rebalancing Subsystem]\n  Safe -.-> In`,
        caption: 'Feedback-regulated operating loop.',
      },
      matchedEnvironment: {
        id: 'smart_city',
        name: 'Smart City Twin',
        relevance: 'Explore metropolitan systems, infrastructure grids, and simulation events.',
        suggestedEventId: 'heavy_rainfall',
      },
      interactive3DConcept: {
        modelType: 'generic_orbit',
        title: '3D System Model',
        description: 'Interactive 3D representation demonstrating balance, components, and real-time state feedback.',
      },
      learningResources: [
        {
          title: 'MIT OpenCourseWare: Fundamentals of Engineering',
          platform: 'MIT OCW',
          url: 'https://ocw.mit.edu',
          type: 'Full Course',
          whyRecommended: 'Rigorous foundational lectures and problem sets directly from MIT faculty.',
        },
        {
          title: '3Blue1Brown: Visual Intuition & Calculus',
          platform: 'YouTube',
          url: 'https://www.youtube.com/c/3blue1brown',
          type: 'Interactive Video',
          whyRecommended: 'Master deep intuitive visual explanations of underlying mathematical transformations.',
        },
      ],
      followUpQuestions: [
        `How is ${cleanTitle} protected against power failures?`,
        `What sensor measurements are most critical for this system?`,
        `How do civil and systems engineers optimize this design?`,
        `What happens when peak capacity is exceeded?`,
      ],
    },
    provider: 'local_fallback',
  };
}
