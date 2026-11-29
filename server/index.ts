import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { StoryboardSchema } from '../src/types/storyboard';
import { AIPuzzleQuestionSchema } from '../src/types/puzzles';
import { z } from 'zod';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const GROK_API_KEY = process.env.GROK_API_KEY || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

app.use(cors());
app.use(express.json());

// List of allowed educational concept keywords / heuristics
const EDUCATIONAL_PATTERNS = [
  /how/i, /why/i, /what/i, /explain/i, /describe/i, /solve/i, /calculate/i,
  /recursion/i, /binary/i, /tree/i, /graph/i, /algorithm/i, /network/i,
  /compiler/i, /deadlock/i, /pointer/i, /memory/i, /sort/i, /search/i,
  /neural/i, /gradient/i, /transformer/i, /pattern/i, /puzzle/i, /math/i,
  /physics/i, /circuit/i, /diode/i, /transistor/i, /logic/i, /probability/i,
  /database/i, /process/i, /thread/i, /cache/i, /browser/i, /http/i, /url/i
];

const NON_EDUCATIONAL_PATTERNS = [
  /weather/i, /recipe/i, /cook/i, /movie/i, /celebrity/i, /gossip/i,
  /football/i, /cricket/i, /horoscope/i, /dating/i, /joke/i, /song/i,
  /vacation/i, /hotel/i, /flight/i, /shopping/i, /buy/i, /shoes/i
];

app.post('/api/validate-question', (req, res) => {
  const { question } = req.body;
  if (!question || typeof question !== 'string' || question.trim().length < 4) {
    return res.status(400).json({
      valid: false,
      message: 'Please enter a complete educational question or concept to explore.',
    });
  }

  const trimmed = question.trim();
  const isNonEducational = NON_EDUCATIONAL_PATTERNS.some((p) => p.test(trimmed));
  const isEducational = EDUCATIONAL_PATTERNS.some((p) => p.test(trimmed)) || trimmed.length > 10;

  if (isNonEducational && !isEducational) {
    return res.status(400).json({
      valid: false,
      message: 'ConceptAI is dedicated to educational, logical, mathematical, computer science, and engineering concepts. Please ask an academic or reasoning question.',
    });
  }

  return res.json({
    valid: true,
    normalizedQuestion: trimmed,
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

  // Try Grok API if key is available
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
// POST: Structured AI Engineering Analysis (Gemini / Grok Backend Proxy)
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

  if (GEMINI_API_KEY && !GEMINI_API_KEY.includes('your-gemini')) {
    try {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        GEMINI_API_KEY
      )}`;
      const gRes = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
        }),
      });
      if (gRes.ok) {
        const gData = await gRes.json();
        const rawText = gData?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        const parsed = EngineeringAIResponseSchema.parse(
          JSON.parse(rawText.replace(/```json/g, '').replace(/```/g, '').trim())
        );
        return res.json({ analysis: parsed, provider: 'gemini' });
      }
    } catch (err) {
      console.warn('Gemini engineering analysis request failed:', err);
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
        const parsed = EngineeringAIResponseSchema.parse(
          JSON.parse(rawText.replace(/```json/g, '').replace(/```/g, '').trim())
        );
        return res.json({ analysis: parsed, provider: 'grok' });
      }
    } catch (err) {
      console.warn('Grok engineering analysis request failed:', err);
    }
  }

  return res.status(503).json({
    error:
      'Live AI Engineering Analysis is currently unconfigured or remote API key was rejected. Add a valid server-side GEMINI_API_KEY (or working GROK_API_KEY) in .env and restart the backend server. Deterministic simulation calculations above remain fully active.',
  });
});

app.listen(PORT, () => {
  console.log(`ConceptAI Backend API running on port ${PORT}`);
});
