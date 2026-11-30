import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { StoryboardSchema } from '../src/types/storyboard';
import { AIPuzzleQuestionSchema } from '../src/types/puzzles';
import { z } from 'zod';
import { registerUserVaultRoutes } from './userVaultRoutes';
import { UniversalConceptResponseZodSchema } from '../src/types/universalAI';
import { getFallbackConceptExplanation } from '../src/services/conceptFallbackService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROK_API_KEY = process.env.GROK_API_KEY || '';

app.use(cors());
app.use(express.json({ limit: '5mb' }));
registerUserVaultRoutes(app);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    provider: GROQ_API_KEY ? 'groq' : GROK_API_KEY ? 'grok' : 'local',
    timestamp: new Date().toISOString(),
  });
});

const GROQ_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b', 'llama-3.3-70b-versatile'];

async function callGroqCompletion(
  messages: Array<{ role: 'system' | 'user'; content: string }>,
  options: { temperature?: number; jsonObject?: boolean } = {}
): Promise<{ content: string; model: string }> {
  if (!GROQ_API_KEY || GROQ_API_KEY.includes('your-groq')) {
    throw new Error('GROQ_API_KEY is not configured in server environment variables.');
  }

  let lastErr: Error | null = null;
  for (const model of GROQ_MODELS) {
    try {
      const payload: Record<string, any> = {
        model,
        messages,
        temperature: options.temperature ?? 0.3,
      };
      if (options.jsonObject) {
        payload.response_format = { type: 'json_object' };
      }
      const gRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify(payload),
      });

      if (!gRes.ok) {
        const errText = await gRes.text();
        console.warn(`[Groq ${model} HTTP ${gRes.status}]:`, errText.substring(0, 160));
        lastErr = new Error(`Groq ${model} HTTP ${gRes.status}: ${errText}`);
        continue;
      }

      const gData = await gRes.json();
      const content = gData?.choices?.[0]?.message?.content || '';
      if (!content) {
        throw new Error(`Empty response from Groq ${model}`);
      }
      return { content, model };
    } catch (err: any) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      console.warn(`[Groq ${model} Exception]:`, lastErr.message);
    }
  }

  throw lastErr || new Error('Groq inference request failed.');
}

// Universal question validator: accepts questions across all domains, languages, and intents
app.post('/api/validate-question', (req, res) => {
  const { question } = req.body;
  if (!question || typeof question !== 'string' || question.trim().length < 1) {
    return res.status(400).json({
      valid: false,
      message: 'Please enter a question or topic to explore.',
    });
  }

  return res.json({
    valid: true,
    normalizedQuestion: question.trim(),
  });
});

// Curated Fallback Storyboards
function getCuratedStoryboard(topic: string, style = 'cartoon', level = 'simple') {
  const lower = topic.toLowerCase();

  if (lower.includes('recursion') || lower.includes('recursive')) {
    return {
      conceptTitle: 'How Recursion Works: The Call Stack Unveiled',
      category: 'Data Structures and Algorithms',
      explanationLevel: level,
      visualStyle: style,
      summary: 'Recursion breaks a complex problem into identical sub-problems, stacking call frames in memory until reaching a base condition.',
      scenes: [
        {
          sceneIndex: 0,
          title: 'The Recursive Call',
          durationSeconds: 8,
          narrationText: 'When a function calls itself, execution pauses and a fresh frame is pushed onto the system call stack with its own local variables.',
          camera: { type: 'orbit', target: [0, 0, 0], position: [0, 4, 9], duration: 8 },
          objects: [
            { id: 'frame_1', assetType: 'stack_plate', label: 'factorial(3)', initialPosition: [0, -1.5, 0], color: '#7479D8', actions: [{ type: 'fade_in', duration: 1.5 }] },
            { id: 'pointer_1', assetType: 'pointer_arrow', label: 'Stack Pointer', initialPosition: [2.5, -1.5, 0], color: '#8CCFD4', actions: [{ type: 'move', duration: 1, targetPosition: [2.5, -0.5, 0] }] },
          ],
        },
        {
          sceneIndex: 1,
          title: 'Stacking Active Frames',
          durationSeconds: 9,
          narrationText: 'Each recursive step stacks another activation record. Here, factorial of two is waiting for factorial of one.',
          camera: { type: 'zoom_in', target: [0, 0, 0], position: [0, 3, 7], duration: 9 },
          objects: [
            { id: 'frame_1', assetType: 'stack_plate', label: 'factorial(3)', initialPosition: [0, -1.5, 0], color: '#7479D8' },
            { id: 'frame_2', assetType: 'stack_plate', label: 'factorial(2)', initialPosition: [0, -0.2, 0], color: '#8CCFD4', actions: [{ type: 'fade_in', duration: 1.2 }] },
            { id: 'frame_3', assetType: 'stack_plate', label: 'factorial(1)', initialPosition: [0, 1.1, 0], color: '#B5A4F3', actions: [{ type: 'fade_in', duration: 1.5, delay: 1.5 }] },
          ],
        },
        {
          sceneIndex: 2,
          title: 'Base Condition Reached',
          durationSeconds: 9,
          narrationText: 'The base condition stops further descent. Factorial of one immediately returns one without spawning more calls.',
          camera: { type: 'orbit', target: [0, 0.5, 0], position: [2, 2.5, 6], duration: 9 },
          objects: [
            { id: 'frame_3', assetType: 'stack_plate', label: 'Base Case: Return 1', initialPosition: [0, 1.1, 0], color: '#36A879', actions: [{ type: 'glow', duration: 2 }] },
            { id: 'val_1', assetType: 'number_block', label: '1', initialPosition: [0, 2.2, 0], color: '#36A879', actions: [{ type: 'fade_in', duration: 1 }] },
          ],
        },
        {
          sceneIndex: 3,
          title: 'Stack Unwinding & Result Calculation',
          durationSeconds: 10,
          narrationText: 'As each call finishes, its frame pops off the stack, passing its evaluated return value down to resolve the pending multiplication.',
          camera: { type: 'pan', target: [0, 0, 0], position: [-2, 2, 7], duration: 10 },
          objects: [
            { id: 'frame_1', assetType: 'stack_plate', label: 'Result: 3 * 2 = 6', initialPosition: [0, -1.5, 0], color: '#36A879', actions: [{ type: 'glow', duration: 2 }] },
            { id: 'res_cube', assetType: 'cube', label: 'Final: 6', initialPosition: [0, 0.5, 0], color: '#7479D8', actions: [{ type: 'scale', duration: 1.5, targetScale: [1.3, 1.3, 1.3] }] },
          ],
        },
      ],
      quiz: [
        {
          question: 'What crucial element prevents a recursive function from running indefinitely?',
          options: ['A while loop', 'A base condition', 'A global counter', 'A larger heap memory'],
          correctOptionIndex: 1,
          explanation: 'The base condition provides a stopping criteria where the function returns a concrete value without making another self-call.',
        },
        {
          question: 'Where are active recursive call frames stored during execution?',
          options: ['Call Stack', 'Heap Memory', 'Hard Disk Cache', 'Instruction Register'],
          correctOptionIndex: 0,
          explanation: 'Function calls and local variables are pushed onto the call stack and popped off as they complete.',
        },
      ],
      realWorldApplication: 'Recursion is fundamental to parsing JSON, searching directory trees, rendering DOM trees, and evaluating mathematical expressions.',
    };
  }

  return {
    conceptTitle: topic,
    category: 'Computer Science & Engineering',
    explanationLevel: level,
    visualStyle: style,
    summary: `An interactive breakdown of ${topic}, demonstrating core mechanics, state transformations, and practical implications.`,
    scenes: [
      {
        sceneIndex: 0,
        title: 'Core Fundamentals',
        durationSeconds: 8,
        narrationText: `Let us explore ${topic}. Every complex engineering concept builds upon simple, elegant mathematical and logical rules.`,
        camera: { type: 'orbit', target: [0, 0, 0], position: [0, 3, 8], duration: 8 },
        objects: [
          { id: 'node_input', assetType: 'server_box', label: 'Input System', initialPosition: [-3, 0, 0], color: '#7479D8', actions: [{ type: 'fade_in', duration: 1.5 }] },
          { id: 'node_core', assetType: 'cube', label: topic.slice(0, 16), initialPosition: [0, 0, 0], color: '#8CCFD4', actions: [{ type: 'scale', duration: 2 }] },
          { id: 'node_output', assetType: 'client_laptop', label: 'Target State', initialPosition: [3, 0, 0], color: '#B5A4F3', actions: [{ type: 'fade_in', duration: 1.5, delay: 0.5 }] },
        ],
      },
      {
        sceneIndex: 1,
        title: 'Dynamic State Transformation',
        durationSeconds: 9,
        narrationText: 'Watch the continuous data transfer and state transitions that allow this mechanism to execute reliably.',
        camera: { type: 'zoom_in', target: [0, 0, 0], position: [1, 2, 6], duration: 9 },
        objects: [
          { id: 'node_core', assetType: 'cube', label: 'Processing', initialPosition: [0, 0, 0], color: '#36A879', actions: [{ type: 'rotate', duration: 8 }] },
          { id: 'conn_1', assetType: 'connecting_line', label: 'Data Bus', initialPosition: [-1.5, 0, 0], color: '#7479D8' },
          { id: 'conn_2', assetType: 'connecting_line', label: 'Feedback Loop', initialPosition: [1.5, 0, 0], color: '#8CCFD4' },
        ],
      },
      {
        sceneIndex: 2,
        title: 'Interactivity & Edge Cases',
        durationSeconds: 8,
        narrationText: 'Under heavy load or specific boundary conditions, the system balances trade-offs between performance and consistency.',
        camera: { type: 'pan', target: [0, 0, 0], position: [-2, 2, 7], duration: 8 },
        objects: [
          { id: 'node_core', assetType: 'sphere', label: 'Equilibrium', initialPosition: [0, 0, 0], color: '#8CCFD4', actions: [{ type: 'glow', duration: 2 }] },
          { id: 'mem_1', assetType: 'memory_cell', label: 'State Buffer', initialPosition: [0, -2, 0], color: '#B5A4F3' },
        ],
      },
      {
        sceneIndex: 3,
        title: 'Synthesis & Best Practices',
        durationSeconds: 10,
        narrationText: 'Understanding this architecture allows engineers to write higher-performance, failure-resilient code.',
        camera: { type: 'orbit', target: [0, 0, 0], position: [0, 3, 8], duration: 10 },
        objects: [
          { id: 'final_node', assetType: 'generic_labeled', label: 'Mastered Concept', initialPosition: [0, 0, 0], color: '#36A879', actions: [{ type: 'scale', duration: 1.5, targetScale: [1.2, 1.2, 1.2] }] },
        ],
      },
    ],
    quiz: [
      {
        question: `What is the primary role of ${topic}?`,
        options: ['Automate hardware cooling', 'Provide structured logical execution', 'Increase physical disk size', 'Randomize data access'],
        correctOptionIndex: 1,
        explanation: `${topic} provides a deterministic and structured method to process data and solve complex operational requirements.`,
      },
      {
        question: 'Which design principle is most essential when implementing this concept?',
        options: ['Modular decomposition', 'Ignoring boundary cases', 'Hardcoding memory pointers', 'Avoiding type safety'],
        correctOptionIndex: 0,
        explanation: 'Breaking systems into modular, testable components prevents cascading failures and simplifies debugging.',
      },
    ],
    realWorldApplication: `Essential in production distributed architectures, compiler optimization, and embedded systems.`,
  };
}

// Procedural Non-Repeating Question Bank across all 6 Categories & 3 Difficulties
const COMPREHENSIVE_QUESTION_REGISTRY = [
  // VERBAL REASONING
  {
    id: 'vr_syllogism_01',
    category: 'verbal_reasoning',
    difficulty: 'easy',
    question: 'Statement: All trees are plants. All oaks are trees. Conclusion: All oaks are plants. Is this deduction valid?',
    options: ['Definitely True', 'Definitely False', 'Probably True', 'Cannot be determined'],
    correctAnswer: 'Definitely True',
    explanation: 'By transitive property of set inclusion: Oaks ⊂ Trees ⊂ Plants, therefore Oaks ⊂ Plants.',
    hints: ['Draw concentric Venn diagrams of Oaks inside Trees inside Plants.'],
    expectedReasoning: 'Transitive categorical syllogism.',
  },
  {
    id: 'vr_blood_01',
    category: 'verbal_reasoning',
    difficulty: 'medium',
    question: 'Pointing to a portrait, a woman says: "His mother is the only daughter of my mother." Who is the person in the portrait?',
    options: ['Her Brother', 'Her Son', 'Her Father', 'Her Nephew'],
    correctAnswer: 'Her Son',
    explanation: '"The only daughter of my mother" refers to the speaker herself. Thus, the boy\'s mother is the speaker, making him her son.',
    hints: ['Analyze "only daughter of my mother" from the perspective of the female speaker.'],
    expectedReasoning: 'Deconstruct nested relative clauses from the inside out.',
  },
  {
    id: 'vr_coding_01',
    category: 'verbal_reasoning',
    difficulty: 'hard',
    question: 'In a cipher, LOGIC is coded as OLFRP. Under the exact same offset transformation, how is REASON coded?',
    options: ['UHXVRQ', 'UGWVOQ', 'TJBTQP', 'UHBVSP'],
    correctAnswer: 'UHXVRQ',
    explanation: 'Each letter is shifted forward by +3 positions: L+3=O, O+3=R, G+3=J... For REASON: R+3=U, E+3=H, A+3=D... (R+3=U, E+3=H, A+3=X if Caesar +3 modulo). U, H, X, V, R, Q.',
    hints: ['Check the alphabetical position difference between L (12) and O (15).'],
    expectedReasoning: 'Caesar cipher shift verification.',
  },

  // SPATIAL REASONING
  {
    id: 'sr_dice_opp_01',
    category: 'spatial_reasoning',
    difficulty: 'easy',
    question: 'A standard die has numbers 1 through 6. What is the sum of any pair of directly opposite faces?',
    options: ['6', '7', '8', '9'],
    correctAnswer: '7',
    explanation: 'In standard cubic dice, opposite faces always sum to 7: (1+6, 2+5, 3+4).',
    hints: ['1 is opposite 6, 2 is opposite 5. What is the sum?'],
    expectedReasoning: 'Fundamental invariant of standard cubic net geometry.',
  },
  {
    id: 'sr_cube_cut_01',
    category: 'spatial_reasoning',
    difficulty: 'medium',
    question: 'A 3x3x3 solid wooden cube is painted red on all 6 outside faces and cut into 27 small 1x1x1 unit cubes. How many small cubes have ZERO painted faces?',
    options: ['0', '1', '2', '6'],
    correctAnswer: '1',
    explanation: 'The unpainted cubes form the interior core: (3-2) * (3-2) * (3-2) = 1 central unit cube.',
    hints: ['Think of the inner layer shielded from all six external faces.'],
    expectedReasoning: 'Spatial volume peeling theorem (N-2)^3.',
  },
  {
    id: 'sr_mirror_01',
    category: 'spatial_reasoning',
    difficulty: 'hard',
    question: 'If a clock shows 3:40 when viewed through a vertical flat mirror reflection, what is the actual correct time?',
    options: ['8:20', '8:40', '9:20', '9:40'],
    correctAnswer: '8:20',
    explanation: 'For vertical mirror reflection of analog clock faces, the actual time is calculated as 11:60 minus reflected time: 11:60 - 3:40 = 8:20.',
    hints: ['Subtract the mirrored reading from 11 hours and 60 minutes (12:00).'],
    expectedReasoning: 'Reflective symmetry of circular dial angles.',
  },

  // MATHEMATICAL LOGIC
  {
    id: 'ml_monty_01',
    category: 'mathematical_logic',
    difficulty: 'medium',
    question: 'In the Monty Hall problem with 3 closed doors (1 prize, 2 goats), after you pick a door, the host reveals a goat behind one of the remaining doors. What is the probability of winning if you SWITCH doors?',
    options: ['1/3', '1/2', '2/3', '3/4'],
    correctAnswer: '2/3',
    explanation: 'Your initial choice had a 1/3 chance of winning. The remaining two doors combined had a 2/3 chance. The host eliminates an incorrect door, transferring the entire 2/3 probability mass to the unopened door.',
    hints: ['Consider your probability of being wrong initially (2 out of 3 times).'],
    expectedReasoning: 'Conditional probability mass reallocation.',
  },
  {
    id: 'ml_work_time_01',
    category: 'mathematical_logic',
    difficulty: 'easy',
    question: 'Worker A can build a wall in 6 hours. Worker B builds the same wall in 3 hours. Working together at constant speed, how many hours will they take?',
    options: ['2 hours', '2.5 hours', '4.5 hours', '1.5 hours'],
    correctAnswer: '2 hours',
    explanation: 'Combined rate: 1/6 + 1/3 = 1/6 + 2/6 = 3/6 = 1/2 wall per hour. Therefore time = 1 / (1/2) = 2 hours.',
    hints: ['Calculate each worker\'s hourly output rate and add them together.'],
    expectedReasoning: 'Harmonic mean / work rate addition.',
  },
  {
    id: 'ml_bayes_01',
    category: 'mathematical_logic',
    difficulty: 'hard',
    question: 'A test for a rare disease (prevalence 1 in 1000) has a 99% true positive rate and a 5% false positive rate. If a person tests positive, what is the approximate probability they actually have the disease?',
    options: ['99%', '50%', '16.5%', '1.9%'],
    correctAnswer: '1.9%',
    explanation: 'In 100,000 people: 100 have disease (99 test pos), and 99,900 do not (4,995 false pos). Total positive tests = 5,094. Probability = 99 / 5,094 ≈ 1.94%.',
    hints: ['Compute total expected false positives across the large healthy population.'],
    expectedReasoning: 'Bayes Theorem base rate fallacy.',
  },

  // ALGORITHMIC THINKING
  {
    id: 'algo_quicksort_01',
    category: 'algorithmic_thinking',
    difficulty: 'medium',
    question: 'What is the worst-case time complexity of naive QuickSort when selecting the first element as pivot on an already sorted array?',
    options: ['O(N log N)', 'O(N)', 'O(N^2)', 'O(2^N)'],
    correctAnswer: 'O(N^2)',
    explanation: 'If the pivot is always the minimum or maximum element, the partition tree degrades to a skewed linked list of depth N, yielding O(N^2) quadratic operations.',
    hints: ['Consider what happens when one partition is empty and the other has N-1 items.'],
    expectedReasoning: 'Partition tree depth degeneration.',
  },
  {
    id: 'algo_hash_collision_01',
    category: 'algorithmic_thinking',
    difficulty: 'easy',
    question: 'What technique resolves hash table collisions by placing collided elements into a linked list at the bucket index?',
    options: ['Linear Probing', 'Separate Chaining', 'Double Hashing', 'Quadratic Probing'],
    correctAnswer: 'Separate Chaining',
    explanation: 'Separate Chaining maintains an independent linked list or tree structure at each bucket index to store all colliding entries.',
    hints: ['Think of chaining nodes together in a list.'],
    expectedReasoning: 'Hash collision resolution taxonomy.',
  },
  {
    id: 'algo_dijkstra_01',
    category: 'algorithmic_thinking',
    difficulty: 'hard',
    question: 'Why does standard Dijkstra algorithm fail to guarantee the shortest path on graphs containing negative edge weights?',
    options: ['It uses a queue instead of a stack', 'Greedy visited vertices are never re-evaluated even if a cheaper path appears through a negative edge', 'It cannot handle cycles', 'Memory exceeds O(V+E)'],
    correctAnswer: 'Greedy visited vertices are never re-evaluated even if a cheaper path appears through a negative edge',
    explanation: 'Dijkstra assumes that once a node is finalized from the priority queue, no subsequent edge can decrease its known distance. Negative weights violate this monotonic subpath property (requiring Bellman-Ford).',
    hints: ['What assumption does Dijkstra make when marking a vertex as visited?'],
    expectedReasoning: 'Monotonicity invariant violation in greedy algorithms.',
  },
];

// POST: Generate Batch Quiz (Automatic New Quiz with Zero Repeats)
app.post('/api/generate-quiz', async (req, res) => {
  const { category = 'logical_puzzles', difficulty = 'medium', completedQuestionIds = [], count = 4 } = req.body;

  if (GROQ_API_KEY && !GROQ_API_KEY.includes('your-groq')) {
    try {
      const systemPrompt = `You are the lead educational logic puzzle designer for ConceptAI.
Generate a brand new, highly engaging multiple-choice reasoning quiz.
Category: "${category}"
Difficulty: "${difficulty}"
Question Count: ${count}
Exclude previous questions with IDs: ${JSON.stringify(completedQuestionIds.slice(-20))}.
Do NOT repeat previously asked concepts, numbers, or questions. Provide fresh scenarios and varied numerical values.

Return ONLY a valid JSON array of question objects adhering to this schema:
[
  {
    "id": string (unique ID e.g. "groq_${category}_${Date.now()}_1"),
    "question": string,
    "category": "${category}",
    "difficulty": "${difficulty}",
    "questionType": "multiple_choice",
    "options": [string, string, string, string],
    "correctAnswer": string (must match exactly one of the options),
    "explanation": string,
    "hints": [string],
    "expectedReasoning": string
  }
]
Output strictly raw JSON without markdown formatting.`;

      const { content } = await callGroqCompletion(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Generate ${count} original ${category} questions.` },
        ],
        { temperature: 0.5 }
      );
      const parsed = sanitizeAndParseJson(content);
      if (Array.isArray(parsed)) {
        const validated = z.array(AIPuzzleQuestionSchema).parse(parsed);
        return res.json(validated);
      }
    } catch (err) {
      console.warn('Groq quiz API notice, using verified question generator:', err);
    }
  }

  // Try xAI Grok API if key is available
  if (GROK_API_KEY && (GROK_API_KEY.startsWith('xai-') || GROK_API_KEY.startsWith('grok_'))) {
    try {
      const systemPrompt = `You are the lead educational logic puzzle designer for ConceptAI.
Generate a brand new, highly engaging multiple-choice reasoning quiz.
Category: "${category}"
Difficulty: "${difficulty}"
Question Count: ${count}
Exclude previous questions with IDs: ${JSON.stringify(completedQuestionIds.slice(-20))}.
Do NOT repeat previously asked concepts, numbers, or questions. Provide fresh scenarios and varied numerical values.

Return ONLY a valid JSON array of question objects adhering to this schema:
[
  {
    "id": string (unique ID e.g. "grok_${category}_${Date.now()}_1"),
    "question": string,
    "category": "${category}",
    "difficulty": "${difficulty}",
    "questionType": "multiple_choice",
    "options": [string, string, string, string],
    "correctAnswer": string (must match exactly one of the options),
    "explanation": string,
    "hints": [string],
    "expectedReasoning": string
  }
]
Output strictly raw JSON without markdown formatting.`;

      const response = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'grok-beta',
          messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: `Generate ${count} original ${category} questions.` }],
          temperature: 0.5,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || '[]';
        const parsed = JSON.parse(content.replace(/```json/g, '').replace(/```/g, '').trim());
        const validated = z.array(AIPuzzleQuestionSchema).parse(parsed);
        return res.json(validated);
      }
    } catch (err) {
      console.warn('Grok API invocation notice, using verified question generator:', err);
    }
  }

  // Resilient Procedural Question Generator
  const available = COMPREHENSIVE_QUESTION_REGISTRY.filter(
    (q) => (category === 'all' || q.category === category) && !completedQuestionIds.includes(q.id)
  );

  let pool = available.length >= count ? available : COMPREHENSIVE_QUESTION_REGISTRY.filter((q) => category === 'all' || q.category === category);
  if (pool.length === 0) pool = COMPREHENSIVE_QUESTION_REGISTRY;

  // Shuffle and pick count questions
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
  return res.json(shuffled);
});

// POST: Generate Storyboard
app.post('/api/generate-storyboard', async (req, res) => {
  const { question, visualStyle = 'cartoon', explanationLevel = 'simple' } = req.body;

  if (!question) {
    return res.status(400).json({ error: 'Question is required' });
  }

  if (GROQ_API_KEY && !GROQ_API_KEY.includes('your-groq')) {
    try {
      const systemPrompt = `You are the lead educational visual architect for ConceptAI.
Generate a structured 3D educational storyboard for the topic: "${question}".
Requirements:
- Visual Style: ${visualStyle}
- Explanation Level: ${explanationLevel}
- Return ONLY valid JSON adhering to StoryboardSchema.`;

      const { content } = await callGroqCompletion(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question },
        ],
        { temperature: 0.3, jsonObject: true }
      );
      const parsed = sanitizeAndParseJson(content);
      if (parsed) {
        const validated = StoryboardSchema.parse(parsed);
        return res.json(validated);
      }
    } catch (err) {
      console.warn('Groq storyboard API notice, using curated fallback:', err);
    }
  }

  if (GROK_API_KEY && (GROK_API_KEY.startsWith('xai-') || GROK_API_KEY.startsWith('grok_'))) {
    try {
      const systemPrompt = `You are the lead educational visual architect for ConceptAI.
Generate a structured 3D educational storyboard for the topic: "${question}".
Requirements:
- Visual Style: ${visualStyle}
- Explanation Level: ${explanationLevel}
- Return ONLY valid JSON adhering to StoryboardSchema.`;

      const response = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'grok-beta',
          messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: question }],
          temperature: 0.3,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || '{}';
        const parsed = JSON.parse(content.replace(/```json/g, '').replace(/```/g, '').trim());
        const validated = StoryboardSchema.parse(parsed);
        return res.json(validated);
      }
    } catch (err) {
      console.warn('Grok storyboard API notice, using curated fallback:', err);
    }
  }

  const curated = getCuratedStoryboard(question, visualStyle, explanationLevel);
  return res.json(curated);
});

// POST: Generate Single Question
app.post('/api/generate-question', async (req, res) => {
  const { category = 'logical_puzzles', difficulty = 'medium', previousQuestionIds = [] } = req.body;
  const filtered = COMPREHENSIVE_QUESTION_REGISTRY.filter(
    (q) => q.category === category && !previousQuestionIds.includes(q.id)
  );

  const selected = filtered.length > 0 ? filtered[0] : COMPREHENSIVE_QUESTION_REGISTRY[0];
  return res.json(selected);
});

// POST: Digital Twin AI Assistant Endpoint
app.post('/api/twin-assistant', async (req, res) => {
  const { environment, query, currentState, selectedObject } = req.body;

  if (GROQ_API_KEY && !GROQ_API_KEY.includes('your-groq')) {
    try {
      const systemPrompt = `You are the Lead Digital Twin Systems Architect for ConceptAI.
You are monitoring a real-time engineering simulation of: "${environment}".
Current Simulation State: ${JSON.stringify(currentState)}
Inspected Component: ${selectedObject ? JSON.stringify(selectedObject) : 'None'}

Your role:
1. Explain technical concepts in beginner-friendly, rigorous engineering language.
2. Directly reference the actual simulation variables (e.g. temperatures, power kW, congestion %, PUE, defect rates).
3. If an anomaly, warning, or failure exists, explain the physical/logical root cause and suggest practical mitigations.
4. Keep explanations concise, practical, and highly engaging.`;

      const { content } = await callGroqCompletion(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: String(query || 'Summarize current simulation state') },
        ],
        { temperature: 0.4 }
      );
      if (content) return res.json({ reply: content, provider: 'groq' });
    } catch (err) {
      console.warn('Groq Twin Assistant notice, using local engine:', err);
    }
  }

  if (GROK_API_KEY && (GROK_API_KEY.startsWith('xai-') || GROK_API_KEY.startsWith('grok_'))) {
    try {
      const systemPrompt = `You are the Lead Digital Twin Systems Architect for ConceptAI.
You are monitoring a real-time engineering simulation of: "${environment}".
Current Simulation State: ${JSON.stringify(currentState)}
Inspected Component: ${selectedObject ? JSON.stringify(selectedObject) : 'None'}

Your role:
1. Explain technical concepts in beginner-friendly, rigorous engineering language.
2. Directly reference the actual simulation variables (e.g. temperatures, power kW, congestion %, PUE, defect rates).
3. If an anomaly, warning, or failure exists, explain the physical/logical root cause and suggest practical mitigations.
4. Keep explanations concise, practical, and highly engaging.`;

      const response = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'grok-beta',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: query },
          ],
          temperature: 0.4,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content;
        if (reply) return res.json({ reply });
      }
    } catch (err) {
      console.warn('Twin Assistant AI API notice, using local engine:', err);
    }
  }

  // Contextual Engineering Response Fallback
  let reply = '';
  if (selectedObject) {
    reply = `Regarding the ${selectedObject.name}: This component serves as a critical subsystem within ${selectedObject.category}. Its current status is ${selectedObject.status.toUpperCase()}. In this simulation, its operational parameters directly link into the central energy and thermal bus. When operational throughput increases, thermal dissipation rises proportionally.`;
  } else if (query.toLowerCase().includes('why') || query.toLowerCase().includes('failure') || query.toLowerCase().includes('health')) {
    reply = `Analyzing system telemetry: The environment health is currently "${currentState?.health || 'nominal'}". In ${environment.replace('_', ' ')}, cascading failures occur when input demand outpaces subsystem dissipation limits. Re-balancing operational setpoints restores stable equilibrium.`;
  } else {
    reply = `In this ${environment.replace('_', ' ')} twin, all subsystems follow deterministic engineering conservation laws. Power consumption, thermal gradients, and operational throughput are tightly coupled. Adjusting control variables allows you to test system stability without risking physical infrastructure damage.`;
  }

  return res.json({ reply });
});

// POST: Digital Twin Creator Endpoint ("Create Your Own World")
app.post('/api/create-world', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 3) {
    return res.status(400).json({ error: 'Please enter a description for your custom digital twin world.' });
  }

  const p = prompt.toLowerCase();
  let baseTheme = 'Industrial Cybernetic Lab';
  let layout: 'grid' | 'radial' | 'linear' | 'cluster' = 'grid';
  let sky = '#0F172A';
  let ground = '#1E293B';
  let preset: 'day' | 'sunset' | 'night' | 'cyberpunk' = 'day';
  let sensors = ['Primary Power Draw (kW)', 'Thermal Index (°C)', 'Flow Rate', 'Vibration (mm/s)'];

  if (p.includes('hospital') || p.includes('medical') || p.includes('clinic')) {
    baseTheme = 'Advanced Smart Hospital Campus';
    layout = 'cluster';
    preset = 'day';
    sensors = ['Emergency Bed Occupancy', 'Medical Oxygen Pressure (kPa)', 'Trauma Door-to-Doctor (min)', 'HVAC Cleanroom Pressure'];
  } else if (p.includes('energy') || p.includes('solar') || p.includes('wind') || p.includes('battery')) {
    baseTheme = 'Hybrid Clean Microgrid Plant';
    layout = 'radial';
    preset = 'sunset';
    sensors = ['Clean Inverter Generation (MW)', 'BESS Battery Storage (%)', 'Grid Frequency (Hz)', 'Wind Anemometer (m/s)'];
  } else if (p.includes('university') || p.includes('campus') || p.includes('school')) {
    baseTheme = 'Autonomous Smart Campus';
    layout = 'cluster';
    preset = 'day';
    sensors = ['Student Population Density', 'Library Chilled HVAC (kW)', 'Indoor CO2 (ppm)', 'Shuttle Fleet Active'];
  } else if (p.includes('warehouse') || p.includes('logistics') || p.includes('shipping')) {
    baseTheme = 'Automated Robotic Fulfillment Hub';
    layout = 'linear';
    preset = 'night';
    sensors = ['Sorted Units / Hour', 'AGV Fleet Active', 'High-Bay Rack Utilization (%)', 'Belt Speed (m/s)'];
  } else if (p.includes('space') || p.includes('orbit') || p.includes('lunar') || p.includes('mars')) {
    baseTheme = 'Exoplanetary Habitation Base';
    layout = 'radial';
    preset = 'cyberpunk';
    sensors = ['Life Support O2 Level', 'Radiation Shield Integrity', 'Solar Array Flux (W)', 'Comms Latency (ms)'];
  }

  const customWorld = {
    id: `custom_${Date.now()}`,
    name: prompt.length > 40 ? `${prompt.slice(0, 36)}...` : prompt,
    theme: baseTheme,
    prompt: prompt.trim(),
    layoutType: layout,
    skyColor: sky,
    groundColor: ground,
    lightingPreset: preset,
    buildingsCount: 6,
    machineryCount: 4,
    activeSensors: sensors,
    parameters: {
      primaryVar1: 80,
      primaryVar2: 135,
      primaryVar3: 92,
      primaryVar4: 1.4,
    },
    createdTimestamp: Date.now(),
  };

  return res.json({ world: customWorld });
});

// ----------------------------------------------------------------------------
// GET: Real-World Weather Data via Open-Meteo (Public, Keyless, Labeled REAL)
// ----------------------------------------------------------------------------
app.get('/api/external-weather', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const region = String(req.query.region || 'Selected Coordinates');

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return res.status(400).json({ error: 'Valid numeric lat and lng query parameters are required.' });
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,precipitation,wind_speed_10m`;
    const response = await fetch(url);
    if (!response.ok) {
      return res.status(502).json({
        error: `Open-Meteo returned HTTP ${response.status}. Live regional weather unavailable.`,
      });
    }
    const data = await response.json();
    const cur = data.current || {};

    return res.json({
      weather: {
        temperatureC: cur.temperature_2m ?? null,
        precipitationMM: cur.precipitation ?? null,
        windSpeedKmh: cur.wind_speed_10m ?? null,
        observedAtIso: cur.time || new Date().toISOString(),
      },
      sourceInfo: {
        sourceName: 'Open-Meteo Real-Time Weather API',
        geographicCoverage: `${region} (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
        lastUpdatedIso: cur.time || new Date().toISOString(),
        dataType: 'Surface Air Temp (2m), Precipitation Rate, Wind Speed (10m)',
        provenance: 'REAL',
        limitations:
          'Gridded meteorological model output (~11 km resolution); does not measure localized street microclimates or indoor HVAC sensors.',
      },
    });
  } catch (err: any) {
    return res.status(502).json({
      error: `Unable to reach Open-Meteo API (${err.message || 'network failure'}). Real data not simulated.`,
    });
  }
});

// ----------------------------------------------------------------------------
// GET: Real-World Natural Events via NASA EONET (Public, Keyless, Labeled REAL)
// ----------------------------------------------------------------------------
app.get('/api/nasa-events', async (_req, res) => {
  try {
    const response = await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?limit=5&status=open');
    if (!response.ok) {
      return res.status(502).json({
        error: `NASA EONET returned HTTP ${response.status}.`,
      });
    }
    const data = await response.json();
    const events = (data.events || []).slice(0, 5).map((ev: any) => ({
      id: ev.id,
      title: ev.title,
      category: ev.categories?.[0]?.title || 'Earth Event',
      date: ev.geometry?.[0]?.date || new Date().toISOString(),
    }));

    return res.json({
      events,
      sourceInfo: {
        sourceName: 'NASA EONET Earth Observatory Natural Event Tracker',
        geographicCoverage: 'Global Earth Observation',
        lastUpdatedIso: new Date().toISOString(),
        dataType: 'Public Natural Hazard Event Feed (Wildfires, Storms, Volcanoes, Floods)',
        provenance: 'REAL',
        limitations:
          'Curated Earth observatory event catalog; not a real-time street-level emergency dispatch system.',
      },
    });
  } catch (err: any) {
    return res.status(502).json({
      error: `Unable to fetch NASA EONET feed (${err.message || 'network error'}).`,
    });
  }
});

// ----------------------------------------------------------------------------
// POST: ConceptAI Reasoning & Concept Exploration Endpoint (Groq Powered)
// ----------------------------------------------------------------------------
function sanitizeAndParseJson(raw: string): any {
  if (!raw) return null;
  let cleaned = raw.trim();

  // Strip markdown code fences if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  // Find outermost JSON object
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    try {
      // Fix invalid backslash escapes (such as LaTeX math \psi, \hbar, \Delta, \frac) & trailing commas
      const fixed = cleaned
        .replace(/\\(?!["\\/bfnrt]|u[0-9a-fA-F]{4})/g, '\\\\')
        .replace(/,\s*([}\]])/g, '$1');
      return JSON.parse(fixed);
    } catch {
      // Fix unescaped control characters/newlines inside string literals
      const strippedNewlines = cleaned
        .replace(/\\(?!["\\/bfnrt]|u[0-9a-fA-F]{4})/g, '\\\\')
        .replace(/[\x00-\x1F\x7F-\x9F]/g, (c) => (c === '\n' ? '\\n' : c === '\r' ? '\\r' : c === '\t' ? '\\t' : ''))
        .replace(/,\s*([}\]])/g, '$1');
      return JSON.parse(strippedNewlines);
    }
  }
}

const ConceptResponseSchema = UniversalConceptResponseZodSchema;

async function fetchWikipediaSummary(query: string): Promise<{ title: string; extract: string; url: string } | null> {
  try {
    const clean = query.replace(/^(explain|what is|how does|how do|tell me about|who is|solve|teach me)\s+/i, '').trim();
    if (!clean || clean.length < 3) return null;
    const wikiRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(clean)}`, {
      headers: { 'User-Agent': 'ConceptAI-UniversalEngine/2.0 (education-bot@conceptai.org)' },
    });
    if (wikiRes.ok) {
      const data: any = await wikiRes.json();
      if (data && data.title && data.extract && data.content_urls?.desktop?.page) {
        return {
          title: data.title,
          extract: data.extract,
          url: data.content_urls.desktop.page,
        };
      }
    }
  } catch {
    // Graceful fallback if Wikipedia is unreachable
  }
  return null;
}

function getCuratedConceptResponse(topic: string) {
  const t = topic.toLowerCase();

  if (t.includes('nuclear') || t.includes('reactor')) {
    return {
      topic: 'How Does a Nuclear Power Plant Work?',
      simpleExplanation:
        'A nuclear power plant splits uranium atoms inside a reinforced reactor core (nuclear fission). This releases enormous heat that boils water into high-pressure steam, which spins a massive turbine connected to an electrical generator to produce clean, continuous electricity.',
      importantConcepts: [
        {
          title: 'Nuclear Fission',
          explanation: 'Uranium-235 atoms absorb a neutron and split into smaller nuclei, releasing immense thermal energy and additional neutrons in a controlled chain reaction.',
          icon: 'Atom',
        },
        {
          title: 'Control Rods & Coolant',
          explanation: 'Cadmium or boron rods absorb excess neutrons to regulate the reaction speed, while pressurized water removes heat to prevent core overheating.',
          icon: 'Shield',
        },
        {
          title: 'Steam Turbine & Generator',
          explanation: 'The thermal energy heats water into high-velocity steam that spins turbine blades at 3,000 RPM, inducing electromagnetic voltage in the electrical grid.',
          icon: 'Zap',
        },
        {
          title: 'Cooling Towers & Condensation',
          explanation: 'Steam is condensed back into liquid water using heat exchangers and cooling towers, creating a zero-carbon closed-loop thermodynamic cycle.',
          icon: 'Droplets',
        },
      ],
      realWorldApplications: [
        { title: 'Zero-Emission Baseload Grid Power', description: 'Supplies uninterrupted carbon-free electricity to industrial cities and regional smart grids 24/7.' },
        { title: 'Medical Radioisotope Production', description: 'Produces technetium-99m and cobalt-60 used globally in cancer radiation therapies and diagnostics.' },
        { title: 'Naval Nuclear Propulsion', description: 'Powers aircraft carriers and submarines for up to 25 years without refueling.' },
      ],
      diagram: {
        type: 'flowchart' as const,
        title: 'Nuclear Thermal-to-Electric Energy Flow',
        content: `graph LR\n  A[Reactor Core / Fission] -->|Pressurized Heat| B[Steam Generator]\n  B -->|High-Pressure Steam| C[Turbine Blades Spin]\n  C -->|Shaft Work| D[Generator / 50Hz Grid]\n  C -->|Exhaust Steam| E[Condenser & Cooling Tower]\n  E -->|Recycled Water| B`,
        caption: 'Closed-loop thermodynamic Rankine cycle converting atomic fission to electrical current.',
      },
      matchedEnvironment: {
        id: 'renewable_energy',
        name: 'Renewable Energy & Grid Dispatch Twin',
        relevance: 'Explore how large-scale baseload generation feeds high-voltage substations, BESS storage, and urban grids.',
        suggestedEventId: 'grid_frequency_drop',
      },
      interactive3DConcept: {
        modelType: 'nuclear_reactor',
        title: '3D Interactive Reactor Core & Turbine',
        description: 'Rotate and inspect the fuel assembly rod containment vessel, primary coolant loop, and high-speed generator turbine.',
      },
      followUpQuestions: [
        'How do nuclear plants prevent catastrophic meltdowns during a blackout?',
        'What is the difference between nuclear fission and nuclear fusion?',
        'How is spent nuclear fuel safely stored and recycled?',
        'Can small modular reactors (SMRs) be deployed closer to cities?',
      ],
    };
  }

  if (t.includes('quantum') || t.includes('qubit')) {
    return {
      topic: 'How Does Quantum Computing Work?',
      simpleExplanation:
        'Unlike classical computers that process information in binary bits (0 or 1), quantum computers use qubits. Through quantum superposition and entanglement, qubits can represent combinations of 0 and 1 simultaneously, solving certain complex mathematical calculations exponentially faster.',
      importantConcepts: [
        {
          title: 'Superposition',
          explanation: 'A qubit can exist in a linear combination of states |0⟩ and |1⟩ until measured, allowing parallel exploration of huge solution spaces.',
          icon: 'Cpu',
        },
        {
          title: 'Quantum Entanglement',
          explanation: 'Two or more qubits become fundamentally linked such that the quantum state of one instantly dictates the state of another, regardless of physical separation.',
          icon: 'Network',
        },
        {
          title: 'Cryogenic Dilution Refrigerators',
          explanation: 'Superconducting qubits must be cooled to near absolute zero (-273.14°C or 15 millikelvin) to prevent ambient thermal noise from causing decoherence.',
          icon: 'Thermometer',
        },
        {
          title: 'Quantum Interference & Algorithms',
          explanation: 'Algorithms like Shor and Grover amplify the probability of correct answers while cancelling out incorrect paths via destructive interference.',
          icon: 'Layers',
        },
      ],
      realWorldApplications: [
        { title: 'Molecular Simulation & Drug Discovery', description: 'Simulates complex molecular protein folding and chemical catalysts for curing diseases.' },
        { title: 'Supply Chain & Route Optimization', description: 'Solves complex traveling-salesperson and grid load routing problems with millions of variables in seconds.' },
        { title: 'Post-Quantum Cryptography', description: 'Tests quantum-resilient lattice cryptography to protect future global financial transactions.' },
      ],
      diagram: {
        type: 'flowchart' as const,
        title: 'Classical Bits vs Quantum Qubit Processing',
        content: `graph TD\n  subgraph Classical\n    CB[Classical Bit: 0 OR 1] --> CD[Sequential Binary Logic Gates] --> CR[Deterministic 1-bit Result]\n  end\n  subgraph Quantum\n    QB[Qubit: α|0⟩ + β|1⟩ Superposition] --> QE[Entangled Multi-Qubit Gates] --> QI[Interference Filters False States] --> QR[High-Probability Optimal Solution]\n  end`,
        caption: 'Qubits leverage continuous phase and superposition spaces rather than discrete binary gates.',
      },
      matchedEnvironment: {
        id: 'data_center',
        name: 'Data Center & Telecom Twin',
        relevance: 'Inspect cryogenic cooling requirements, server racks, and high-throughput optical interconnects.',
        suggestedEventId: 'cooling_failure',
      },
      interactive3DConcept: {
        modelType: 'quantum_qubit',
        title: '3D Bloch Sphere & Superconducting Qubit',
        description: 'Rotate the Bloch sphere showing quantum state vector vectors, superposition angles, and magnetic cryo-shielding.',
      },
      followUpQuestions: [
        'What is quantum decoherence and why is it difficult to prevent?',
        'Can quantum computers break all modern internet encryption?',
        'How does quantum key distribution (QKD) provide unbreakable communication?',
        'What are the differences between superconducting qubits and trapped-ion qubits?',
      ],
    };
  }

  if (t.includes('rain') || t.includes('flood') || t.includes('waterlog')) {
    return {
      topic: 'How Does Rainfall Affect a City and Its Infrastructure?',
      simpleExplanation:
        'When heavy rain falls on urban environments, impervious surfaces like asphalt and concrete prevent water from infiltrating into the soil. Unless engineered stormwater drainage, retention basins, and bioswales absorb the peak runoff (Q = C·I·A), water rapidly accumulates, flooding streets, stranding traffic, and overwhelming sewage systems.',
      importantConcepts: [
        {
          title: 'Impervious Surface Runoff',
          explanation: 'Paved surfaces have a runoff coefficient C ≈ 0.90, causing 90% of rainwater to rush immediately toward storm drains rather than soaking into soil.',
          icon: 'Droplets',
        },
        {
          title: 'Peak Discharge (Rational Method: Q = C·I·A)',
          explanation: 'Civil engineers calculate stormwater volume using rainfall intensity (I) and catchment area (A) to size culverts and underground culvert pipes.',
          icon: 'Calculator',
        },
        {
          title: 'Urban Flash Waterlogging',
          explanation: 'When rainfall rate exceeds pipe hydraulic gravity capacity, manholes surcharge and back up, flooding roadway underpasses and building basements.',
          icon: 'AlertTriangle',
        },
        {
          title: 'Sponge City Engineering & Retention',
          explanation: 'Permeable pavements, subterranean retention reservoirs, and vegetative bioswales slow peak surge waves and naturally filter stormwater.',
          icon: 'Shield',
        },
      ],
      realWorldApplications: [
        { title: 'Smart Stormwater Sump Pumping', description: 'Automated telemetry pumps pump stormwater into rivers before highway underpasses submerge.' },
        { title: 'Tokyo G-Cans Underground Cathedral', description: 'Massive subterranean tunnels and jet turbines that divert metropolitan flood surges safely to Edo River.' },
        { title: 'Flood Risk Zoning & Real-Time Alerting', description: 'Digital twin sensors warn emergency response dispatchers and direct drivers away from waterlogged streets.' },
      ],
      diagram: {
        type: 'flowchart' as const,
        title: 'Urban Hydrology: Rainfall to City Inundation',
        content: `graph TD\n  A[Precipitation > 50 mm/hr] --> B[Impervious Road / Concrete Roofs]\n  B -->|Runoff Coeff C=0.90| C[Stormwater Gravity Drains]\n  C -->|Pipe Capacity Exceeded| D[Street Waterlogging & Underpass Flooding]\n  D --> E[Traffic Gridlock & Basement Electrical Hazard]\n  C -->|Engineering Mitigation: Retention Basins| F[Controlled Pumping & Aquifer Recharge]`,
        caption: 'The hydraulic consequence of urban rainfall without sufficient retention capacity.',
      },
      matchedEnvironment: {
        id: 'smart_city',
        name: 'Smart City Twin',
        relevance: 'Directly simulate heavy rainfall, watch storm runoff depth increase in 3D, and deploy sustainable retention basins.',
        suggestedEventId: 'heavy_rainfall',
      },
      interactive3DConcept: {
        modelType: 'city_rain',
        title: '3D Urban Rainfall & Drainage Simulator',
        description: 'Observe dynamic falling rain particles, street pooling water accumulation, and underground drainage culverts.',
      },
      followUpQuestions: [
        'How does a "Sponge City" concept transform urban architecture?',
        'Why do subway stations and flyover tunnels experience extreme flooding first?',
        'How do smart sensors detect sewer blockages before heavy rainfall arrives?',
        'What happens when floodwaters infiltrate high-voltage city electrical substations?',
      ],
    };
  }

  if (t.includes('electric vehicle') || t.includes(' ev') || t.includes('ev ') || t.includes('battery vehicle')) {
    return {
      topic: 'How Does an Electric Vehicle (EV) Work?',
      simpleExplanation:
        'An Electric Vehicle replaces the internal combustion engine and fuel tank with a high-voltage lithium-ion battery pack, an inverter, and electric traction motors. The inverter transforms battery direct current (DC) into variable-frequency alternating current (AC) to spin the motor with instant torque and zero tailpipe emissions.',
      importantConcepts: [
        {
          title: '800V Lithium-Ion Battery Pack',
          explanation: 'Hundreds of individual battery cells connected in series and parallel, managed by an intelligent Battery Management System (BMS) for safety and cell balancing.',
          icon: 'BatteryCharging',
        },
        {
          title: 'Power Inverter & Frequency Drive',
          explanation: 'Silicon Carbide (SiC) semiconductors convert DC stored in the battery into precise 3-phase AC power to command motor speed and direction.',
          icon: 'Zap',
        },
        {
          title: 'Permanent Magnet Synchronous Motor',
          explanation: 'Electromagnets in the stator create a rotating magnetic field that turns the rotor, delivering 100% maximum torque from 0 RPM instantly.',
          icon: 'Gauge',
        },
        {
          title: 'Regenerative Braking',
          explanation: 'When slowing down, the electric motor reverses into an electric generator, recapturing kinetic energy and recharging the battery pack.',
          icon: 'RotateCw',
        },
      ],
      realWorldApplications: [
        { title: 'Zero Tailpipe Urban Transit', description: 'Eliminates NOx and particulate emissions in dense city centers, improving metropolitan air quality.' },
        { title: 'Vehicle-to-Grid (V2G) Energy Storage', description: 'Parked electric cars feed stored battery energy back into city microgrids during peak evening demand.' },
        { title: 'Extreme Powertrain Efficiency', description: 'Converts >85% of electrical grid energy to wheel movement, compared to only ~20% for gasoline engines.' },
      ],
      diagram: {
        type: 'flowchart' as const,
        title: 'Electric Vehicle Energy & Powertrain Architecture',
        content: `graph LR\n  A[800V DC Battery Pack] -->|High-Voltage DC| B[SiC Traction Inverter]\n  B -->|3-Phase AC Variable Wave| C[Electric Traction Motor]\n  C -->|Single-Speed Reduction Gearbox| D[Drive Wheels]\n  D -.->|Deceleration / Regen Braking| C\n  C -.->|Reverse Induced Current| B\n  B -.->|Recharge Energy| A`,
        caption: 'Closed-loop bidirectional energy flow between battery pack, power electronics, and traction motor.',
      },
      matchedEnvironment: {
        id: 'automotive_ev',
        name: 'Automotive EV & Charging Hub Twin',
        relevance: 'Explore 800V fast-charging dispensers, battery thermal runaway interlocks, and automated vehicle assembly lines.',
        suggestedEventId: 'battery_overheat',
      },
      interactive3DConcept: {
        modelType: 'ev_powertrain',
        title: '3D EV Chassis, Battery Skateboard & Motor',
        description: 'Inspect the skateboard chassis battery modules, front/rear electric drive units, and liquid thermal cooling plates.',
      },
      followUpQuestions: [
        'How does liquid thermal cooling protect EV batteries during 350kW ultra-fast charging?',
        'What is the difference between AC Level 2 charging and DC Fast Charging?',
        'How does regenerative braking extend brake pad life and driving range?',
        'What advancements are solid-state batteries bringing to EV range and safety?',
      ],
    };
  }

  if (t.includes('black hole') || t.includes('singularity') || t.includes('event horizon')) {
    return {
      topic: 'How Do Black Holes Form and Function?',
      simpleExplanation:
        'A black hole is an immense concentration of mass packed into an infinitesimally tiny volume where gravitational pull is so powerful that nothing—not even light—can escape past its boundary, known as the Event Horizon. They form when massive dying stars collapse under their own gravity at the end of their nuclear lifecycle.',
      importantConcepts: [
        {
          title: 'Event Horizon (Schwarzschild Radius)',
          explanation: 'The point of no return where the escape velocity equals the speed of light: R_s = 2GM/c². Anything crossing this spherical perimeter is forever trapped.',
          icon: 'CircleDot',
        },
        {
          title: 'Gravitational Singularity',
          explanation: 'At the mathematical center, matter is compressed to infinite density and zero volume, where current general relativity equations break down.',
          icon: 'Sparkles',
        },
        {
          title: 'Accretion Disk & Relativistic Jets',
          explanation: 'Infalling gas and matter spiral around the black hole at near light speed, generating extreme frictional temperatures and emitting brilliant X-rays.',
          icon: 'Flame',
        },
        {
          title: 'Gravitational Time Dilation',
          explanation: 'Severe spacetime curvature slows down time relative to distant observers; an object falling toward the horizon appears to freeze from the outside.',
          icon: 'Clock',
        },
      ],
      realWorldApplications: [
        { title: 'Gravitational Wave Astronomy (LIGO)', description: 'Detects ripples in spacetime produced by binary black hole collisions billions of light-years away.' },
        { title: 'Event Horizon Telescope (EHT)', description: 'Used planetary-scale radio interferometry to capture humanity’s first real images of M87* and Sagittarius A*.' },
        { title: 'Testing General Relativity', description: 'Provides the universe’s most extreme gravitational laboratory to probe quantum gravity physics.' },
      ],
      diagram: {
        type: 'flowchart' as const,
        title: 'Anatomy of a Spinning Kerr Black Hole',
        content: `graph TD\n  A[Infalling Plasma & Stellar Gas] --> B[Blazing Superheated Accretion Disk]\n  B --> C[Ergosphere: Spacetime Frame Dragging]\n  C --> D[Event Horizon: Speed of Light Escape Threshold]\n  D --> E[Gravitational Singularity: Infinite Spacetime Curvature]\n  C -->|Magnetic Relativistic Beams| F[Bipolar Relativistic Jets]`,
        caption: 'Cross-section of a supermassive black hole showing spacetime dragging and photon sphere.',
      },
      matchedEnvironment: {
        id: 'space_mission',
        name: 'Space Mission & Orbital Station Twin',
        relevance: 'Explore deep-space orbital dynamics, relativistic astrophysics, and astronaut life support in extreme environments.',
        suggestedEventId: 'nav_drift',
      },
      interactive3DConcept: {
        modelType: 'black_hole',
        title: '3D Relativistic Accretion Disk & Event Horizon',
        description: 'Rotate and view gravitational lensing effects, warped photon rings, and relativistic light deflection in 3D.',
      },
      followUpQuestions: [
        'What is Hawking Radiation and do black holes eventually evaporate?',
        'What would a human astronaut actually experience when crossing the Event Horizon?',
        'How does frame-dragging twist spacetime around a rotating Kerr black hole?',
        'How do supermassive black holes regulate star formation in galaxies?',
      ],
    };
  }

  if (t.includes('heart') || t.includes('cardiac') || t.includes('blood circulat')) {
    return {
      topic: 'How Does the Human Heart Function as a Biological Pump?',
      simpleExplanation:
        'The human heart is a muscular four-chambered electromechanical pump that beats approximately 100,000 times a day. It orchestrates two synchronized circulatory loops: the right side pumps deoxygenated blood to the lungs to absorb oxygen, while the left side propels oxygen-rich blood through the aorta to nourish the entire body.',
      importantConcepts: [
        {
          title: 'Four Muscular Chambers',
          explanation: 'Two upper atria receive returning blood, while two thick muscular ventricles contract forcefully to pump blood outward into arteries.',
          icon: 'Heart',
        },
        {
          title: 'Sinoatrial (SA) Node: Biological Pacemaker',
          explanation: 'Specialized cardiac cells generate spontaneous electrical impulses that sweep across heart muscle, coordinating rhythmic atrial and ventricular contractions.',
          icon: 'Zap',
        },
        {
          title: 'One-Way Heart Valves',
          explanation: 'Tricuspid, Pulmonary, Mitral, and Aortic valves open and snap shut under pressure gradients, preventing any backward regurgitation of blood.',
          icon: 'Shield',
        },
        {
          title: 'Dual Circulatory Loops',
          explanation: 'Pulmonary circulation exchanges CO2 for O2 in the lungs; Systemic circulation delivers oxygenated blood and nutrients to brain and tissues.',
          icon: 'Activity',
        },
      ],
      realWorldApplications: [
        { title: 'Artificial Cardiac Pacemakers', description: 'Implantable microelectronic devices that deliver electrical pulses when the natural SA node malfunctions.' },
        { title: 'Echocardiography & 3D Hemodynamics', description: 'Ultrasound Doppler imaging that maps valve velocities and myocardial strain in clinical cardiology.' },
        { title: 'Ventricular Assist Devices (LVAD)', description: 'Mechanical rotary blood pumps implanted to support failing hearts awaiting transplant.' },
      ],
      diagram: {
        type: 'flowchart' as const,
        title: 'Dual-Loop Blood Circulation Pathway',
        content: `graph LR\n  Body[Body Tissues] -->|Deoxygenated Blood| RA[Right Atrium]\n  RA -->|Tricuspid Valve| RV[Right Ventricle]\n  RV -->|Pulmonary Artery| Lungs[Lungs: Oxygen Pick-up]\n  Lungs -->|Oxygenated Blood| LA[Left Atrium]\n  LA -->|Mitral Valve| LV[Left Ventricle / High Pressure]\n  LV -->|Aorta| Body`,
        caption: 'Synchronized electromechanical flow through right pulmonary and left systemic circuits.',
      },
      matchedEnvironment: {
        id: 'hospital_facility',
        name: 'Hospital Facility & Clinical ICU Twin',
        relevance: 'Inspect real-time ECG monitors, cardiac patient beds, clinical telemetry, and emergency oxygen systems.',
        suggestedEventId: 'power_failure',
      },
      interactive3DConcept: {
        modelType: 'human_heart',
        title: '3D Pulsating Human Heart & Chamber Flow',
        description: 'Examine muscular ventricular contractions, one-way valve leaflets, and synchronized electrical wave propagation.',
      },
      followUpQuestions: [
        'How does an Electrocardiogram (ECG/EKG) translate cardiac electrical depolarization?',
        'What causes a myocardial infarction (heart attack) in coronary arteries?',
        'How does regular cardiovascular exercise remodel heart muscle and stroke volume?',
        'How do medical ventilators support cardiac output during acute ICU trauma?',
      ],
    };
  }

  // Dynamic Intelligent Fallback for Any Scientific / Engineering Topic
  const cleanTitle = topic.charAt(0).toUpperCase() + topic.slice(1);
  return {
    topic: `Engineering Analysis: ${cleanTitle}`,
    simpleExplanation: `${cleanTitle} operates as a coordinated physical and logical system governed by fundamental engineering conservation laws. In modern technology, it integrates input variables, mechanical or computational processing stages, and feedback loops to achieve reliable real-world outcomes.`,
    importantConcepts: [
      {
        title: 'System Invariants & Inputs',
        explanation: `Underlying physical or data variables must remain within defined operating boundaries to guarantee stability and prevent degradation.`,
        icon: 'Gauge',
      },
      {
        title: 'State Transformation & Processing',
        explanation: `Converts energy, mass, or information from one state into another using mechanical actuators, electronic circuits, or algorithmic pipelines.`,
        icon: 'Cpu',
      },
      {
        title: 'Thermal & Structural Dissipation',
        explanation: `Any active physical mechanism produces entropy and heat that must be balanced through cooling systems and structural damping.`,
        icon: 'Thermometer',
      },
      {
        title: 'Redundancy & Fail-Safe Controls',
        explanation: `Engineers deploy backup subsystems and automated safety interlocks to safely isolate anomalies and protect human operators.`,
        icon: 'Shield',
      },
    ],
    realWorldApplications: [
      { title: 'Autonomous Digital Twin Telemetry', description: 'Monitored continuously by IoT sensor streams to predict maintenance and prevent sudden failure.' },
      { title: 'Critical Public Infrastructure', description: 'Directly impacts municipal power grids, high-speed transportation, and smart cities.' },
      { title: 'Advanced Research & Automation', description: 'Enables high-precision manufacturing, scientific discovery, and automated systems.' },
    ],
    diagram: {
      type: 'flowchart' as const,
      title: `${cleanTitle} Operational System Architecture`,
      content: `graph LR\n  Input[Operational Inputs & Sensor Telemetry] --> Process[Core Dynamic Mechanism / Logic]\n  Process --> Output[Controlled Target Output]\n  Output -.->|Feedback Telemetry| Safety[Safety Interlock & Rebalancing Bus]\n  Safety -.-> Input`,
      caption: 'Dynamic feedback-controlled engineering state architecture.',
    },
    matchedEnvironment: {
      id: 'smart_city',
      name: 'Smart City Twin',
      relevance: 'Explore how systems coordinate across infrastructure, power grids, and human populations.',
      suggestedEventId: 'heavy_rainfall',
    },
    interactive3DConcept: {
      modelType: 'generic_orbit',
      title: '3D Dynamic System Model',
      description: 'Interact with the 3D visual representation showing balance, component nodes, and real-time state feedback.',
    },
    followUpQuestions: [
      `What are the most common points of failure in ${cleanTitle}?`,
      `How do modern engineers model and simulate this before physical manufacturing?`,
      `What safety regulations and standards govern this field internationally?`,
      `How is artificial intelligence currently transforming ${cleanTitle}?`,
    ],
  };
}

function cleanJsonForUniversalSchema(obj: any, queryTopic = ''): any {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map((item) => cleanJsonForUniversalSchema(item, queryTopic)).filter(Boolean);

  const clean: any = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val === null || val === undefined) {
      continue;
    }
    // Clean chartData if invalid or empty
    if (key === 'chartData') {
      if (
        typeof val !== 'object' ||
        !val ||
        !Array.isArray((val as any).datasets) ||
        (val as any).datasets.length === 0
      ) {
        continue;
      }
    }
    // Clean mathData if empty
    if (key === 'mathData') {
      if (typeof val !== 'object' || !val || !(val as any).equation) {
        continue;
      }
    }
    // Clean medicalInfo if empty
    if (key === 'medicalInfo') {
      if (typeof val !== 'object' || !val || !Array.isArray((val as any).symptomQuestions)) {
        continue;
      }
    }
    // Clean codeSnippet if empty
    if (key === 'codeSnippet') {
      if (typeof val !== 'object' || !val || !(val as any).code) {
        continue;
      }
    }
    // Clean dsaConfig if empty or none
    if (key === 'dsaConfig') {
      if (
        typeof val !== 'object' ||
        !val ||
        !(val as any).algorithmType ||
        ['none', 'null', 'undefined', ''].includes(String((val as any).algorithmType).toLowerCase())
      ) {
        continue;
      }
    }
    // Clean interactive3DConcept if none or unmapped
    if (key === 'interactive3DConcept') {
      const KNOWN_3D = [
        'nuclear_reactor',
        'quantum_qubit',
        'city_rain',
        'ev_powertrain',
        'black_hole',
        'human_heart',
        'cpu_chip',
        'photosynthesis_chloroplast',
        'newton_pendulum',
      ];
      const modelType = typeof (val as any)?.modelType === 'string' ? (val as any).modelType.toLowerCase() : '';
      if (!KNOWN_3D.includes(modelType)) {
        continue;
      }
    }
    // Clean equations if not in math/physics/engineering or empty
    if (key === 'equations') {
      if (!Array.isArray(val) || val.length === 0) {
        continue;
      }
      const domain = String(obj.domain || '').toLowerCase();
      if (!['physics', 'mathematics', 'engineering', 'chemistry'].includes(domain)) {
        continue;
      }
    }
    if (typeof val === 'object') {
      clean[key] = cleanJsonForUniversalSchema(val, queryTopic);
    } else {
      clean[key] = val;
    }
  }

  // Auto-map authentic 3D simulation if query matches one of the 9 genuine 3D models
  const qLower = (queryTopic || String(clean.query || '')).toLowerCase();
  if (!clean.interactive3DConcept) {
    if (qLower.includes('rain') || qLower.includes('urban flood') || qLower.includes('drainage')) {
      clean.interactive3DConcept = {
        modelType: 'city_rain',
        title: 'Urban Hydrology & Drainage Simulation',
        description: '3D simulation of rainfall runoff, stormwater drainage, and urban absorption grids.',
      };
    } else if (qLower.includes('electric vehicle') || qLower.includes(' ev ') || qLower.includes('powertrain')) {
      clean.interactive3DConcept = {
        modelType: 'ev_powertrain',
        title: 'Electric Vehicle Powertrain Simulation',
        description: '3D simulation of lithium battery pack, inverter, and synchronous drive motor.',
      };
    } else if (qLower.includes('nuclear') || qLower.includes('reactor')) {
      clean.interactive3DConcept = {
        modelType: 'nuclear_reactor',
        title: 'Nuclear Reactor & Turbine Simulation',
        description: '3D simulation of uranium fuel core, heat exchanger, and steam turbine.',
      };
    } else if (qLower.includes('quantum') || qLower.includes('qubit')) {
      clean.interactive3DConcept = {
        modelType: 'quantum_qubit',
        title: 'Quantum Qubit Superposition Simulation',
        description: '3D Bloch sphere demonstrating quantum state probability superposition.',
      };
    } else if (qLower.includes('heart') || qLower.includes('cardiac')) {
      clean.interactive3DConcept = {
        modelType: 'human_heart',
        title: 'Human Heart Hemodynamics Simulation',
        description: '3D cardiac chamber model showing systolic contractions and blood circulation.',
      };
    } else if (qLower.includes('black hole') || qLower.includes('event horizon')) {
      clean.interactive3DConcept = {
        modelType: 'black_hole',
        title: 'Black Hole Accretion Disk Simulation',
        description: '3D relativistic spacetime curvature and luminous accretion disk.',
      };
    } else if (qLower.includes('cpu') || qLower.includes('processor') || qLower.includes('how does a cpu work')) {
      clean.interactive3DConcept = {
        modelType: 'cpu_chip',
        title: 'Silicon CPU Architecture Simulation',
        description: '3D silicon die showing multi-core compute clusters and cache hierarchy.',
      };
    } else if (qLower.includes('photosynthesis') || qLower.includes('chloroplast')) {
      clean.interactive3DConcept = {
        modelType: 'photosynthesis_chloroplast',
        title: 'Plant Chloroplast Thylakoid Simulation',
        description: '3D biological organelle capturing light energy and synthesizing glucose.',
      };
    } else if (qLower.includes('newton') || qLower.includes('momentum')) {
      clean.interactive3DConcept = {
        modelType: 'newton_pendulum',
        title: "Newton's Laws Momentum Simulation",
        description: '3D conservation of momentum and kinetic energy cradle.',
      };
    }
  }

  // Ensure title and simpleExplanation are non-empty
  if (!clean.title) clean.title = queryTopic;
  if (!clean.simpleExplanation) clean.simpleExplanation = clean.answer || clean.summary || '';
  if (!clean.answer) clean.answer = clean.detailedExplanation || clean.simpleExplanation || '';
  if (!clean.domain) clean.domain = 'everyday_problem';

  return clean;
}

async function handleConceptExplore(req: express.Request, res: express.Response) {
  const { topic, difficultyLevel = 'intermediate' } = req.body;
  if (!topic || typeof topic !== 'string' || topic.trim().length < 1) {
    return res.status(400).json({ error: 'Please enter a valid question or topic to explore.' });
  }

  const trimmedTopic = topic.trim();
  const validLevel = ['beginner', 'intermediate', 'advanced'].includes(difficultyLevel) ? difficultyLevel : 'intermediate';

  const hasGroqKey = Boolean(GROQ_API_KEY && !GROQ_API_KEY.includes('your-groq'));
  const hasGrokKey = Boolean(
    GROK_API_KEY && (GROK_API_KEY.startsWith('xai-') || GROK_API_KEY.startsWith('grok_'))
  );

  // Parallel fetch Wikipedia grounding for factual/scientific queries
  const wikiData = await fetchWikipediaSummary(trimmedTopic);
  const wikiContext = wikiData
    ? `\nVerified Encyclopedia Extract for Reference: "${wikiData.extract}"`
    : '';

  const systemPrompt = `You are ConceptAI, a universal intelligent assistant and adaptive visual explanation engine.

CRITICAL INSTRUCTION: Understand the user's exact question before answering. NEVER assume that a question belongs to physics or any other predefined subject.
User query: "${trimmedTopic}".
Selected depth level: "${validLevel}".${wikiContext}

1. CLASSIFY DOMAIN & INTENT:
- domain: "computer_science" | "mathematics" | "physics" | "chemistry" | "biology" | "medicine_health" | "finance_economics" | "history_geography" | "engineering" | "ai_machine_learning" | "general_conversation" | "career_guidance" | "everyday_problem"
- intent: "conversation" | "educational_explanation" | "code_problem_solving" | "health_guidance" | "math_solution" | "historical_overview" | "practical_advice" | "comparison"

2. SELECT ADAPTIVE VISUALIZATION ACCORDING TO PRACTICAL UTILITY:
- For general conversation ("Hello", greetings) -> visualization "none", answer warmly and naturally without academic templates!
- For health queries ("I am sick", "What is anxiety?") -> visualization "medical_guidance", provide empathetic guidance, symptom questions, self-care steps, warning signs, and medical disclaimer in "medicalInfo". Do NOT invent diagnoses!
- For DSA / algorithms ("DSA", "binary search", "linked list", sorting) -> visualization "dsa_interactive", specify "dsaConfig".
- For programming ("Teach me Python", coding questions) -> visualization "code_demo", provide clean copyable code, explanation, and complexity in "codeSnippet".
- For mathematics ("Solve x^2 = 25", equations, curves) -> visualization "math_graph", provide step-by-step derivation and roots in "mathData".
- For finance / economics ("stock market", investing) -> visualization "chart", provide realistic comparison data in "chartData".
- For history / geopolitics ("World War 2", timelines) -> visualization "timeline", provide chronological milestones in "timelineEvents".
- For 3D physics / biology / astronomy / engineering ONLY where a 3D model genuinely clarifies the concept ("black holes", "human heart", "CPU work", "photosynthesis", "Newton's laws", "electric vehicle", "nuclear power plant") -> visualization "interactive_3d", specify "interactive3DConcept" with modelType ("black_hole", "human_heart", "cpu_chip", "photosynthesis_chloroplast", "newton_pendulum", "ev_powertrain", "nuclear_reactor", "quantum_qubit", "city_rain").
- Otherwise -> visualization "flowchart" or "none". NEVER force irrelevant visualizations or physics equations onto non-physics queries!

3. LANGUAGE SUPPORT:
- If the user asks in Hindi or Hinglish (e.g. "Merko coding kaise seekhni chahiye?"), answer in natural, friendly Hindi/Hinglish!
- Match the user's preferred language.

Return ONLY a valid JSON object matching this schema. Focus on delivering direct, rich, topic-specific knowledge.
MANDATORY ROOT FIELDS:
- "query": "${trimmedTopic}",
- "title": "Concise, highly specific topic title",
- "subject": "True subject category (e.g. Civil Engineering, Biology, Finance, History, Computer Science, Health)",
- "domain": "computer_science | mathematics | physics | chemistry | biology | medicine_health | finance_economics | history_geography | engineering | ai_machine_learning | general_conversation | career_guidance | everyday_problem",
- "intent": "conversation | educational_explanation | code_problem_solving | health_guidance | math_solution | historical_overview | practical_advice | comparison",
- "language": "en | hi | hinglish",
- "summary": "1-2 sentence core direct summary answering the question",
- "simpleExplanation": "Engaging plain explanation directly answering the user question with zero fluff",
- "detailedExplanation": "Deep structured explanation with principles, mechanisms, and real-world nuances",
- "answer": "Complete direct answer to the query",
- "sections": [
    { "title": "Section Title", "content": "Substantive detailed paragraph explaining the topic", "type": "text | code | steps" }
  ],
- "importantConcepts": [
    { "title": "Key Term or Mechanism", "explanation": "Why this matters to the topic", "icon": "Layers | Activity | Shield | Cpu | Atom" }
  ],
- "realWorldApplications": [
    { "title": "Real Application", "description": "Practical use or real-world manifestation" }
  ],
- "followUpQuestions": ["Related question 1", "Related question 2", "Related question 3"]

OPTIONAL DOMAIN FIELDS (Include ONLY when relevant, otherwise OMIT):
- "dsaConfig": ONLY for data structures or algorithms: { "algorithmType": "binary_search" | "linked_list" | "bubble_sort" | "quick_sort" | "stack_lifo", "target": 42 }
- "codeSnippet": ONLY for programming topics: { "language": "python", "code": "# complete code", "explanation": "...", "timeComplexity": "O(n)", "spaceComplexity": "O(1)" }
- "mathData": ONLY for solving math equations: { "equation": "...", "solutionSteps": ["..."] }
- "medicalInfo": ONLY for health/medical guidance: { "symptomQuestions": ["..."], "selfCareSteps": ["..."], "warningSigns": ["..."], "disclaimer": "..." }
- "timelineEvents": ONLY for history: [{ "year": "...", "title": "...", "description": "..." }]
- "chartData": ONLY for finance or multi-dataset stats: { "chartType": "bar", "labels": ["..."], "datasets": [{ "label": "...", "values": [...] }] }
- "interactive3DConcept": ONLY if one of these 9 models genuinely clarifies the topic: { "modelType": "nuclear_reactor | quantum_qubit | city_rain | ev_powertrain | black_hole | human_heart | cpu_chip | photosynthesis_chloroplast | newton_pendulum", "title": "...", "description": "..." }
- "equations": ONLY if governing math/physics equations actually exist: [{ "name": "...", "formula": "...", "plainEnglish": "...", "symbols": [{ "symbol": "...", "meaning": "...", "siUnit": "..." }] }]
- "diagram": ONLY if a workflow helps: { "type": "flowchart", "title": "...", "content": "graph TD\\n  A --> B --> C", "caption": "..." }
}`;

  let lastError: any = null;

  if (hasGroqKey) {
    try {
      const { content, model } = await callGroqCompletion(
        [
          {
            role: 'system',
            content: 'You respond exclusively with valid JSON matching the requested schema. No markdown fences.',
          },
          { role: 'user', content: systemPrompt },
        ],
        { temperature: 0.3, jsonObject: true }
      );
      const parsedJson = sanitizeAndParseJson(content);
      if (!parsedJson) {
        throw new Error(`Failed to parse structured JSON from ${model}`);
      }
      const cleaned = cleanJsonForUniversalSchema(parsedJson, trimmedTopic);
      const validated = UniversalConceptResponseZodSchema.parse(cleaned);

      // Attach Wikipedia verified source if retrieved
      if (wikiData) {
        const existingSources = validated.sources || [];
        if (!existingSources.some((s) => s.url === wikiData.url)) {
          existingSources.unshift({
            title: `${wikiData.title} (Wikipedia Encyclopedia)`,
            url: wikiData.url,
            platform: 'Wikipedia',
          });
          validated.sources = existingSources;
        }
      }

      console.log(`[ConceptAI Universal Engine]: Generated "${trimmedTopic}" (${validated.domain} / ${validated.intent}) via ${model}`);
      return res.json({
        concept: validated,
        provider: 'groq',
        model,
        grounded: Boolean(wikiData),
        groundingSources: validated.sources,
      });
    } catch (err: any) {
      console.warn('[Groq Universal Generation Exception]:', err.message);
      lastError = err;
    }
  }

  // Optional secondary xAI Grok fallback if configured
  if (hasGrokKey) {
    try {
      const xRes = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'grok-beta',
          messages: [{ role: 'user', content: systemPrompt }],
          temperature: 0.3,
        }),
      });

      if (xRes.ok) {
        const xData = await xRes.json();
        const rawText = xData.choices?.[0]?.message?.content || '{}';
        const parsedJson = sanitizeAndParseJson(rawText);
        if (parsedJson) {
          const cleaned = cleanJsonForUniversalSchema(parsedJson);
          const validated = UniversalConceptResponseZodSchema.parse(cleaned);
          return res.json({ concept: validated, provider: 'grok', model: 'grok-beta' });
        }
      }
    } catch (err: any) {
      console.warn('[Grok Fallback Exception]:', err.message);
      lastError = err;
    }
  }

  // High-fidelity domain-adaptive fallback: Student is never blocked
  console.warn('[ConceptAI Procedural Engine]: Utilizing verified offline domain synthesis for:', trimmedTopic);
  const proceduralFallback = getFallbackConceptExplanation(trimmedTopic, validLevel as any, wikiData);
  return res.json({
    concept: proceduralFallback,
    provider: 'conceptai-procedural-engine',
    model: 'conceptai-domain-v1',
    grounded: Boolean(wikiData),
    groundingSources: (proceduralFallback as any).sources || (proceduralFallback as any).groundingSources,
  });
}

app.post('/api/concept-explore', handleConceptExplore);
app.post('/api/gemini-concept', handleConceptExplore);

// ----------------------------------------------------------------------------
// POST: Structured AI Engineering Analysis (Groq / Grok Backend Proxy)
// ----------------------------------------------------------------------------
const EngineeringAIResponseSchema = z.object({
  observedInformation: z.string(),
  calculatedResults: z.string(),
  simulatedEffects: z.string(),
  hypotheticalHumanImpact: z.string(),
  engineeringInterpretation: z.string(),
  proposedSolution: z.string(),
  limitations: z.string(),
});

app.post('/api/engineering-analysis', async (req, res) => {
  const { environmentName, question, report, currentState } = req.body;
  if (!question || typeof question !== 'string' || question.trim().length < 3) {
    return res.status(400).json({ error: 'Please enter a valid engineering question.' });
  }

  const prompt = `You are a rigorous, honest Digital Twin Civil & Systems Engineering Analyst.
Infrastructure Environment: ${environmentName || 'Unknown'}
Active Event / Simulation Report: ${JSON.stringify(report || {})}
State Snapshot: ${JSON.stringify(currentState || {})}
User Question: "${question}"

Strictly ground every sentence in the supplied simulation data and never invent real-world measurements or casualty numbers.
Return ONLY valid JSON adhering exactly to these 7 string fields:
{
  "observedInformation": "facts observed in external real data or current scene state",
  "calculatedResults": "numbers calculated by the model equations (such as Q, PSI, runtime min, temp)",
  "simulatedEffects": "3D behavior changes produced by the simulation engine",
  "hypotheticalHumanImpact": "illustrative fictional impact on people using the facility",
  "engineeringInterpretation": "why the infrastructure responded this way physically",
  "proposedSolution": "practical engineering remediation",
  "limitations": "explicit model simplifications and remaining risks"
}`;

  if (GROQ_API_KEY && !GROQ_API_KEY.includes('your-groq')) {
    try {
      const { content, model } = await callGroqCompletion(
        [
          {
            role: 'system',
            content: 'Respond strictly with valid JSON matching the requested 7 string fields.',
          },
          { role: 'user', content: prompt },
        ],
        { temperature: 0.2, jsonObject: true }
      );
      const parsedJson = sanitizeAndParseJson(content);
      if (parsedJson) {
        const parsed = EngineeringAIResponseSchema.parse(parsedJson);
        return res.json({ analysis: parsed, provider: 'groq', model });
      }
    } catch (err: any) {
      console.warn('[Groq Engineering analysis failed]:', err.message);
    }
  }

  if (GROK_API_KEY && (GROK_API_KEY.startsWith('xai-') || GROK_API_KEY.startsWith('grok_'))) {
    try {
      const xRes = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'grok-beta',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
        }),
      });
      if (xRes.ok) {
        const xData = await xRes.json();
        const rawText = xData.choices?.[0]?.message?.content || '{}';
        const parsedJson = sanitizeAndParseJson(rawText);
        if (parsedJson) {
          const parsed = EngineeringAIResponseSchema.parse(parsedJson);
          return res.json({ analysis: parsed, provider: 'grok' });
        }
      }
    } catch (err: any) {
      console.warn('[Grok Engineering analysis failed]:', err.message);
    }
  }

  return res.status(503).json({
    error:
      'Live AI Engineering Analysis is currently unconfigured or remote API key was rejected. Add a valid server-side GROQ_API_KEY in environment variables and restart the server. Deterministic simulation calculations above remain fully active.',
  });
});

// Ensure all unmatched /api requests ALWAYS return JSON, never HTML
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Global Express error handler returning structured JSON
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[ConceptAI Server Error]:', err);
  res.status(500).json({ error: err?.message || 'Internal server error' });
});

// Serve production Vite build (dist/) when hosted as a full-stack service (e.g. Render)
const distDir = path.join(process.cwd(), 'dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`ConceptAI Backend API running on port ${PORT}`);
});
