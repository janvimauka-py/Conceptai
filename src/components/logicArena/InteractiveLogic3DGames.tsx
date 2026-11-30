import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import {
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Play,
  Zap,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import {
  ArenaCategoryId,
  ArenaDifficulty,
  LOGIC_ARENA_17_GAMES,
} from '../../services/logicArena/logicArenaCatalog';
import { AILogicCoachPanel } from './AILogicCoachPanel';

export type Group1GameId =
  | 'puzzle_master'
  | 'maze_challenge'
  | 'pattern_detective'
  | 'circuit_breaker'
  | 'spatial_intelligence'
  | 'math_intelligence';

interface Props {
  gameId: Group1GameId;
  difficulty: ArenaDifficulty;
  onAttemptComplete?: (correct: boolean, meta?: { hintsUsed?: number; seconds?: number }) => void;
}

// ============================================================================
// 1. PUZZLE MASTER — Interactive 3D Rotating Lock Tiles (3x3 Lights-Out Parity)
// ============================================================================
const PUZZLE_PRESETS: Record<ArenaDifficulty, Array<{ name: string; initial: boolean[]; parMoves: number; hint: string }>> = {
  advanced: [
    {
      name: 'Vault Cross-Lock Alpha',
      initial: [true, false, true, false, false, false, true, false, true],
      parMoves: 5,
      hint: 'Click center tile (index 4) first, then align corners symmetrically.',
    },
    {
      name: 'Bridge Gate Triad',
      initial: [false, true, false, true, true, true, false, true, false],
      parMoves: 1,
      hint: 'Clicking the center tile flips the entire plus (+) pattern at once!',
    },
  ],
  expert: [
    {
      name: 'Cornerstone Paradox',
      initial: [false, false, true, false, true, true, true, true, false],
      parMoves: 4,
      hint: 'Remember pressing a tile toggles itself and orthogonal neighbors; order does not matter!',
    },
    {
      name: 'Twin Ring Matrix',
      initial: [true, true, false, true, false, true, false, true, true],
      parMoves: 4,
      hint: 'Activate top-left and bottom-right corner toggles.',
    },
  ],
  master: [
    {
      name: 'Obsidian Core Cascade',
      initial: [false, true, true, true, false, false, true, false, false],
      parMoves: 5,
      hint: 'Use linear algebra mod-2 parity: toggle corners cleanly.',
    },
    {
      name: 'Sentinel Vault Lock',
      initial: [true, false, false, true, true, false, false, true, true],
      parMoves: 4,
      hint: 'Chasing lights downward from row 1 reveals the bottom-row signature.',
    },
  ],
};

function applyLightsOutMove(grid: boolean[], idx: number): boolean[] {
  const next = [...grid];
  const r = Math.floor(idx / 3);
  const c = idx % 3;
  const dirs = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
      const ni = nr * 3 + nc;
      next[ni] = !next[ni];
    }
  }
  return next;
}

const PuzzleMaster3DScene: React.FC<{
  tiles: boolean[];
  onTileClick: (idx: number) => void;
  solved: boolean;
}> = ({ tiles, onTileClick, solved }) => {
  return (
    <group position={[0, -0.2, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color="#090D16" />
      </mesh>
      {tiles.map((lit, i) => {
        const row = Math.floor(i / 3) - 1;
        const col = (i % 3) - 1;
        return (
          <group
            key={i}
            position={[col * 1.45, lit ? 0.25 : 0, row * 1.45]}
            onClick={(e) => {
              e.stopPropagation();
              onTileClick(i);
            }}
          >
            <mesh castShadow>
              <boxGeometry args={[1.15, 0.35, 1.15]} />
              <meshStandardMaterial
                color={solved ? '#10B981' : lit ? '#38BDF8' : '#334155'}
                emissive={solved ? '#10B981' : lit ? '#0284C7' : '#000000'}
                emissiveIntensity={lit || solved ? 0.55 : 0}
                metalness={0.35}
                roughness={0.3}
              />
            </mesh>
            <Text position={[0, 0.24, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.28} color="#FFFFFF" anchorX="center">
              {lit ? 'ON' : `${i + 1}`}
            </Text>
          </group>
        );
      })}
    </group>
  );
};

// ============================================================================
// 2. MAZE CHALLENGE — 3D Multi-Gate Labyrinth with Optimal Path Analysis
// ============================================================================
interface MazeScenario {
  name: string;
  walls: boolean[][]; // 5x5 true = wall
  start: [number, number];
  goal: [number, number];
  optimalSteps: number;
  hint: string;
}

const MAZE_SCENARIOS: Record<ArenaDifficulty, MazeScenario[]> = {
  advanced: [
    {
      name: 'Cyber Sector A-7',
      walls: [
        [false, true, false, false, false],
        [false, true, false, true, false],
        [false, false, false, true, false],
        [true, true, false, false, false],
        [false, false, false, true, false],
      ],
      start: [0, 0],
      goal: [4, 4],
      optimalSteps: 8,
      hint: 'Move down column 0 to row 2, cross right to col 2, drop to row 3 then east to exit.',
    },
    {
      name: 'Neon Conduit Grid',
      walls: [
        [false, false, false, true, false],
        [true, true, false, true, false],
        [false, false, false, false, false],
        [false, true, true, true, false],
        [false, false, false, false, false],
      ],
      start: [0, 0],
      goal: [4, 4],
      optimalSteps: 8,
      hint: 'Navigate via row 0 → col 2 → row 2 → col 4 straight down to [4,4].',
    },
  ],
  expert: [
    {
      name: 'Dynamic Barrier Labyrinth',
      walls: [
        [false, true, false, false, false],
        [false, false, false, true, false],
        [true, true, false, true, false],
        [false, false, false, false, true],
        [false, true, true, false, false],
      ],
      start: [0, 0],
      goal: [4, 4],
      optimalSteps: 8,
      hint: 'Use central column 2 spine to bypass row-2 & row-3 barriers.',
    },
  ],
  master: [
    {
      name: 'Quantum Mirror Maze',
      walls: [
        [false, false, true, false, false],
        [true, false, true, false, true],
        [false, false, false, false, false],
        [false, true, true, true, false],
        [false, false, false, true, false],
      ],
      start: [0, 0],
      goal: [4, 4],
      optimalSteps: 8,
      hint: 'Row 2 serves as the east-west hyper-bridge to column 4.',
    },
  ],
};

const Maze3DScene: React.FC<{
  maze: MazeScenario;
  playerPos: [number, number];
  showSolutionPath: boolean;
}> = ({ maze, playerPos, showSolutionPath }) => {
  return (
    <group position={[-2, -0.3, -2]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, -0.1, 2]}>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial color="#0F172A" />
      </mesh>
      {maze.walls.map((row, r) =>
        row.map((isWall, c) => {
          const isGoal = r === maze.goal[0] && c === maze.goal[1];
          const isPlayer = r === playerPos[0] && c === playerPos[1];
          return (
            <group key={`${r}-${c}`} position={[c, 0, r]}>
              <mesh position={[0, -0.04, 0]}>
                <boxGeometry args={[0.92, 0.08, 0.92]} />
                <meshStandardMaterial
                  color={isGoal ? '#10B981' : showSolutionPath && !isWall && c === 2 ? '#38BDF8' : '#1E293B'}
                />
              </mesh>
              {isWall && (
                <mesh position={[0, 0.45, 0]} castShadow>
                  <boxGeometry args={[0.88, 0.9, 0.88]} />
                  <meshStandardMaterial color="#475569" emissive="#1E293B" />
                </mesh>
              )}
              {isPlayer && (
                <Float speed={3} floatIntensity={0.2}>
                  <mesh position={[0, 0.45, 0]}>
                    <sphereGeometry args={[0.32, 16, 16]} />
                    <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.7} />
                  </mesh>
                </Float>
              )}
              {isGoal && (
                <mesh position={[0, 0.35, 0]}>
                  <octahedronGeometry args={[0.28]} />
                  <meshStandardMaterial color="#34D399" emissive="#10B981" emissiveIntensity={0.8} />
                </mesh>
              )}
            </group>
          );
        })
      )}
    </group>
  );
};

// ============================================================================
// 3. PATTERN DETECTIVE, 4. CIRCUIT BREAKER, 7. SPATIAL, 8. MATH
// ============================================================================
interface ChoicePuzzleItem {
  id: string;
  title: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
  visualSeed: number[];
}

const CHOICE_POOLS: Record<
  Exclude<Group1GameId, 'puzzle_master' | 'maze_challenge'>,
  Record<ArenaDifficulty, ChoicePuzzleItem[]>
> = {
  pattern_detective: {
    advanced: [
      {
        id: 'pat_adv_1',
        title: 'Triangular Hologram Progression',
        prompt: 'Glowing cubes scale in height by sequence: 3, 7, 13, 21, 31, ?. Find the next holographic tower height.',
        options: ['41', '43', '45', '39'],
        correctAnswer: '43',
        explanation: 'First differences increase linearly: +4, +6, +8, +10 → next +12. 31 + 12 = 43.',
        hints: ['Subtract each adjacent pair to inspect the 1st-order differences.'],
        visualSeed: [3, 7, 13, 21, 31],
      },
      {
        id: 'pat_adv_2',
        title: 'Dual Interleaved Matrix',
        prompt: 'Analyze the 3D prism sequence: 2, 6, 12, 20, 30, ?. Predict the missing node value.',
        options: ['40', '42', '44', '36'],
        correctAnswer: '42',
        explanation: 'Follows n(n+1): 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, 6×7=42.',
        hints: ['Look at products of consecutive integers n × (n+1).'],
        visualSeed: [2, 6, 12, 20, 30],
      },
    ],
    expert: [
      {
        id: 'pat_exp_1',
        title: 'Cubic Energy Shell Progression',
        prompt: 'Reactor nodes stabilize at n³ - n: 0, 6, 24, 60, 120, ?. Find node #6.',
        options: ['180', '210', '216', '196'],
        correctAnswer: '210',
        explanation: 'For n=6: 6³ - 6 = 216 - 6 = 210 (also second differences grow by +6).',
        hints: ['Compare each number against n³: 1, 8, 27, 64, 125, 216...'],
        visualSeed: [0, 6, 24, 60, 120],
      },
    ],
    master: [
      {
        id: 'pat_mas_1',
        title: 'Fibonacci-Shifted Vault Key',
        prompt: 'Matrix resonance follows a(n) = 2*a(n-1) + (-1)^n: 2, 5, 9, 19, 37, ?. Find next key.',
        options: ['73', '75', '71', '77'],
        correctAnswer: '75',
        explanation: 'Term transitions: ×2+1 (5), ×2-1 (9), ×2+1 (19), ×2-1 (37), ×2+1 = 75.',
        hints: ['Test multiplying the previous term by 2 and alternating +1 / -1.'],
        visualSeed: [2, 5, 9, 19, 37],
      },
    ],
  },
  circuit_breaker: {
    advanced: [
      {
        id: 'cir_adv_1',
        title: 'Primary Bus Gate Activation',
        prompt: 'Core Reactor trips unless ((A AND B) OR C) = 1 while NOT(D) = 1. Currently A=1, B=0, C=1. Which D keeps the core active?',
        options: ['D = 0', 'D = 1', 'D = High-Z', 'Any D works'],
        correctAnswer: 'D = 0',
        explanation: '(1 AND 0) OR 1 = 1, and NOT(D) requires D = 0 so both safety interlocks output HIGH (1).',
        hints: ['Evaluate inside parentheses first: (1 AND 0) = 0, then 0 OR 1 = 1.'],
        visualSeed: [1, 0, 1, 0],
      },
    ],
    expert: [
      {
        id: 'cir_exp_1',
        title: 'XOR Differential Switchgear',
        prompt: 'A safety relay opens on (A XOR B) AND (B NAND C). Given A=1 and C=1, which B energizes output = 1?',
        options: ['B = 0', 'B = 1', 'Neither B=0 nor B=1', 'Both B=0 and B=1'],
        correctAnswer: 'B = 0',
        explanation: 'With B=0: (1 XOR 0)=1 and (0 NAND 1)=1 → 1 AND 1 = 1. With B=1: (1 XOR 1)=0.',
        hints: ['XOR outputs 1 only when inputs differ.'],
        visualSeed: [1, 0, 1, 1],
      },
    ],
    master: [
      {
        id: 'cir_mas_1',
        title: 'Triple-Bus De Morgan Override',
        prompt: 'Core unlocks ONLY when NOT(A OR B) XOR (B AND C) evaluates to 1. If A=0 and C=1, which B unlocks?',
        options: ['B = 0 or B = 1 (Both!)', 'Only B = 0', 'Only B = 1', 'Impossible'],
        correctAnswer: 'B = 0 or B = 1 (Both!)',
        explanation: 'If B=0: NOT(0) XOR (0) = 1 XOR 0 = 1. If B=1: NOT(1) XOR (1) = 0 XOR 1 = 1. Both unlock!',
        hints: ['Test both B=0 and B=1 explicitly in NOT(A OR B) XOR (B AND C).'],
        visualSeed: [0, 1, 1, 1],
      },
    ],
  },
  spatial_intelligence: {
    advanced: [
      {
        id: 'spa_adv_1',
        title: 'Zero-G Opposite Cube Faces',
        prompt: 'A standard 6-faced die (opposite faces sum to 7) shows 2 on TOP and 4 on FRONT. After rolling 90° FORWARD toward you, what is on TOP?',
        options: ['3', '5', '4', '1'],
        correctAnswer: '3',
        explanation: 'Opposite FRONT(4) is BACK(3). Rolling 90° forward brings BACK(3) up to TOP.',
        hints: ['Remember opposite faces of a standard die sum to 7 (4 ↔ 3).'],
        visualSeed: [2, 4, 3],
      },
    ],
    expert: [
      {
        id: 'spa_exp_1',
        title: 'Dual-Axis 3D Polycube Rotation',
        prompt: 'Die starts with TOP=1, FRONT=2, RIGHT=3. Rotate 90° clockwise around the vertical Y-axis (viewed from above), then 90° forward. What is on TOP?',
        options: ['4 (opposite of 3)', '3', '5', '2'],
        correctAnswer: '4 (opposite of 3)',
        explanation: 'Clockwise top view moves RIGHT(3) → FRONT and LEFT(4) → BACK. Rolling forward sends BACK(4) to TOP.',
        hints: ['Trace where face 3 moves after clockwise yaw first.'],
        visualSeed: [1, 2, 3],
      },
    ],
    master: [
      {
        id: 'spa_mas_1',
        title: 'Unfolded Cross Net Reconstruction',
        prompt: 'A T-shaped cube net has Face X at center, Y above X, Z right of X, W below X, V below W, U left of X. Folding into a 3D cube puts which face opposite U?',
        options: ['Z', 'W', 'V', 'Y'],
        correctAnswer: 'Z',
        explanation: 'U (left flap) and Z (right flap) fold up along parallel vertical edges directly opposite one another.',
        hints: ['Keep center face X flat on the floor and fold adjacent flaps up 90°.'],
        visualSeed: [6, 1, 4],
      },
    ],
  },
  math_intelligence: {
    advanced: [
      {
        id: 'mth_adv_1',
        title: 'Archimedean Beam Torque Balance',
        prompt: 'A 3D balance scale has pivot at 0. Left arm carries 6 kg at 4 m. Where must an 8 kg brass weight sit on the right arm to balance horizontally?',
        options: ['3.0 m', '2.5 m', '4.0 m', '3.5 m'],
        correctAnswer: '3.0 m',
        explanation: 'Torque equilibrium: m₁ × d₁ = m₂ × d₂ → 6 × 4 = 8 × d₂ → d₂ = 24 / 8 = 3.0 m.',
        hints: ['Equate Left Torque (6 × 4) with Right Torque (8 × d).'],
        visualSeed: [6, 4, 8, 3],
      },
    ],
    expert: [
      {
        id: 'mth_exp_1',
        title: 'Cylindrical Tank Fluid Transfer',
        prompt: 'Cylinder A (radius 4 cm, height 9 cm) is full of coolant. If poured completely into wider Cylinder B (radius 6 cm), what height does coolant reach?',
        options: ['4.0 cm', '6.0 cm', '3.5 cm', '4.5 cm'],
        correctAnswer: '4.0 cm',
        explanation: 'Volume conserved: π r₁² h₁ = π r₂² h₂ → 16 × 9 = 36 × h₂ → 144 / 36 = 4.0 cm.',
        hints: ['Cancel π on both sides: r₁² × h₁ = r₂² × h₂.'],
        visualSeed: [4, 9, 6, 4],
      },
    ],
    master: [
      {
        id: 'mth_mas_1',
        title: 'Modular Vault Congruence',
        prompt: 'Find the smallest positive integer N such that N ≡ 3 (mod 5) AND N ≡ 4 (mod 7).',
        options: ['18', '23', '38', '11'],
        correctAnswer: '18',
        explanation: 'Candidates mod 7 + 4: 4, 11, 18. Check 18 mod 5 = 3! Smallest positive solution is 18.',
        hints: ['List numbers 4, 11, 18, 25... and check which leaves remainder 3 when divided by 5.'],
        visualSeed: [3, 5, 4, 7],
      },
    ],
  },
};

const Group1Showcase3D: React.FC<{
  gameId: Group1GameId;
  seed: number[];
  highlightSolution: boolean;
}> = ({ gameId, seed, highlightSolution }) => {
  const spinRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (spinRef.current) {
      spinRef.current.rotation.y = clock.elapsedTime * (highlightSolution ? 0.9 : 0.35);
    }
  });

  if (gameId === 'circuit_breaker') {
    return (
      <group position={[0, -0.2, 0]}>
        {['GATE A', 'GATE B', 'GATE C', 'CORE'].map((lbl, i) => {
          const active = seed[i] === 1 || (i === 3 && highlightSolution);
          return (
            <group key={lbl} position={[-2.2 + i * 1.45, 0, 0]}>
              <mesh>
                <boxGeometry args={[0.9, 0.9, 0.6]} />
                <meshStandardMaterial
                  color={active ? '#F59E0B' : '#334155'}
                  emissive={active ? '#D97706' : '#000000'}
                  emissiveIntensity={active ? 0.6 : 0}
                />
              </mesh>
              <Text position={[0, 0.75, 0]} fontSize={0.2} color="#FDE68A" anchorX="center">
                {lbl}
              </Text>
            </group>
          );
        })}
      </group>
    );
  }

  return (
    <group ref={spinRef} position={[0, -0.1, 0]}>
      {seed.slice(0, 5).map((val, i) => {
        const h = gameId === 'pattern_detective' ? Math.max(0.4, Math.min(2.6, val * 0.07)) : 1.0;
        return (
          <Float key={i} speed={1.5} floatIntensity={0.12}>
            <group position={[-2.0 + i * 1.0, 0, 0]}>
              <mesh position={[0, h * 0.5 - 0.5, 0]}>
                {gameId === 'spatial_intelligence' ? (
                  <boxGeometry args={[0.75, 0.75, 0.75]} />
                ) : gameId === 'math_intelligence' ? (
                  <cylinderGeometry args={[0.35, 0.35, h, 20]} />
                ) : (
                  <boxGeometry args={[0.62, h, 0.62]} />
                )}
                <meshStandardMaterial
                  color={highlightSolution ? '#10B981' : i % 2 === 0 ? '#6366F1' : '#38BDF8'}
                  emissive={highlightSolution ? '#10B981' : '#312E81'}
                  emissiveIntensity={highlightSolution ? 0.5 : 0.2}
                />
              </mesh>
              <Text position={[0, h - 0.2, 0]} fontSize={0.24} color="#FFFFFF" anchorX="center">
                {String(val)}
              </Text>
            </group>
          </Float>
        );
      })}
    </group>
  );
};

export const InteractiveLogic3DGames: React.FC<Props> = ({
  gameId,
  difficulty,
  onAttemptComplete,
}) => {
  const meta = useMemo(
    () => LOGIC_ARENA_17_GAMES.find((g) => g.id === (gameId as ArenaCategoryId))!,
    [gameId]
  );

  // State for Puzzle Master
  const [presetIdx, setPresetIdx] = useState(0);
  const puzzleList = PUZZLE_PRESETS[difficulty];
  const currentPreset = puzzleList[presetIdx % puzzleList.length];
  const [tiles, setTiles] = useState<boolean[]>(currentPreset.initial);
  const [moves, setMoves] = useState(0);

  // State for Maze Challenge
  const mazeList = MAZE_SCENARIOS[difficulty];
  const currentMaze = mazeList[presetIdx % mazeList.length];
  const [playerPos, setPlayerPos] = useState<[number, number]>(currentMaze.start);

  // State for Choice-based 3D games
  const [choiceIdx, setChoiceIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showVisualSolution, setShowVisualSolution] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  const choicePool =
    gameId !== 'puzzle_master' && gameId !== 'maze_challenge'
      ? CHOICE_POOLS[gameId][difficulty]
      : null;
  const activeChoice = choicePool ? choicePool[choiceIdx % choicePool.length] : null;

  const handleNewScene = () => {
    const nextP = presetIdx + 1;
    setPresetIdx(nextP);
    if (gameId === 'puzzle_master') {
      const nextPreset = puzzleList[nextP % puzzleList.length];
      setTiles(nextPreset.initial);
      setMoves(0);
    } else if (gameId === 'maze_challenge') {
      const nextMaze = mazeList[nextP % mazeList.length];
      setPlayerPos(nextMaze.start);
      setMoves(0);
    } else {
      setChoiceIdx((c) => c + 1);
    }
    setSelectedOption('');
    setSubmitted(false);
    setIsCorrect(false);
    setShowVisualSolution(false);
    setHintsUsed(0);
    startTimeRef.current = Date.now();
  };

  // Sync difficulty changes when parent toggles difficulty
  React.useEffect(() => {
    setPresetIdx(0);
    setChoiceIdx(0);
    setTiles(PUZZLE_PRESETS[difficulty][0].initial);
    setPlayerPos(MAZE_SCENARIOS[difficulty][0].start);
    setMoves(0);
    setSelectedOption('');
    setSubmitted(false);
    setIsCorrect(false);
    setShowVisualSolution(false);
    startTimeRef.current = Date.now();
  }, [gameId, difficulty]);

  const handleTileClick = (idx: number) => {
    const next = applyLightsOutMove(tiles, idx);
    setTiles(next);
    setMoves((m) => m + 1);
    const allOn = next.every(Boolean);
    if (allOn && !submitted) {
      setIsCorrect(true);
      setSubmitted(true);
      const seconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      onAttemptComplete?.(true, { hintsUsed, seconds });
    }
  };

  const handleMoveMaze = (dr: number, dc: number) => {
    const nr = playerPos[0] + dr;
    const nc = playerPos[1] + dc;
    if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5) return;
    if (currentMaze.walls[nr][nc]) return;
    setPlayerPos([nr, nc]);
    setMoves((m) => m + 1);
    if (nr === currentMaze.goal[0] && nc === currentMaze.goal[1] && !submitted) {
      setIsCorrect(true);
      setSubmitted(true);
      const seconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      onAttemptComplete?.(true, { hintsUsed, seconds });
    }
  };

  const handleChoiceSubmit = () => {
    if (!activeChoice || !selectedOption) return;
    const ok = selectedOption === activeChoice.correctAnswer;
    setIsCorrect(ok);
    setSubmitted(true);
    setShowVisualSolution(true);
    const seconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    onAttemptComplete?.(ok, { hintsUsed, seconds });
  };

  const puzzleSolved = gameId === 'puzzle_master' ? tiles.every(Boolean) : gameId === 'maze_challenge' ? (playerPos[0] === currentMaze.goal[0] && playerPos[1] === currentMaze.goal[1]) : false;

  const activePrompt =
    gameId === 'puzzle_master'
      ? `Turn all 9 3D Vault Tiles glowing CYAN ON. Clicking any tile flips itself and its orthogonal neighbors (${currentPreset.name}).`
      : gameId === 'maze_challenge'
      ? `Guide the glowing blue sphere from Start (0,0) to the Emerald Goal (4,4) inside ${currentMaze.name}.`
      : activeChoice?.prompt || meta.subtitle;

  const activeHints =
    gameId === 'puzzle_master'
      ? [currentPreset.hint]
      : gameId === 'maze_challenge'
      ? [currentMaze.hint]
      : activeChoice?.hints || [];

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>{meta.environmentName} • {difficulty.toUpperCase()}</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">{meta.title}</h2>
        </div>

        <button
          type="button"
          onClick={handleNewScene}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Scene</span>
        </button>
      </div>

      {/* Mission Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-blue-50 to-sky-50 border border-indigo-200 space-y-1">
        <p className="text-[11px] uppercase font-extrabold text-indigo-800">
          {gameId === 'puzzle_master'
            ? currentPreset.name
            : gameId === 'maze_challenge'
            ? currentMaze.name
            : activeChoice?.title}
        </p>
        <p className="text-sm font-bold text-slate-900 leading-relaxed">{activePrompt}</p>
      </div>

      {/* 3D Interactive Scene */}
      <div className="relative h-72 md:h-80 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
        <Canvas camera={{ position: [0, 4.4, 5.8], fov: 45 }}>
          <ambientLight intensity={0.9} />
          <directionalLight position={[5, 9, 6]} intensity={1.35} castShadow />
          <OrbitControls enableZoom={false} minPolarAngle={Math.PI / 5} maxPolarAngle={Math.PI / 2.2} />
          {gameId === 'puzzle_master' ? (
            <PuzzleMaster3DScene tiles={tiles} onTileClick={handleTileClick} solved={puzzleSolved} />
          ) : gameId === 'maze_challenge' ? (
            <Maze3DScene maze={currentMaze} playerPos={playerPos} showSolutionPath={showVisualSolution} />
          ) : (
            <Group1Showcase3D
              gameId={gameId}
              seed={activeChoice?.visualSeed || [1, 2, 3, 4]}
              highlightSolution={showVisualSolution}
            />
          )}
        </Canvas>

        <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-white font-bold">
          {gameId === 'puzzle_master'
            ? `Moves: ${moves} • Lit: ${tiles.filter(Boolean).length}/9 (Click 3D tiles directly!)`
            : gameId === 'maze_challenge'
            ? `Moves: ${moves} • Pos: (${playerPos[0]}, ${playerPos[1]}) → Goal (${currentMaze.goal[0]}, ${currentMaze.goal[1]})`
            : 'Drag 3D viewport to inspect angle & structure'}
        </div>

        <button
          type="button"
          onClick={() => {
            setShowVisualSolution(true);
            if (gameId === 'puzzle_master') {
              setTiles(Array(9).fill(true));
            }
          }}
          className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-emerald-600/95 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Show 3D Solution Animation</span>
        </button>
      </div>

      {/* Controls per mode */}
      {gameId === 'puzzle_master' && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-200">
          <p className="text-xs text-slate-700 font-medium">
            Click directly on any 3D tile inside the canvas OR press Reset Tile Matrix to retry par moves ({currentPreset.parMoves}).
          </p>
          <button
            type="button"
            onClick={() => {
              setTiles(currentPreset.initial);
              setMoves(0);
              setSubmitted(false);
            }}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-800 flex items-center gap-1.5"
          >
            <RotateCw className="w-3.5 h-3.5" />
            Reset 3D Tiles
          </button>
        </div>
      )}

      {gameId === 'maze_challenge' && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-200">
          <div className="grid grid-cols-3 gap-1.5 w-44">
            <div />
            <button
              type="button"
              onClick={() => handleMoveMaze(-1, 0)}
              className="py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 text-xs font-extrabold"
            >
              ↑ N
            </button>
            <div />
            <button
              type="button"
              onClick={() => handleMoveMaze(0, -1)}
              className="py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 text-xs font-extrabold"
            >
              ← W
            </button>
            <button
              type="button"
              onClick={() => handleMoveMaze(1, 0)}
              className="py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 text-xs font-extrabold"
            >
              ↓ S
            </button>
            <button
              type="button"
              onClick={() => handleMoveMaze(0, 1)}
              className="py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 text-xs font-extrabold"
            >
              → E
            </button>
          </div>
          <p className="text-xs text-slate-600 max-w-md font-medium">
            Target optimal shortest path: <b>{currentMaze.optimalSteps} steps</b>. Grey walls block movement; steer the glowing cyan sphere cleanly to the green octahedron.
          </p>
        </div>
      )}

      {activeChoice && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeChoice.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setSelectedOption(opt);
                  setSubmitted(false);
                }}
                className={`p-3.5 rounded-2xl border text-left text-xs font-bold transition-all ${
                  selectedOption === opt
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-indigo-50'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!selectedOption}
            onClick={handleChoiceSubmit}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Lock In &amp; Verify Solution</span>
          </button>
        </div>
      )}

      {(submitted || puzzleSolved) && (
        <div
          className={`rounded-2xl p-4 text-xs space-y-1 border ${
            isCorrect || puzzleSolved
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold">
            {isCorrect || puzzleSolved ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>
              {isCorrect || puzzleSolved
                ? 'Challenge Solved! Points & Streak Recorded.'
                : `Correct Solution: ${activeChoice?.correctAnswer}`}
            </span>
          </div>
          <p className="leading-relaxed">
            {activeChoice ? activeChoice.explanation : `Completed in ${moves} move(s). Click New Scene for the next challenge!`}
          </p>
        </div>
      )}

      <AILogicCoachPanel
        gameTitle={meta.title}
        activePrompt={activePrompt}
        coachTopic={meta.coachTopic}
        difficulty={difficulty}
        localHints={activeHints}
        onHintUsed={() => setHintsUsed((h) => h + 1)}
      />
    </div>
  );
};
