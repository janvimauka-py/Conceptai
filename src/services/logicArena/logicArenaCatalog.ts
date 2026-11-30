import { DifficultyLevel, PuzzleCategory } from '../../types/puzzles';

export type ArenaDifficulty = 'advanced' | 'expert' | 'master';

export const ARENA_DIFFICULTIES: Array<{
  id: ArenaDifficulty;
  label: string;
  badgeColor: string;
  description: string;
}> = [
  {
    id: 'advanced',
    label: 'Advanced',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
    description: 'Multi-step 3D interactive reasoning with visual guidance',
  },
  {
    id: 'expert',
    label: 'Expert',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    description: 'Higher system constraints, coupled variables & tighter limits',
  },
  {
    id: 'master',
    label: 'Master Challenge',
    badgeColor: 'bg-violet-100 text-violet-900 border-violet-300',
    description: 'Competition-grade logic synthesis, hidden traps & optimization',
  },
];

export function mapArenaToProgressDifficulty(d: ArenaDifficulty): DifficultyLevel {
  if (d === 'advanced') return 'easy';
  if (d === 'expert') return 'medium';
  return 'hard';
}

export type ArenaCategoryId =
  | 'puzzle_master'
  | 'maze_challenge'
  | 'pattern_detective'
  | 'circuit_breaker'
  | 'mystery_detective'
  | 'strategy_arena'
  | 'spatial_intelligence'
  | 'math_intelligence'
  | 'observation_lab'
  | 'code_logic'
  | 'critical_thinking'
  | 'escape_room'
  | 'disaster_mission'
  | 'quantum_lab'
  | 'cyber_heist'
  | 'time_traveler'
  | 'space_rescue';

export type ClassicWorldId = 'clock_3d' | 'market_3d' | 'real_life_3d';

export type ActiveArenaGameId = ArenaCategoryId | ClassicWorldId;

export interface ArenaGameMeta {
  id: ArenaCategoryId;
  order: number;
  title: string;
  subtitle: string;
  environmentName: string;
  isNew?: boolean;
  accentGradient: string;
  glowColor: string;
  iconName: string;
  progressCategory: PuzzleCategory;
  skillsTrained: string[];
  coachTopic: string;
}

export const LOGIC_ARENA_17_GAMES: ArenaGameMeta[] = [
  {
    id: 'puzzle_master',
    order: 1,
    title: 'Puzzle Master',
    subtitle: 'Interactive 3D puzzle room with moving glowing tiles, bridges & rotating lock cubes.',
    environmentName: 'Luminous Vault Chamber',
    accentGradient: 'from-blue-600 to-indigo-600',
    glowColor: '#3B82F6',
    iconName: 'Puzzle',
    progressCategory: 'logical_puzzles',
    skillsTrained: ['Invariant Parity', 'Tile Sliding', 'State Planning'],
    coachTopic: 'Sliding tile invariants, parity constraints, and shortest state-space search',
  },
  {
    id: 'maze_challenge',
    order: 2,
    title: 'Maze Challenge',
    subtitle: 'Navigate a glowing multi-gate 3D labyrinth avoiding shifting barriers & dead-end traps.',
    environmentName: 'Cybernetic Labyrinth',
    accentGradient: 'from-cyan-600 to-blue-600',
    glowColor: '#06B6D4',
    iconName: 'Compass',
    progressCategory: 'spatial_reasoning',
    skillsTrained: ['Pathfinding', 'BFS Optimization', 'Spatial Memory'],
    coachTopic: 'Shortest pathfinding heuristics and obstacle state prediction in 3D mazes',
  },
  {
    id: 'pattern_detective',
    order: 3,
    title: 'Pattern Detective',
    subtitle: 'Decode shimmering 3D holographic matrix projections & nonlinear progressions.',
    environmentName: 'Holographic Pattern Vault',
    accentGradient: 'from-violet-600 to-purple-600',
    glowColor: '#8B5CF6',
    iconName: 'Sparkles',
    progressCategory: 'number_patterns',
    skillsTrained: ['Sequence Rules', '2nd-Order Differences', 'Matrix Symmetry'],
    coachTopic: 'Finite differences, geometric progressions, and holographic matrix transformations',
  },
  {
    id: 'circuit_breaker',
    order: 4,
    title: 'Circuit Breaker',
    subtitle: 'Route 3D current through logic gates (AND, OR, XOR, NOT) & breakers to power the core.',
    environmentName: 'Power Switchgear Bay',
    accentGradient: 'from-amber-500 to-orange-600',
    glowColor: '#F59E0B',
    iconName: 'Zap',
    progressCategory: 'algorithmic_thinking',
    skillsTrained: ['Boolean Algebra', 'Gate Synthesis', 'Current Routing'],
    coachTopic: 'Digital logic gates AND, OR, XOR, NAND and short-circuit fault isolation',
  },
  {
    id: 'mystery_detective',
    order: 5,
    title: 'Mystery Detective',
    subtitle: 'Inspect 3D crime/laboratory evidence markers, timestamps & alibi matrices to catch the culprit.',
    environmentName: '3D Forensics Study',
    accentGradient: 'from-rose-600 to-pink-600',
    glowColor: '#E11D48',
    iconName: 'Search',
    progressCategory: 'verbal_reasoning',
    skillsTrained: ['Contradiction Elimination', 'Timeline Proof', 'Alibi Verification'],
    coachTopic: 'Deductive logic tables, contradiction detection, and formal constraint elimination',
  },
  {
    id: 'strategy_arena',
    order: 6,
    title: 'Strategy Arena',
    subtitle: 'Outsmart the AI on a 3D tactical board using minimax capture & resource allocation.',
    environmentName: 'Tactical Holo-Board',
    accentGradient: 'from-emerald-600 to-teal-600',
    glowColor: '#10B981',
    iconName: 'Swords',
    progressCategory: 'logical_puzzles',
    skillsTrained: ['Game Theory', 'Lookahead Depth', 'Territory Control'],
    coachTopic: 'Zero-sum game theory, Nash equilibrium, and nim-sum winning strategy',
  },
  {
    id: 'spatial_intelligence',
    order: 7,
    title: 'Spatial Intelligence',
    subtitle: 'Mentally rotate 3D polycube assemblies, unfold nets & align multi-axis dice faces.',
    environmentName: 'Zero-G Geometry Lab',
    accentGradient: 'from-sky-500 to-indigo-600',
    glowColor: '#0EA5E9',
    iconName: 'Box',
    progressCategory: 'spatial_reasoning',
    skillsTrained: ['3D Mental Rotation', 'Cube Net Folding', 'Mirror Projection'],
    coachTopic: 'Orthogonal 3D rotation matrices, cube net face adjacency, and chirality',
  },
  {
    id: 'math_intelligence',
    order: 8,
    title: 'Math Intelligence',
    subtitle: 'Balance 3D beam scales, solve cylinder fluid volumes & cryptarithmetic equations.',
    environmentName: '3D Archimedean Balance Lab',
    accentGradient: 'from-indigo-600 to-blue-700',
    glowColor: '#4F46E5',
    iconName: 'Scale',
    progressCategory: 'mathematical_logic',
    skillsTrained: ['Torque Equilibrium', 'Ratio Modeling', 'Algebraic Systems'],
    coachTopic: 'Static torque balance equations, volumetric ratios, and modular arithmetic',
  },
  {
    id: 'observation_lab',
    order: 9,
    title: 'Observation Lab',
    subtitle: 'Examine high-detail 3D laboratory rooms & spot subtle anomaly shifts before time runs out.',
    environmentName: 'Micro-Anomaly Observatory',
    accentGradient: 'from-teal-500 to-cyan-600',
    glowColor: '#14B8A6',
    iconName: 'Eye',
    progressCategory: 'spatial_reasoning',
    skillsTrained: ['Visual Scanning', 'Change Detection', 'Attentional Focus'],
    coachTopic: 'Systematic quadrant scanning and invariant feature comparison for visual anomalies',
  },
  {
    id: 'code_logic',
    order: 10,
    title: 'Code Logic',
    subtitle: 'Debug live 3D execution pipelines, dry-run loop traces & decode ABC modular ciphers.',
    environmentName: '3D Compiler Pipeline',
    accentGradient: 'from-slate-700 to-indigo-700',
    glowColor: '#6366F1',
    iconName: 'Code2',
    progressCategory: 'algorithmic_thinking',
    skillsTrained: ['Dry-Run Tracing', 'Modular Ciphers', 'Loop Invariants'],
    coachTopic: 'Loop invariants, Caesar/modular letter-shift ciphers, and recursion stack tracing',
  },
  {
    id: 'critical_thinking',
    order: 11,
    title: 'Critical Thinking',
    subtitle: 'Audit real-world 3D crisis trade-offs, separate true causality & counter logical fallacies.',
    environmentName: 'Decision Command Theater',
    accentGradient: 'from-amber-600 to-red-600',
    glowColor: '#D97706',
    iconName: 'Lightbulb',
    progressCategory: 'verbal_reasoning',
    skillsTrained: ['Causal Inference', 'Bias Detection', 'Risk Triage'],
    coachTopic: 'Confounding variables, Bayesian base-rate fallacy, and structured critical thinking',
  },
  {
    id: 'escape_room',
    order: 12,
    title: 'Escape The Room',
    subtitle: 'Combine 3D room clues—laser mirrors, keypad ciphers & pressure plates—to unlock the vault.',
    environmentName: 'Chronos Escape Chamber',
    accentGradient: 'from-fuchsia-600 to-purple-700',
    glowColor: '#C026D3',
    iconName: 'KeyRound',
    progressCategory: 'logical_puzzles',
    skillsTrained: ['Multi-Clue Synthesis', 'Combinatorial Locks', 'Systems Deduction'],
    coachTopic: 'Constraint satisfaction and multi-clue deduction pipelines in escape room puzzles',
  },
  {
    id: 'disaster_mission',
    order: 13,
    title: 'Disaster Mission',
    subtitle: 'Route 3D rescue helicopters & supply convoys under flood & bridge collapse constraints.',
    environmentName: 'Flooded Sector Command',
    isNew: true,
    accentGradient: 'from-red-600 to-orange-600',
    glowColor: '#DC2626',
    iconName: 'ShieldAlert',
    progressCategory: 'algorithmic_thinking',
    skillsTrained: ['Network Flow', 'Capacity Routing', 'Emergency Triage'],
    coachTopic: 'Max-flow evacuation routing and bottleneck scheduling during infrastructure disasters',
  },
  {
    id: 'quantum_lab',
    order: 14,
    title: 'Quantum Lab',
    subtitle: 'Apply X, H & CNOT gates to 3D Bloch sphere qubits & observe superposition interference.',
    environmentName: 'Cryogenic Qubit Chamber',
    isNew: true,
    accentGradient: 'from-cyan-500 to-violet-600',
    glowColor: '#7C3AED',
    iconName: 'Atom',
    progressCategory: 'mathematical_logic',
    skillsTrained: ['Bloch Rotations', 'Superposition', 'Bell Entanglement'],
    coachTopic: 'Single-qubit Pauli-X, Hadamard H gates, and Bloch sphere state vectors',
  },
  {
    id: 'cyber_heist',
    order: 15,
    title: 'Cyber Heist',
    subtitle: 'Trace 3D encrypted server packets, patch firewall ports & decrypt RSA-style key locks.',
    environmentName: '3D Cyber Defense Vault',
    isNew: true,
    accentGradient: 'from-emerald-500 to-cyan-700',
    glowColor: '#059669',
    iconName: 'ShieldCheck',
    progressCategory: 'algorithmic_thinking',
    skillsTrained: ['Packet Filtering', 'Modular Exponentiation', 'Zero-Trust Routing'],
    coachTopic: 'Public-key modular arithmetic, firewall rule precedence, and hash verification',
  },
  {
    id: 'time_traveler',
    order: 16,
    title: 'Time Traveler',
    subtitle: 'Align 3D causal timeline portals & resolve temporal paradoxes without breaking history.',
    environmentName: 'Temporal Rift Observatory',
    isNew: true,
    accentGradient: 'from-indigo-500 to-fuchsia-600',
    glowColor: '#9333EA',
    iconName: 'Hourglass',
    progressCategory: 'logical_puzzles',
    skillsTrained: ['Causal DAG Order', 'Temporal Consistency', 'Topological Sort'],
    coachTopic: 'Directed acyclic causal graphs (DAGs) and topological dependency ordering',
  },
  {
    id: 'space_rescue',
    order: 17,
    title: 'Space Rescue',
    subtitle: 'Compute orbital delta-V burns, manage O2 reserves & rescue stranded 3D lunar shuttles.',
    environmentName: 'Orbital Rescue Corridor',
    isNew: true,
    accentGradient: 'from-blue-700 to-slate-900',
    glowColor: '#2563EB',
    iconName: 'Rocket',
    progressCategory: 'mathematical_logic',
    skillsTrained: ['Orbital Transfer', 'Oxygen Budget', 'Thrust Vectors'],
    coachTopic: 'Hohmann orbital transfer timing, propellant mass budget, and life-support reserve math',
  },
];

export const CLASSIC_3D_WORLDS: Array<{
  id: ClassicWorldId;
  title: string;
  badge: string;
  subtitle: string;
  gradient: string;
  progressCategory: PuzzleCategory;
  coachTopic: string;
}> = [
  {
    id: 'clock_3d',
    title: '3D Clock Logic Studio',
    badge: '6 Scenes • Interactive Hands',
    subtitle: 'Rotate hour & minute hands across Tower Clock, School, Railway Station, Airport Lounge, Luxury Store & Study.',
    gradient: 'from-sky-600 to-blue-700',
    progressCategory: 'mathematical_logic',
    coachTopic: 'Clock hand relative angular velocity (5.5 deg/min), mirror time 11:60 subtraction, and gain/loss',
  },
  {
    id: 'market_3d',
    title: 'Indian 3D Marketplace & SI/CI Lab',
    badge: '5 Shops • Finance 3D Bars',
    subtitle: 'Visit Kirana, Electronics, Clothing, Fruit & Bookstore counters. Master Profit/Loss, GST, Simple & Compound Interest.',
    gradient: 'from-emerald-600 to-teal-700',
    progressCategory: 'mathematical_logic',
    coachTopic: 'Indian Rupee retail profit/loss margin, GST billing, Simple Interest PTR/100, and Compound Interest',
  },
  {
    id: 'real_life_3d',
    title: 'Real-Life 3D Problem Solving',
    badge: '8 Environments • Live Agents',
    subtitle: 'Manage Hospital ER, Restaurant, City Traffic, Airport Terminal, Bank Queue, Classroom, Grocery & Railway Station.',
    gradient: 'from-violet-600 to-indigo-700',
    progressCategory: 'logical_puzzles',
    coachTopic: 'Operations research queuing theory, triage scheduling, and dynamic capacity allocation',
  },
];
