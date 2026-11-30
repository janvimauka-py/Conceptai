import { ArenaCategoryId, ArenaDifficulty } from './logicArenaCatalog';

// Seeded PRNG (Mulberry32) so a scenario seed produces deterministic consistent 3D objects, clues & solution
export function createSeededRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickOne<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

export function randInt(min: number, max: number, rng: () => number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Persistent session scenario history per game so New Scenario / Play Again avoids repeating recent themes
const recentThemeHistory = new Map<string, string[]>();

export function pickFreshTheme<T extends { id: string }>(
  gameId: ArenaCategoryId | string,
  themes: T[],
  rng: () => number
): T {
  const key = String(gameId);
  const history = recentThemeHistory.get(key) || [];
  const unseen = themes.filter((t) => !history.includes(t.id));
  const pool = unseen.length > 0 ? unseen : themes.filter((t) => t.id !== history[0]);
  const chosen = pickOne(pool.length > 0 ? pool : themes, rng);
  const nextHistory = [chosen.id, ...history.filter((id) => id !== chosen.id)].slice(
    0,
    Math.max(1, themes.length - 1)
  );
  recentThemeHistory.set(key, nextHistory);
  return chosen;
}

export interface EnvironmentVisualTheme {
  id: string;
  name: string;
  skyColor: string;
  floorColor: string;
  wallColor: string;
  accentColor: string;
  fogColor: string;
  ambientIntensity: number;
}

// ============================================================================
// GAME 1: PUZZLE MASTER — 6 Architectural 3D Worlds + Guaranteed Solvable Generator
// ============================================================================
export const PUZZLE_MASTER_THEMES: EnvironmentVisualTheme[] = [
  { id: 'ancient_temple', name: 'Ancient Sun Temple Sanctuary', skyColor: '#1E140A', floorColor: '#78350F', wallColor: '#92400E', accentColor: '#F59E0B', fogColor: '#271A0E', ambientIntensity: 0.85 },
  { id: 'underground_lab', name: 'Futuristic Underground Laboratory', skyColor: '#071526', floorColor: '#0F172A', wallColor: '#1E293B', accentColor: '#38BDF8', fogColor: '#0B1D33', ambientIntensity: 0.9 },
  { id: 'crystal_chamber', name: 'Floating Crystal Chamber', skyColor: '#150B2E', floorColor: '#1E1B4B', wallColor: '#312E81', accentColor: '#C084FC', fogColor: '#1E123B', ambientIntensity: 0.95 },
  { id: 'abandoned_facility', name: 'Abandoned Cryo Research Facility', skyColor: '#0E1C22', floorColor: '#1F2937', wallColor: '#374151', accentColor: '#2DD4BF', fogColor: '#13262E', ambientIntensity: 0.85 },
  { id: 'mechanical_city', name: 'Mechanical Clockwork Vault', skyColor: '#1C130C', floorColor: '#292524', wallColor: '#44403C', accentColor: '#FB923C', fogColor: '#261A12', ambientIntensity: 0.85 },
  { id: 'space_station', name: 'Orbital Core Lock Station', skyColor: '#040814', floorColor: '#0F172A', wallColor: '#1E293B', accentColor: '#60A5FA', fogColor: '#070F24', ambientIntensity: 0.95 },
];

export interface PuzzleMasterScenario {
  seed: number;
  theme: EnvironmentVisualTheme;
  initialTiles: boolean[];
  solutionMoves: number[];
  parMoves: number;
  objectiveText: string;
  hints: string[];
}

function toggleLightsOut(grid: boolean[], idx: number): boolean[] {
  const next = [...grid];
  const r = Math.floor(idx / 3);
  const c = idx % 3;
  for (const [dr, dc] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
      next[nr * 3 + nc] = !next[nr * 3 + nc];
    }
  }
  return next;
}

export function generatePuzzleMasterScenario(seed: number, difficulty: ArenaDifficulty): PuzzleMasterScenario {
  const rng = createSeededRng(seed);
  const theme = pickFreshTheme('puzzle_master', PUZZLE_MASTER_THEMES, rng);
  const moveCount = difficulty === 'advanced' ? 2 : difficulty === 'expert' ? 3 : 4;
  // Reverse-generate from ALL-ON target so solution is 100% mathematically guaranteed!
  const chosenMoves = shuffleWithRng([0, 1, 2, 3, 4, 5, 6, 7, 8], rng).slice(0, moveCount);
  let board = Array(9).fill(true);
  for (const m of chosenMoves) {
    board = toggleLightsOut(board, m);
  }
  if (board.every(Boolean)) {
    board = toggleLightsOut(board, 4);
    chosenMoves.push(4);
  }
  return {
    seed,
    theme,
    initialTiles: board,
    solutionMoves: chosenMoves,
    parMoves: chosenMoves.length,
    objectiveText: `Explore ${theme.name}: energize all 9 3D bridge lock plates to lower the Vault Gate (solvable in ${chosenMoves.length} toggle moves).`,
    hints: [
      `Clicking any 3D plate flips itself and orthogonal neighbors; order does not matter.`,
      `Try starting with tile #${chosenMoves[0] + 1} (${Math.floor(chosenMoves[0] / 3) + 1},${(chosenMoves[0] % 3) + 1}).`,
    ],
  };
}

// ============================================================================
// GAME 2: MAZE CHALLENGE — 6 Worlds + BFS-Guaranteed Dynamic 7x7 Labyrinth w/ Keycard Gate
// ============================================================================
export const MAZE_THEMES: EnvironmentVisualTheme[] = [
  { id: 'maze_facility', name: 'Underground Bio-Research Maze', skyColor: '#071422', floorColor: '#0F172A', wallColor: '#1E3A5F', accentColor: '#38BDF8', fogColor: '#091B2E', ambientIntensity: 0.9 },
  { id: 'maze_forest', name: 'Ancient Emerald Hedge Labyrinth', skyColor: '#081C15', floorColor: '#1B4332', wallColor: '#2D6A4F', accentColor: '#4ADE80', fogColor: '#0C281E', ambientIntensity: 0.9 },
  { id: 'maze_tunnels', name: 'Neon Cyber-City Underpass', skyColor: '#120824', floorColor: '#1E1B4B', wallColor: '#4338CA', accentColor: '#22D3EE', fogColor: '#180E33', ambientIntensity: 0.95 },
  { id: 'maze_castle', name: 'Stone Fortress Courtyard Maze', skyColor: '#1C1917', floorColor: '#292524', wallColor: '#57534E', accentColor: '#F59E0B', fogColor: '#26221E', ambientIntensity: 0.85 },
  { id: 'maze_station', name: 'Orbital Zero-G Bulkhead Maze', skyColor: '#020617', floorColor: '#0F172A', wallColor: '#334155', accentColor: '#818CF8', fogColor: '#060D21', ambientIntensity: 0.95 },
  { id: 'maze_metro', name: 'Abandoned Subterranean Metro', skyColor: '#111827', floorColor: '#1F2937', wallColor: '#4B5563', accentColor: '#FB923C', fogColor: '#18202C', ambientIntensity: 0.85 },
];

export interface MazeChallengeScenario {
  seed: number;
  theme: EnvironmentVisualTheme;
  size: number;
  walls: boolean[][];
  start: [number, number];
  keyPos: [number, number];
  goal: [number, number];
  hazardPos: [number, number];
  optimalSteps: number;
  objectiveText: string;
  hints: string[];
}

function bfsDistance(walls: boolean[][], from: [number, number], to: [number, number]): number {
  const n = walls.length;
  const seen = Array.from({ length: n }, () => Array(n).fill(false));
  const queue: Array<[number, number, number]> = [[from[0], from[1], 0]];
  seen[from[0]][from[1]] = true;
  while (queue.length > 0) {
    const [r, c, d] = queue.shift()!;
    if (r === to[0] && c === to[1]) return d;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !walls[nr][nc] && !seen[nr][nc]) {
        seen[nr][nc] = true;
        queue.push([nr, nc, d + 1]);
      }
    }
  }
  return -1;
}

export function generateMazeScenario(seed: number, difficulty: ArenaDifficulty): MazeChallengeScenario {
  const rng = createSeededRng(seed);
  const theme = pickFreshTheme('maze_challenge', MAZE_THEMES, rng);
  const size = 7;
  const wallDensity = difficulty === 'advanced' ? 0.25 : difficulty === 'expert' ? 0.31 : 0.36;

  // Attempt random obstacle layouts verified by BFS from start -> key -> goal
  for (let attempt = 0; attempt < 40; attempt++) {
    const walls = Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (_, c) => {
        if ((r === 0 && c === 0) || (r === 6 && c === 6) || (r === 2 && c === 4) || (r === 4 && c === 2)) {
          return false;
        }
        return rng() < wallDensity;
      })
    );
    const keyPos: [number, number] = attempt % 2 === 0 ? [2, 4] : [4, 2];
    const d1 = bfsDistance(walls, [0, 0], keyPos);
    const d2 = bfsDistance(walls, keyPos, [6, 6]);
    if (d1 > 0 && d2 > 0) {
      return {
        seed,
        theme,
        size,
        walls,
        start: [0, 0],
        keyPos,
        goal: [6, 6],
        hazardPos: [3, 3],
        optimalSteps: d1 + d2,
        objectiveText: `Navigate ${theme.name}: collect the glowing Access Keycard at (${keyPos[0]}, ${keyPos[1]}) to unlock the Exit Portal at (6, 6).`,
        hints: [
          `Locked Exit Portal opens only after stepping onto the golden Keycard checkpoint at (${keyPos[0]}, ${keyPos[1]}).`,
          `Minimum verified shortest path is ${d1 + d2} steps.`,
        ],
      };
    }
  }

  // Deterministic guaranteed fallback corridor
  const safeWalls = Array.from({ length: size }, () => Array(size).fill(false));
  safeWalls[1][1] = true;
  safeWalls[1][2] = true;
  safeWalls[3][1] = true;
  safeWalls[3][4] = true;
  safeWalls[5][3] = true;
  return {
    seed,
    theme,
    size,
    walls: safeWalls,
    start: [0, 0],
    keyPos: [2, 4],
    goal: [6, 6],
    hazardPos: [3, 3],
    optimalSteps: 12,
    objectiveText: `Navigate ${theme.name}: collect the Access Keycard at (2, 4) to unlock the Exit Portal at (6, 6).`,
    hints: ['Reach (2, 4) first, then proceed to (6, 6).'],
  };
}

// ============================================================================
// GAME 3: PATTERN DETECTIVE — Dynamic Holographic Sequence Generator
// ============================================================================
export interface PatternScenario {
  seed: number;
  title: string;
  environmentName: string;
  accentColor: string;
  sequence: number[];
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
}

export function generatePatternScenario(seed: number, difficulty: ArenaDifficulty): PatternScenario {
  const rng = createSeededRng(seed);
  const labs = [
    { name: 'Orbital Hologram Deck', color: '#8B5CF6' },
    { name: 'Spectral Prism Vault', color: '#06B6D4' },
    { name: 'Neural Lattice Chamber', color: '#3B82F6' },
    { name: 'Harmonic Resonance Dome', color: '#EC4899' },
  ];
  const lab = pickFreshTheme('pattern_detective', labs.map((l, i) => ({ id: `pat_${i}`, ...l })), rng);

  let seq: number[] = [];
  let ans = 0;
  let expl = '';
  let hint = '';

  if (difficulty === 'advanced') {
    const a = randInt(2, 7, rng);
    const d0 = randInt(2, 5, rng);
    const step = randInt(2, 4, rng);
    seq = [a];
    for (let i = 0; i < 4; i++) seq.push(seq[seq.length - 1] + d0 + i * step);
    ans = seq[seq.length - 1] + d0 + 4 * step;
    expl = `Successive differences grow linearly by +${step} each step (${d0}, ${d0 + step}, ${d0 + 2 * step}, ${d0 + 3 * step} -> +${d0 + 4 * step}). Next = ${seq[seq.length - 1]} + ${d0 + 4 * step} = ${ans}.`;
    hint = 'Subtract each consecutive prism height to find the constant second-order difference.';
  } else if (difficulty === 'expert') {
    const start = randInt(1, 4, rng);
    seq = Array.from({ length: 5 }, (_, k) => {
      const n = start + k;
      return n * n + n;
    });
    const nextN = start + 5;
    ans = nextN * nextN + nextN;
    expl = `Each 3D hologram equals n(n + 1) starting at n=${start}: next is ${nextN} × ${nextN + 1} = ${ans}.`;
    hint = `Compare each term against nearby square numbers n² + n starting around n=${start}.`;
  } else {
    const base = randInt(2, 5, rng);
    seq = [base];
    for (let i = 1; i < 5; i++) {
      seq.push(seq[i - 1] * 2 + (i % 2 === 1 ? 1 : -1));
    }
    ans = seq[4] * 2 + 1;
    expl = `Recursive harmonic rule: a(n) = 2 × a(n-1) ± 1 (alternating +1, -1, +1, -1 -> next +1). ${seq[4]} × 2 + 1 = ${ans}.`;
    hint = 'Double the previous value and test an alternating +1 / -1 offset.';
  }

  const distractors = new Set<number>([ans]);
  while (distractors.size < 4) {
    const delta = pickOne([-6, -4, -2, 2, 4, 6, 8], rng);
    if (ans + delta > 0) distractors.add(ans + delta);
  }
  return {
    seed,
    title: `${lab.name} — Frequency Lock`,
    environmentName: lab.name,
    accentColor: lab.color,
    sequence: seq,
    options: shuffleWithRng(Array.from(distractors).map(String), rng),
    correctAnswer: String(ans),
    explanation: expl,
    hints: [hint],
  };
}

// ============================================================================
// GAME 4: CIRCUIT BREAKER — 6 Real-World Interactive Switchgear Labs
// ============================================================================
export const CIRCUIT_THEMES = [
  { id: 'hospital_backup', name: 'Hospital ICU Backup Switchgear', targetDevice: 'ICU Ventilator Bus', color: '#EF4444' },
  { id: 'smart_home', name: 'Smart Home Microgrid Controller', targetDevice: 'Solar Inverter Core', color: '#10B981' },
  { id: 'airport_lights', name: 'Airport Runway Beacon Array', targetDevice: 'ILS Approach Lights', color: '#0EA5E9' },
  { id: 'university_grid', name: 'University Substation Relay', targetDevice: 'Quantum Compute Wing', color: '#6366F1' },
  { id: 'factory_auto', name: 'Industrial Robotics Safety Interlock', targetDevice: '6-Axis Assembly Line', color: '#F59E0B' },
  { id: 'emergency_mgmt', name: 'Emergency Flood Pump Switchboard', targetDevice: 'High-Head Sump Pumps', color: '#06B6D4' },
];

export interface CircuitBreakerScenario {
  seed: number;
  theme: typeof CIRCUIT_THEMES[number];
  gateExprLabel: string;
  evaluate: (a: boolean, b: boolean, c: boolean) => boolean;
  initialSwitches: [boolean, boolean, boolean];
  targetHint: string;
  explanation: string;
}

export function generateCircuitScenario(seed: number, difficulty: ArenaDifficulty): CircuitBreakerScenario {
  const rng = createSeededRng(seed);
  const theme = pickFreshTheme('circuit_breaker', CIRCUIT_THEMES, rng);

  if (difficulty === 'advanced') {
    const mode = rng() < 0.5;
    if (mode) {
      return {
        seed,
        theme,
        gateExprLabel: '(A AND B) OR C  — AND Safety Interlock: NOT(A AND NOT(C))',
        evaluate: (a, b, c) => (a && b) || c ? !(a && !c) : false,
        initialSwitches: [true, false, false],
        targetHint: 'Keep Switch C energized (ON) to feed the OR branch and keep safety latch closed.',
        explanation: 'Setting C = ON satisfies ((A AND B) OR C) = 1 AND disables the fault branch (A AND NOT C) = 0, energizing the target bus cleanly.',
      };
    }
    return {
      seed,
      theme,
      gateExprLabel: '(A OR B) AND C',
      evaluate: (a, b, c) => (a || b) && c,
      initialSwitches: [false, false, false],
      targetHint: 'Toggle Switch C = ON and at least one primary feeder (A or B) = ON.',
      explanation: 'The AND gate requires C = 1 while the OR gate requires A = 1 or B = 1.',
    };
  }

  if (difficulty === 'expert') {
    return {
      seed,
      theme,
      gateExprLabel: '(A XOR B) AND C',
      evaluate: (a, b, c) => (a !== b) && c,
      initialSwitches: [true, true, false],
      targetHint: 'XOR outputs HIGH only when Switch A and Switch B are in OPPOSITE states.',
      explanation: 'Flip either A or B so A ≠ B (XOR = 1), and energize Switch C = ON so AND reaches 1.',
    };
  }

  return {
    seed,
    theme,
    gateExprLabel: '(A XOR B) AND (B XOR C)  [All-Unique Parity Lock]',
    evaluate: (a, b, c) => (a !== b) && (b !== c),
    initialSwitches: [true, true, true],
    targetHint: 'Switch B must differ from BOTH A and C (alternating 1-0-1 or 0-1-0)!',
    explanation: 'Only alternating states [ON, OFF, ON] or [OFF, ON, OFF] satisfy (A ≠ B) AND (B ≠ C).',
  };
}

// ============================================================================
// GAME 5: MYSTERY DETECTIVE — Realistic Cases + Rigged Human Suspects/Witnesses + Contradictions
// ============================================================================
export interface DetectiveCaseCharacter {
  id: string;
  name: string;
  role: string;
  roleType: 'doctor' | 'engineer' | 'technician' | 'teacher' | 'worker' | 'resident' | 'responder';
  locationLabel: string;
  position: [number, number, number];
  dialogue: string;
  alibiClaim: string;
  isCulprit: boolean;
}

export interface DetectiveEvidenceObject {
  id: string;
  name: string;
  locationLabel: string;
  position: [number, number, number];
  findingText: string;
}

export interface MysteryCaseScenario {
  seed: number;
  title: string;
  environmentName: string;
  floorColor: string;
  wallColor: string;
  summary: string;
  characters: DetectiveCaseCharacter[];
  evidence: DetectiveEvidenceObject[];
  culpritName: string;
  explanation: string;
  hints: string[];
}

export function generateMysteryScenario(seed: number, difficulty: ArenaDifficulty): MysteryCaseScenario {
  const rng = createSeededRng(seed);
  const templates = [
    {
      id: 'uni_proto',
      title: 'The Missing Cryo-Chip Prototype',
      environmentName: 'University Robotics Laboratory',
      floorColor: '#1E293B',
      wallColor: '#334155',
      summary: 'A quantum neural-chip vanished from Vault Bench #2 between 19:00 and 19:20. Interview the 3 suspects in 3D and inspect the CCTV + Badge Scanner.',
      suspects: [
        { name: 'Dr. Meera Sen', role: 'Lead Lab Scientist', roleType: 'doctor' as const },
        { name: 'Prof. Vikram Rao', role: 'Visiting Hardware Chair', roleType: 'teacher' as const },
        { name: 'Aryan Verma', role: 'Night Lab Technician', roleType: 'technician' as const },
      ],
      evLabels: ['Security CCTV Monitor', 'Keycard Badge Terminal', 'Vault Locker Bench'],
    },
    {
      id: 'museum_gem',
      title: 'Midnight Gallery Artifact Breach',
      environmentName: 'National Science Museum Vault',
      floorColor: '#27173A',
      wallColor: '#3B0764',
      summary: 'An astrolabe lens went missing after closing alarm chirp at 22:15. Inspect the museum security log, laser console, and question all staff.',
      suspects: [
        { name: 'Curator Ananya', role: 'Senior Exhibit Curator', roleType: 'teacher' as const },
        { name: 'Guard Devansh', role: 'Night Security Officer', roleType: 'responder' as const },
        { name: 'Restorer Kabir', role: 'Conservation Engineer', roleType: 'engineer' as const },
      ],
      evLabels: ['Laser Grid Console', 'East Wing CCTV Screen', 'Exhibit Display Pedestal'],
    },
    {
      id: 'smart_ctrl',
      title: 'Grid Override in Control Center',
      environmentName: 'Smart City Operations Room',
      floorColor: '#0F172A',
      wallColor: '#1E3A8A',
      summary: 'Unauthorized feeder reroute tripped Sector 4 substations at 14:40. Inspect server terminal logs and question the 3 operators on duty.',
      suspects: [
        { name: 'Elena Rostova', role: 'SCADA Grid Analyst', roleType: 'engineer' as const },
        { name: 'Marcus Vance', role: 'Shift Operations Chief', roleType: 'worker' as const },
        { name: 'Rohan Nair', role: 'Telemetry Specialist', roleType: 'technician' as const },
      ],
      evLabels: ['SCADA Terminal Console', 'Room Entry Biometric Log', 'Wall CCTV Screen'],
    },
    {
      id: 'corp_docs',
      title: 'Missing Patent Blueprints',
      environmentName: 'Corporate R&D Executive Floor',
      floorColor: '#1F2937',
      wallColor: '#374151',
      summary: 'Encrypted battery patent blueprints disappeared before the 09:00 audit. Find which single suspect lied against physical CCTV & badge timestamps.',
      suspects: [
        { name: 'Director Sonia', role: 'R&D Executive', roleType: 'resident' as const },
        { name: 'Engineer Tarun', role: 'Battery Architect', roleType: 'engineer' as const },
        { name: 'Auditor Neha', role: 'Compliance Inspector', roleType: 'teacher' as const },
      ],
      evLabels: ['Biometric Printer Log', 'Corridor CCTV Feed', 'Encrypted Blueprint Safe'],
    },
  ];

  const tmpl = pickFreshTheme('mystery_detective', templates, rng);
  const culpritIdx = randInt(0, 2, rng);
  const culprit = tmpl.suspects[culpritIdx];
  const innocent1 = tmpl.suspects[(culpritIdx + 1) % 3];
  const innocent2 = tmpl.suspects[(culpritIdx + 2) % 3];
  const faultMinute = randInt(10, 48, rng);
  const culpritCode = `BADGE-#${randInt(402, 899, rng)}`;

  const charPositions: Array<[number, number, number]> = [
    [-2.4, 0, -0.6],
    [0.0, 0, -1.6],
    [2.4, 0, -0.6],
  ];

  const chars: DetectiveCaseCharacter[] = tmpl.suspects.map((s, idx) => {
    const isC = idx === culpritIdx;
    return {
      id: `det_char_${idx}`,
      name: s.name,
      role: s.role,
      roleType: s.roleType,
      locationLabel: idx === 0 ? 'Left Console' : idx === 1 ? 'Evidence Desk' : 'Vault Door',
      position: charPositions[idx],
      isCulprit: isC,
      dialogue: isC
        ? `"I never stepped near the Vault all evening — I stayed outside in the North Corridor until 20:${faultMinute}."`
        : idx === (culpritIdx + 1) % 3
        ? `"I saw ${culprit.name} hurry past the ${tmpl.evLabels[2]} carrying a metallic folder around ${faultMinute} minutes past the hour!"`
        : `"My biometric key never left the desk; check ${culpritCode} on the ${tmpl.evLabels[1]} — it belongs to ${culprit.name}."`,
      alibiClaim: isC
        ? `Claims stayed outside Vault until :${faultMinute}`
        : `Confirmed elsewhere during incident`,
    };
  });

  // Lead Detective NPC standing at front-left
  chars.push({
    id: 'det_lead',
    name: 'Detective Aarav (You)',
    role: 'Lead Investigator',
    roleType: 'responder',
    locationLabel: 'Entry Threshold',
    position: [-2.8, 0, 1.8],
    isCulprit: false,
    dialogue:
      difficulty === 'master'
        ? '"Master Case: Check ALL 3 physical evidence stations first and catch which suspect contradicts timestamp & badge telemetry."'
        : '"Click every suspect to interview them AND inspect the CCTV / Badge Console to spot the contradiction!"',
    alibiClaim: 'Investigating scene',
  });

  const evidence: DetectiveEvidenceObject[] = [
    {
      id: 'ev_cctv',
      name: tmpl.evLabels[0],
      locationLabel: 'Back Wall Monitor',
      position: [-1.4, 0, -2.6],
      findingText: `CCTV Timestamp :${faultMinute} shows ${culprit.name} entering the restricted Vault alone while ${innocent1.name} was visible on Lobby Camera.`,
    },
    {
      id: 'ev_badge',
      name: tmpl.evLabels[1],
      locationLabel: 'Right Security Pillar',
      position: [2.9, 0, 1.1],
      findingText: `Access Scanner registered ${culpritCode} (${culprit.name}) unlocking the inner latch at :${faultMinute - 2}. (${innocent2.name}'s card stayed docked.)`,
    },
    {
      id: 'ev_object',
      name: tmpl.evLabels[2],
      locationLabel: 'Center Table',
      position: [0, 0, 0.8],
      findingText: `Physical residue & thermal scan match the gloves worn by ${culprit.name} at the center table.`,
    },
  ];

  return {
    seed,
    title: tmpl.title,
    environmentName: tmpl.environmentName,
    floorColor: tmpl.floorColor,
    wallColor: tmpl.wallColor,
    summary: tmpl.summary,
    characters: chars,
    evidence,
    culpritName: culprit.name,
    explanation: `Contradiction proven: ${culprit.name} claimed to be outside in the corridor, yet both ${tmpl.evLabels[0]} and ${tmpl.evLabels[1]} (${culpritCode}) place ${culprit.name} inside the vault at :${faultMinute}.`,
    hints: [
      `Inspect the ${tmpl.evLabels[0]} and ${tmpl.evLabels[1]} inside the 3D room, then compare against each suspect's alibi.`,
    ],
  };
}
