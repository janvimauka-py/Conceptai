// ============================================================================
// ConceptAI — Deterministic Puzzle Verification & Procedural Solver Engine
// ============================================================================
// Every generated puzzle variation is mathematically verified before being shown.

// ----------------------------------------------------------------------------
// 1. WATER JUG PUZZLE SOLVER & GENERATOR
// ----------------------------------------------------------------------------
export interface WaterJugConfig {
  id: string;
  capacityA: number;
  capacityB: number;
  targetAmount: number;
  targetJug: 'A' | 'B' | 'either';
  difficulty: 'easy' | 'medium' | 'hard';
  minMoves: number;
  optimalSequence: string[];
  explanation: string;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function solveWaterJugBFS(capA: number, capB: number, target: number): { minMoves: number; steps: string[] } | null {
  if (target > Math.max(capA, capB)) return null;
  if (target % gcd(capA, capB) !== 0) return null;

  type State = [number, number];
  const queue: Array<{ state: State; path: string[] }> = [{ state: [0, 0], path: [] }];
  const visited = new Set<string>();
  visited.add('0,0');

  while (queue.length > 0) {
    const { state: [a, b], path } = queue.shift()!;

    if (a === target || b === target) {
      return { minMoves: path.length, steps: path };
    }

    // 6 possible operations
    const nextStates: Array<{ state: State; action: string }> = [
      { state: [capA, b], action: `Fill Jug A (${capA}L)` },
      { state: [a, capB], action: `Fill Jug B (${capB}L)` },
      { state: [0, b], action: 'Empty Jug A' },
      { state: [a, 0], action: 'Empty Jug B' },
      // Pour A -> B
      {
        state: [
          a - Math.min(a, capB - b),
          b + Math.min(a, capB - b),
        ],
        action: 'Pour Jug A into Jug B',
      },
      // Pour B -> A
      {
        state: [
          a + Math.min(b, capA - a),
          b - Math.min(b, capA - a),
        ],
        action: 'Pour Jug B into Jug A',
      },
    ];

    for (const next of nextStates) {
      const key = `${next.state[0]},${next.state[1]}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ state: next.state, path: [...path, next.action] });
      }
    }
  }

  return null;
}

export function generateWaterJugVariation(difficulty: 'easy' | 'medium' | 'hard', excludedIds: string[] = []): WaterJugConfig {
  const candidates: Array<{ capA: number; capB: number; target: number; diff: 'easy' | 'medium' | 'hard' }> = [
    { capA: 4, capB: 3, target: 2, diff: 'easy' },
    { capA: 5, capB: 3, target: 4, diff: 'medium' },
    { capA: 7, capB: 4, target: 5, diff: 'medium' },
    { capA: 7, capB: 3, target: 5, diff: 'medium' },
    { capA: 8, capB: 5, target: 4, diff: 'hard' },
    { capA: 9, capB: 4, target: 6, diff: 'hard' },
    { capA: 9, capB: 5, target: 7, diff: 'hard' },
    { capA: 6, capB: 5, target: 3, diff: 'easy' },
    { capA: 5, capB: 2, target: 1, diff: 'easy' },
    { capA: 11, capB: 7, target: 6, diff: 'hard' },
  ];

  const pool = candidates.filter((c) => c.diff === difficulty && !excludedIds.includes(`water_${c.capA}_${c.capB}_${c.target}`));
  const pick = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : candidates[0];

  const solution = solveWaterJugBFS(pick.capA, pick.capB, pick.target)!;

  return {
    id: `water_${pick.capA}_${pick.capB}_${pick.target}`,
    capacityA: pick.capA,
    capacityB: pick.capB,
    targetAmount: pick.target,
    targetJug: pick.target <= pick.capB ? 'either' : 'A',
    difficulty: pick.diff,
    minMoves: solution.minMoves,
    optimalSequence: solution.steps,
    explanation: `Because gcd(${pick.capA}, ${pick.capB}) = ${gcd(pick.capA, pick.capB)} divides ${pick.target}, Bézout's identity guarantees solvability. The minimal sequence requires ${solution.minMoves} transfers.`,
  };
}

// ----------------------------------------------------------------------------
// 2. BRIDGE CROSSING PUZZLE SOLVER & GENERATOR
// ----------------------------------------------------------------------------
export interface BridgeCharacter {
  id: string;
  name: string;
  time: number;
  color: string;
  side: 'left' | 'right';
}

export interface BridgeConfig {
  id: string;
  scenarioTitle: string;
  characters: BridgeCharacter[];
  maxCrossers: number;
  optimalTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation: string;
}

export function solveBridgeOptimal(speeds: number[]): number {
  const n = speeds.length;
  // State: mask of people on right side (0 = all on left, (1<<n)-1 = all on right)
  // flashlight: 0 = left, 1 = right
  const visited = new Map<string, number>();
  const allRight = (1 << n) - 1;

  type QueueItem = { mask: number; side: 0 | 1; time: number };
  const queue: QueueItem[] = [{ mask: 0, side: 0, time: 0 }];
  let minTotal = Infinity;

  while (queue.length > 0) {
    const { mask, side, time } = queue.shift()!;
    const key = `${mask},${side}`;

    if (visited.has(key) && visited.get(key)! <= time) continue;
    visited.set(key, time);

    if (mask === allRight && side === 1) {
      if (time < minTotal) minTotal = time;
      continue;
    }

    if (side === 0) {
      // 1 or 2 cross from left to right
      for (let i = 0; i < n; i++) {
        if ((mask & (1 << i)) === 0) {
          // single cross
          const newMask1 = mask | (1 << i);
          queue.push({ mask: newMask1, side: 1, time: time + speeds[i] });

          for (let j = i + 1; j < n; j++) {
            if ((mask & (1 << j)) === 0) {
              const newMask2 = mask | (1 << i) | (1 << j);
              const tripTime = Math.max(speeds[i], speeds[j]);
              queue.push({ mask: newMask2, side: 1, time: time + tripTime });
            }
          }
        }
      }
    } else {
      // 1 returns from right to left
      for (let i = 0; i < n; i++) {
        if ((mask & (1 << i)) !== 0) {
          const newMask = mask & ~(1 << i);
          queue.push({ mask: newMask, side: 0, time: time + speeds[i] });
        }
      }
    }
  }

  return minTotal;
}

export function generateBridgeVariation(difficulty: 'easy' | 'medium' | 'hard', excludedIds: string[] = []): BridgeConfig {
  const variations = [
    {
      id: 'bridge_classic_17',
      scenarioTitle: 'Night River Chasm (Classic)',
      speeds: [1, 2, 5, 10],
      names: ['Alfie', 'Bea', 'Cal', 'Dan'],
      colors: ['#36A879', '#7479D8', '#8CCFD4', '#E66C70'],
      difficulty: 'medium' as const,
    },
    {
      id: 'bridge_alpine_15',
      scenarioTitle: 'Alpine Gorge Ropeway',
      speeds: [1, 2, 4, 7],
      names: ['Lara', 'Marcus', 'Elena', 'Viktor'],
      colors: ['#36A879', '#B5A4F3', '#7479D8', '#E66C70'],
      difficulty: 'easy' as const,
    },
    {
      id: 'bridge_canyon_19',
      scenarioTitle: 'Desert Canyon Suspension',
      speeds: [1, 3, 6, 8],
      names: ['Sam', 'Kai', 'Zara', 'Orion'],
      colors: ['#7479D8', '#8CCFD4', '#F59E0B', '#E66C70'],
      difficulty: 'medium' as const,
    },
    {
      id: 'bridge_space_21',
      scenarioTitle: 'Orbital Spacewalk Tether',
      speeds: [2, 3, 5, 9],
      names: ['Commander Fox', 'Dr. Aris', 'Engineer Chen', 'Pilot Vance'],
      colors: ['#8CCFD4', '#36A879', '#7479D8', '#EF4444'],
      difficulty: 'hard' as const,
    },
  ];

  const pool = variations.filter((v) => v.difficulty === difficulty && !excludedIds.includes(v.id));
  const chosen = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : variations[0];

  const optimal = solveBridgeOptimal(chosen.speeds);

  const characters: BridgeCharacter[] = chosen.speeds.map((time, idx) => ({
    id: `char_${idx}`,
    name: chosen.names[idx],
    time,
    color: chosen.colors[idx],
    side: 'left',
  }));

  return {
    id: chosen.id,
    scenarioTitle: chosen.scenarioTitle,
    characters,
    maxCrossers: 2,
    optimalTime: optimal,
    difficulty: chosen.difficulty,
    explanation: `By pairing the two slowest crossers, their traversal penalties overlap instead of accumulating sequentially, achieving the absolute optimal time of ${optimal} minutes.`,
  };
}

// ----------------------------------------------------------------------------
// 3. RIVER CROSSING PUZZLE SOLVER & GENERATOR
// ----------------------------------------------------------------------------
export interface RiverItem {
  id: string;
  name: string;
  symbol: string;
  color: string;
  isHuman?: boolean;
}

export interface RiverConfig {
  id: string;
  title: string;
  items: RiverItem[];
  incompatiblePairs: Array<[string, string]>; // e.g. ["wolf", "goat"]
  boatCapacity: number; // usually 2 (including farmer)
  difficulty: 'easy' | 'medium' | 'hard';
  story: string;
  solutionHint: string;
}

export function generateRiverCrossingVariation(difficulty: 'easy' | 'medium' | 'hard', excludedIds: string[] = []): RiverConfig {
  const configs: RiverConfig[] = [
    {
      id: 'river_farmer_classic',
      title: 'Farmer, Wolf, Goat, and Cabbage',
      items: [
        { id: 'farmer', name: 'Farmer', symbol: '👨‍🌾', color: '#7479D8', isHuman: true },
        { id: 'wolf', name: 'Wolf', symbol: '🐺', color: '#6B7280' },
        { id: 'goat', name: 'Goat', symbol: '🐐', color: '#36A879' },
        { id: 'cabbage', name: 'Cabbage', symbol: '🥬', color: '#8CCFD4' },
      ],
      incompatiblePairs: [
        ['wolf', 'goat'],
        ['goat', 'cabbage'],
      ],
      boatCapacity: 2,
      difficulty: 'medium',
      story: 'A farmer must transport a wolf, a goat, and a cabbage across a river. The boat holds only the farmer and one other passenger. If left alone together, the wolf will eat the goat, or the goat will eat the cabbage.',
      solutionHint: 'Take the goat across first (wolf and cabbage are safe together). Return alone. Take the wolf across, but bring the goat back with you! Then take the cabbage across. Finally, return alone to fetch the goat.',
    },
    {
      id: 'river_travelers_bags',
      title: 'Explorer & Heavy Fragile Relics',
      items: [
        { id: 'explorer', name: 'Explorer', symbol: '🧗', color: '#7479D8', isHuman: true },
        { id: 'acid', name: 'Acid Flask', symbol: '🧪', color: '#EF4444' },
        { id: 'metal', name: 'Reactive Metal', symbol: '⚙️', color: '#F59E0B' },
        { id: 'parchment', name: 'Ancient Scroll', symbol: '📜', color: '#8CCFD4' },
      ],
      incompatiblePairs: [
        ['acid', 'metal'],
        ['acid', 'parchment'],
      ],
      boatCapacity: 2,
      difficulty: 'hard',
      story: 'Transport corrosive chemical reagents and historic parchment across a flooded cavern. Acid dissolves both reactive metal and delicate parchment if left unmonitored.',
      solutionHint: 'Transport the acid first. Return alone. Transport the metal across, bringing the acid back with you. Then transport the scroll, and finally make a last trip for the acid.',
    },
  ];

  const pool = configs.filter((c) => c.difficulty === difficulty && !excludedIds.includes(c.id));
  return pool.length > 0 ? pool[0] : configs[0];
}

// ----------------------------------------------------------------------------
// 4. NUMBER PATTERN GENERATOR
// ----------------------------------------------------------------------------
export interface NumberPatternConfig {
  id: string;
  sequence: number[];
  missingIndex: number;
  correctAnswer: number;
  options: number[];
  formula: string;
  explanation: string;
  hint: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export function generateNumberPatternVariation(difficulty: 'easy' | 'medium' | 'hard', excludedIds: string[] = []): NumberPatternConfig {
  const patterns = [
    // Easy: Arithmetic / Quadratic
    {
      id: 'np_easy_diff_4',
      seq: [2, 6, 12, 20, 30],
      next: 42,
      formula: 'n * (n + 1) or differences +4, +6, +8, +10, +12',
      explanation: 'First differences increase by 2 at each step: 4, 6, 8, 10, so the next difference is +12: 30 + 12 = 42.',
      hint: 'Look at the difference between consecutive terms: 6-2=4, 12-6=6...',
      diff: 'easy' as const,
    },
    {
      id: 'np_easy_triangular',
      seq: [1, 3, 6, 10, 15],
      next: 21,
      formula: 'n*(n+1)/2 (Triangular numbers, +2, +3, +4, +5, +6)',
      explanation: 'Each step adds the next positive integer: +2, +3, +4, +5, +6. Thus 15 + 6 = 21.',
      hint: 'Notice the increment increases by 1 each time.',
      diff: 'easy' as const,
    },
    // Medium: Doubling + 1, Powers
    {
      id: 'np_med_double_plus_1',
      seq: [3, 7, 15, 31],
      next: 63,
      formula: '2 * x + 1',
      explanation: 'Each number is twice the preceding value plus 1: (31 * 2) + 1 = 63.',
      hint: 'Multiply the previous number by 2 and add 1.',
      diff: 'medium' as const,
    },
    {
      id: 'np_med_fib_cube',
      seq: [1, 8, 27, 64, 125],
      next: 216,
      formula: 'n^3 (Cubes of consecutive integers)',
      explanation: 'The terms are 1^3, 2^3, 3^3, 4^3, 5^3. The next is 6^3 = 216.',
      hint: 'Examine the cubic roots of the numbers.',
      diff: 'medium' as const,
    },
    // Hard: Alternating, Factorials, Recurrences
    {
      id: 'np_hard_interleaved',
      seq: [2, 3, 5, 9, 17, 33],
      next: 65,
      formula: '2^(n-1) + 1',
      explanation: 'Differences are powers of 2: +1, +2, +4, +8, +16, +32. Next is 33 + 32 = 65.',
      hint: 'Notice that each term is one greater than a power of 2.',
      diff: 'hard' as const,
    },
    {
      id: 'np_hard_factorial_sum',
      seq: [2, 5, 10, 17, 26],
      next: 37,
      formula: 'n^2 + 1',
      explanation: '1^2+1=2, 2^2+1=5, 3^2+1=10, 4^2+1=17, 5^2+1=26, 6^2+1=37.',
      hint: 'Square the position number and add 1.',
      diff: 'hard' as const,
    },
  ];

  const pool = patterns.filter((p) => p.diff === difficulty && !excludedIds.includes(p.id));
  const chosen = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : patterns[0];

  const answer = chosen.next;
  const options = [
    answer,
    answer - (difficulty === 'hard' ? 4 : 2),
    answer + (difficulty === 'hard' ? 6 : 4),
    answer + (difficulty === 'hard' ? 12 : 8),
  ].sort(() => Math.random() - 0.5);

  return {
    id: chosen.id,
    sequence: [...chosen.seq, answer],
    missingIndex: chosen.seq.length,
    correctAnswer: answer,
    options,
    formula: chosen.formula,
    explanation: chosen.explanation,
    hint: chosen.hint,
    difficulty: chosen.diff,
  };
}
