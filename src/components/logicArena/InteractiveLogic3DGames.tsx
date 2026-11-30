import React, { useState, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import {
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Play,
  Zap,
  RotateCw,
  Sparkles,
  Key,
} from 'lucide-react';
import {
  ArenaCategoryId,
  ArenaDifficulty,
  LOGIC_ARENA_17_GAMES,
} from '../../services/logicArena/logicArenaCatalog';
import {
  generatePuzzleMasterScenario,
  generateMazeScenario,
  generatePatternScenario,
  generateCircuitScenario,
  PuzzleMasterScenario,
  MazeChallengeScenario,
  CircuitBreakerScenario,
} from '../../services/logicArena/scenarioGeneratorEngine';
import {
  generateSpatialScenario,
  generateMathScenario,
  SpatialScenario,
  Math3DScenario,
} from '../../services/logicArena/scenarioGeneratorPart2';
import { HumanCharacterSystem } from '../digitalTwin/engine/HumanCharacterSystem';
import { HumanCharacterSpec } from '../../types/digitalTwin';
import { Arena3DViewport } from './Arena3DViewport';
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

function toggleTile(grid: boolean[], idx: number): boolean[] {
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

// ============================================================================
// 1. PUZZLE MASTER 3D WORLD
// ============================================================================
const PuzzleMasterWorld: React.FC<{
  scenario: PuzzleMasterScenario;
  tiles: boolean[];
  onTileClick: (idx: number) => void;
  solved: boolean;
}> = ({ scenario, tiles, onTileClick, solved }) => {
  const bridgeRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (bridgeRef.current) {
      const targetRot = solved ? 0 : -Math.PI / 3;
      bridgeRef.current.rotation.x = THREE.MathUtils.lerp(bridgeRef.current.rotation.x, targetRot, delta * 3);
    }
  });

  return (
    <group position={[0, -0.4, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color={scenario.theme.floorColor} roughness={0.75} />
      </mesh>
      {/* Surrounding Architectural Pillars */}
      {[[-4.2, -3.5], [4.2, -3.5], [-4.2, 3.2], [4.2, 3.2]].map(([px, pz], idx) => (
        <group key={idx} position={[px, 0, pz]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.45, 3.6, 12]} />
            <meshStandardMaterial color={scenario.theme.wallColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 3.75, 0]}>
            <octahedronGeometry args={[0.35]} />
            <meshStandardMaterial color={scenario.theme.accentColor} emissive={scenario.theme.accentColor} emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}

      {/* Physical Drawbridge & Vault Gate */}
      <group position={[0, 0.2, -4.1]}>
        <mesh position={[0, 1.8, 0]}>
          <torusGeometry args={[1.5, 0.22, 12, 32, Math.PI]} />
          <meshStandardMaterial color={solved ? '#10B981' : scenario.theme.wallColor} />
        </mesh>
        <mesh ref={bridgeRef} position={[0, 0.1, 1.1]} castShadow>
          <boxGeometry args={[2.5, 0.16, 2.0]} />
          <meshStandardMaterial color={solved ? '#10B981' : '#64748B'} emissive={solved ? '#10B981' : '#000000'} emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* 3x3 Interactive Pressure Lock Tiles */}
      {tiles.map((lit, i) => {
        const r = Math.floor(i / 3) - 1;
        const c = (i % 3) - 1;
        return (
          <group
            key={i}
            position={[c * 1.55, lit ? 0.28 : 0.08, r * 1.55 + 0.5]}
            onClick={(e) => {
              e.stopPropagation();
              onTileClick(i);
            }}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.25, 0.32, 1.25]} />
              <meshStandardMaterial
                color={solved ? '#10B981' : lit ? scenario.theme.accentColor : '#334155'}
                emissive={solved ? '#10B981' : lit ? scenario.theme.accentColor : '#000000'}
                emissiveIntensity={lit || solved ? 0.6 : 0}
                metalness={0.3}
                roughness={0.25}
              />
            </mesh>
            <Text position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.28} color="#FFFFFF" anchorX="center">
              {lit ? 'ON' : `${i + 1}`}
            </Text>
          </group>
        );
      })}
    </group>
  );
};

// ============================================================================
// 2. MAZE CHALLENGE 3D WORLD
// ============================================================================
const MazeWorld3D: React.FC<{
  scenario: MazeChallengeScenario;
  playerPos: [number, number];
  hasKey: boolean;
  onCellClick: (r: number, c: number) => void;
}> = ({ scenario, playerPos, hasKey, onCellClick }) => {
  const hazardRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (hazardRef.current) {
      hazardRef.current.rotation.y = clock.elapsedTime * 2;
      hazardRef.current.position.y = 0.55 + Math.sin(clock.elapsedTime * 2.5) * 0.15;
    }
  });
  const half = (scenario.size - 1) / 2;

  return (
    <group position={[-half, -0.4, -half]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[half, -0.05, half]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color={scenario.theme.floorColor} roughness={0.8} />
      </mesh>
      {scenario.walls.map((row, r) =>
        row.map((isWall, c) => {
          const isGoal = r === scenario.goal[0] && c === scenario.goal[1];
          const isKey = !hasKey && r === scenario.keyPos[0] && c === scenario.keyPos[1];
          const isPlayer = r === playerPos[0] && c === playerPos[1];
          return (
            <group
              key={`${r}-${c}`}
              position={[c, 0, r]}
              onClick={(e) => {
                e.stopPropagation();
                onCellClick(r, c);
              }}
            >
              <mesh position={[0, 0.02, 0]} receiveShadow>
                <boxGeometry args={[0.92, 0.08, 0.92]} />
                <meshStandardMaterial
                  color={isGoal ? (hasKey ? '#10B981' : '#EF4444') : '#1E293B'}
                />
              </mesh>
              {isWall && (
                <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.9, 1.0, 0.9]} />
                  <meshStandardMaterial color={scenario.theme.wallColor} roughness={0.5} />
                </mesh>
              )}
              {isKey && (
                <Float speed={3} floatIntensity={0.25}>
                  <mesh position={[0, 0.55, 0]}>
                    <octahedronGeometry args={[0.28]} />
                    <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.85} />
                  </mesh>
                </Float>
              )}
              {isGoal && (
                <mesh position={[0, 0.7, 0]}>
                  <torusGeometry args={[0.36, 0.08, 10, 24]} />
                  <meshStandardMaterial
                    color={hasKey ? '#34D399' : '#EF4444'}
                    emissive={hasKey ? '#10B981' : '#DC2626'}
                    emissiveIntensity={0.7}
                  />
                </mesh>
              )}
              {isPlayer && (
                <mesh position={[0, 0.45, 0]} castShadow>
                  <cylinderGeometry args={[0.24, 0.28, 0.75, 16]} />
                  <meshStandardMaterial color={scenario.theme.accentColor} emissive={scenario.theme.accentColor} emissiveIntensity={0.55} />
                </mesh>
              )}
            </group>
          );
        })
      )}
      <mesh ref={hazardRef} position={[scenario.hazardPos[1], 0.55, scenario.hazardPos[0]]}>
        <tetrahedronGeometry args={[0.26]} />
        <meshStandardMaterial color="#F43F5E" emissive="#E11D48" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};

// ============================================================================
// 4. CIRCUIT BREAKER 3D SWITCHGEAR LAB (Clickable Breakers + Engineer + Power Flow)
// ============================================================================
const CircuitBreakerWorld: React.FC<{
  scenario: CircuitBreakerScenario;
  switches: [boolean, boolean, boolean];
  onToggleSwitch: (idx: 0 | 1 | 2) => void;
  outputHigh: boolean;
}> = ({ scenario, switches, onToggleSwitch, outputHigh }) => {
  const pulseRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (pulseRef.current && outputHigh) {
      const s = 1 + Math.sin(clock.elapsedTime * 5) * 0.1;
      pulseRef.current.scale.set(s, s, s);
    }
  });

  const engineerSpec: HumanCharacterSpec[] = useMemo(
    () => [
      {
        id: 'circuit_eng',
        label: 'Lead Electrical Engineer',
        role: 'Switchgear Specialist',
        roleType: 'engineer',
        locationLabel: 'Relay Panel',
        floorIndex: 0,
        position: [-3.4, 0, 1.4],
        facingYaw: 0.75,
        status: outputHigh ? 'improved' : 'attention',
        statusLabel: outputHigh ? 'Energized' : 'Standby',
        situation: 'Inspecting breaker bus state and gate continuity.',
        affectedSystems: [scenario.theme.targetDevice],
        supportAvailable: 'Live bus voltage monitoring',
        animationMode: outputHigh ? 'assist' : 'work',
      },
    ],
    [outputHigh, scenario.theme.targetDevice]
  );

  return (
    <group position={[0, -0.6, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 20]} />
        <meshStandardMaterial color="#0F172A" roughness={0.75} />
      </mesh>
      <gridHelper args={[16, 16, '#1E293B', '#1E293B']} position={[0, 0.01, 0]} />

      {/* 3 Interactive Breaker Switch Pedestals A, B, C */}
      {(['Switch A', 'Switch B', 'Switch C'] as const).map((lbl, idx) => {
        const active = switches[idx];
        const x = -2.2 + idx * 2.2;
        return (
          <group
            key={lbl}
            position={[x, 0, 1.6]}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSwitch(idx as 0 | 1 | 2);
            }}
          >
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[1.0, 1.1, 0.85]} />
              <meshStandardMaterial color="#1E293B" metalness={0.4} />
            </mesh>
            <mesh position={[0, 1.25, active ? 0.15 : -0.15]} rotation={[active ? 0.45 : -0.45, 0, 0]} castShadow>
              <boxGeometry args={[0.25, 0.6, 0.2]} />
              <meshStandardMaterial color={active ? '#10B981' : '#EF4444'} emissive={active ? '#10B981' : '#7F1D1D'} emissiveIntensity={0.5} />
            </mesh>
            {/* Copper Bus Conduit to Logic Stage */}
            <mesh position={[0, 0.12, -1.6]}>
              <boxGeometry args={[0.18, 0.12, 2.4]} />
              <meshStandardMaterial color={active ? '#38BDF8' : '#334155'} emissive={active ? '#0284C7' : '#000000'} emissiveIntensity={active ? 0.8 : 0} />
            </mesh>
            <Text position={[0, 1.85, 0]} fontSize={0.24} color="#FFFFFF" anchorX="center">
              {lbl}: {active ? 'ON (1)' : 'OFF (0)'}
            </Text>
          </group>
        );
      })}

      {/* Logic Gate Processing Chassis */}
      <group position={[0, 0.65, -0.6]}>
        <mesh castShadow>
          <boxGeometry args={[5.8, 1.3, 1.0]} />
          <meshStandardMaterial color="#312E81" metalness={0.3} />
        </mesh>
        <Text position={[0, 0.9, 0]} fontSize={0.22} color="#BAE6FD" anchorX="center" maxWidth={5.5}>
          {scenario.gateExprLabel}
        </Text>
      </group>

      {/* Output Busbar & Target Facility Core */}
      <mesh position={[0, 0.12, -2.0]}>
        <boxGeometry args={[0.28, 0.14, 1.8]} />
        <meshStandardMaterial color={outputHigh ? '#10B981' : '#334155'} emissive={outputHigh ? '#10B981' : '#000000'} emissiveIntensity={0.85} />
      </mesh>
      <group position={[0, 1.0, -3.2]}>
        <mesh ref={pulseRef} castShadow>
          <cylinderGeometry args={[0.9, 1.05, 1.8, 24]} />
          <meshStandardMaterial color={outputHigh ? '#10B981' : '#475569'} emissive={outputHigh ? '#059669' : '#000000'} emissiveIntensity={outputHigh ? 0.9 : 0} />
        </mesh>
        <Text position={[0, 1.35, 0]} fontSize={0.26} color={outputHigh ? '#6EE7B7' : '#CBD5E1'} anchorX="center">
          {scenario.theme.targetDevice}: {outputHigh ? 'ONLINE' : 'OFFLINE'}
        </Text>
      </group>

      <HumanCharacterSystem
        characters={engineerSpec}
        selectedCharacterId={null}
        onSelectCharacter={() => {}}
      />
    </group>
  );
};

// ============================================================================
// 7 & 8. SPATIAL ROTATING POLYCUBE + MATH DIMENSION-REACTIVE 3D WORLDS
// ============================================================================
const SpatialAndMath3DWorld: React.FC<{
  gameId: 'pattern_detective' | 'spatial_intelligence' | 'math_intelligence';
  patternSeq?: number[];
  patternColor?: string;
  spatial?: SpatialScenario;
  spatialRot: [number, number, number];
  mathScenario?: Math3DScenario;
  mathSliderVal: number;
  highlightSolution: boolean;
}> = ({
  gameId,
  patternSeq = [],
  patternColor = '#8B5CF6',
  spatial,
  spatialRot,
  mathScenario,
  mathSliderVal,
  highlightSolution,
}) => {
  const spinRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (spinRef.current && gameId === 'pattern_detective') {
      spinRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.25;
    }
  });

  if (gameId === 'spatial_intelligence' && spatial) {
    return (
      <group position={[0, 0.2, 0]} rotation={spatialRot}>
        {spatial.blocks.map(([bx, by, bz], idx) => (
          <mesh key={idx} position={[bx * 0.95, by * 0.95, bz * 0.95]} castShadow>
            <boxGeometry args={[0.88, 0.88, 0.88]} />
            <meshStandardMaterial
              color={highlightSolution ? '#10B981' : idx === 0 ? '#0EA5E9' : '#6366F1'}
              roughness={0.25}
              metalness={0.25}
            />
          </mesh>
        ))}
        {spatial.mode === 'die_roll' && (
          <>
            <Text position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.34} color="#FFFFFF" anchorX="center">
              TOP:{spatial.dieState.top}
            </Text>
            <Text position={[0, 0, 0.48]} fontSize={0.34} color="#FDE68A" anchorX="center">
              F:{spatial.dieState.front}
            </Text>
            <Text position={[0.48, 0, 0]} rotation={[0, Math.PI / 2, 0]} fontSize={0.34} color="#BAE6FD" anchorX="center">
              R:{spatial.dieState.right}
            </Text>
          </>
        )}
      </group>
    );
  }

  if (gameId === 'math_intelligence' && mathScenario) {
    if (mathScenario.mode === 'torque') {
      const leftTorque = mathScenario.paramA * mathScenario.paramB;
      const rightTorque = mathScenario.paramC * mathSliderVal;
      const diffRatio = Math.max(-1, Math.min(1, (leftTorque - rightTorque) / Math.max(1, leftTorque)));
      const tiltRad = diffRatio * 0.28;
      return (
        <group position={[0, -0.4, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
            <planeGeometry args={[18, 14]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          {/* Pivot Fulcrum */}
          <mesh position={[0, 0.25, 0]} castShadow>
            <coneGeometry args={[0.55, 1.5, 4]} />
            <meshStandardMaterial color="#475569" metalness={0.5} />
          </mesh>
          {/* Tilting Lever Beam */}
          <group position={[0, 1.0, 0]} rotation={[0, 0, tiltRad]}>
            <mesh castShadow>
              <boxGeometry args={[8.4, 0.18, 0.55]} />
              <meshStandardMaterial color={Math.abs(diffRatio) < 0.04 ? '#10B981' : '#94A3B8'} />
            </mesh>
            {/* Left Load */}
            <group position={[-mathScenario.paramB * 0.72, 0.5, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.75, 0.75, 0.75]} />
                <meshStandardMaterial color="#38BDF8" />
              </mesh>
              <Text position={[0, 0.65, 0]} fontSize={0.24} color="#FFFFFF" anchorX="center">
                {mathScenario.paramA}kg @ {mathScenario.paramB}m
              </Text>
            </group>
            {/* Interactive Counterweight */}
            <group position={[mathSliderVal * 0.72, 0.5, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.75, 0.75, 0.75]} />
                <meshStandardMaterial color="#F59E0B" />
              </mesh>
              <Text position={[0, 0.65, 0]} fontSize={0.24} color="#FDE68A" anchorX="center">
                {mathScenario.paramC}kg @ {mathSliderVal}m
              </Text>
            </group>
          </group>
        </group>
      );
    }

    // Dimension-reactive Cylinder Fluid Comparison
    const scaleH2 = Math.max(0.2, Math.min(3.5, mathSliderVal * 0.35));
    return (
      <group position={[0, -0.7, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[18, 14]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        <group position={[-1.8, 0, 0]}>
          <mesh position={[0, mathScenario.paramB * 0.16, 0]}>
            <cylinderGeometry args={[mathScenario.paramA * 0.26, mathScenario.paramA * 0.26, mathScenario.paramB * 0.32, 24]} />
            <meshStandardMaterial color="#38BDF8" transparent opacity={0.78} />
          </mesh>
          <Text position={[0, mathScenario.paramB * 0.34 + 0.35, 0]} fontSize={0.24} color="#BAE6FD" anchorX="center">
            Tank A (r={mathScenario.paramA}, h={mathScenario.paramB})
          </Text>
        </group>
        <group position={[1.9, 0, 0]}>
          <mesh position={[0, scaleH2 * 0.5, 0]}>
            <cylinderGeometry args={[mathScenario.paramC * 0.26, mathScenario.paramC * 0.26, scaleH2, 24]} />
            <meshStandardMaterial color={Math.abs(mathSliderVal - mathScenario.expectedAnswer) < 0.2 ? '#10B981' : '#818CF8'} transparent opacity={0.85} />
          </mesh>
          <Text position={[0, scaleH2 + 0.45, 0]} fontSize={0.24} color="#E0E7FF" anchorX="center">
            Tank B (r={mathScenario.paramC}, h={mathSliderVal}cm)
          </Text>
        </group>
      </group>
    );
  }

  // Pattern Detective Holographic Towers
  return (
    <group ref={spinRef} position={[0, -0.5, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[20, 14]} />
        <meshStandardMaterial color="#090D16" />
      </mesh>
      {patternSeq.map((val, idx) => {
        const h = Math.max(0.45, Math.min(2.8, val * 0.055));
        return (
          <Float key={idx} speed={1.5} floatIntensity={0.12}>
            <group position={[-2.4 + idx * 1.15, h * 0.5, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.38, 0.38, h, 8]} />
                <meshStandardMaterial
                  color={highlightSolution ? '#10B981' : patternColor}
                  emissive={highlightSolution ? '#10B981' : patternColor}
                  emissiveIntensity={0.45}
                />
              </mesh>
              <Text position={[0, h * 0.5 + 0.3, 0]} fontSize={0.28} color="#FFFFFF" anchorX="center">
                {String(val)}
              </Text>
            </group>
          </Float>
        );
      })}
      <group position={[3.35, 0.9, 0]}>
        <mesh>
          <octahedronGeometry args={[0.45]} />
          <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={0.6} wireframe />
        </mesh>
        <Text position={[0, 0.75, 0]} fontSize={0.34} color="#FDE68A" anchorX="center">
          ?
        </Text>
      </group>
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

  // Seed generator ensures fresh non-repeating 3D worlds + puzzles every New Scenario click
  const [sessionKey, setSessionKey] = useState<{ seed: number; gameId: Group1GameId; diff: ArenaDifficulty }>({
    seed: 104729,
    gameId,
    diff: difficulty,
  });

  // Automatically re-seed if parent changed gameId or difficulty
  const effectiveSeed =
    sessionKey.gameId === gameId && sessionKey.diff === difficulty
      ? sessionKey.seed
      : (sessionKey.seed + gameId.length * 7919 + difficulty.length * 997) >>> 0;

  const puzzleScenario = useMemo(
    () => generatePuzzleMasterScenario(effectiveSeed, difficulty),
    [effectiveSeed, difficulty]
  );
  const mazeScenario = useMemo(
    () => generateMazeScenario(effectiveSeed + 17, difficulty),
    [effectiveSeed, difficulty]
  );
  const patternScenario = useMemo(
    () => generatePatternScenario(effectiveSeed + 31, difficulty),
    [effectiveSeed, difficulty]
  );
  const circuitScenario = useMemo(
    () => generateCircuitScenario(effectiveSeed + 53, difficulty),
    [effectiveSeed, difficulty]
  );
  const spatialScenario = useMemo(
    () => generateSpatialScenario(effectiveSeed + 71, difficulty),
    [effectiveSeed, difficulty]
  );
  const mathScenario = useMemo(
    () => generateMathScenario(effectiveSeed + 97, difficulty),
    [effectiveSeed, difficulty]
  );

  // Interactive mutable gameplay states keyed to current seed
  const [tilesState, setTilesState] = useState<{ seed: number; tiles: boolean[]; moves: number }>({
    seed: puzzleScenario.seed,
    tiles: puzzleScenario.initialTiles,
    moves: 0,
  });
  const tiles = tilesState.seed === puzzleScenario.seed ? tilesState.tiles : puzzleScenario.initialTiles;
  const moves = tilesState.seed === puzzleScenario.seed ? tilesState.moves : 0;

  const [mazeState, setMazeState] = useState<{
    seed: number;
    pos: [number, number];
    hasKey: boolean;
    steps: number;
  }>({
    seed: mazeScenario.seed,
    pos: mazeScenario.start,
    hasKey: false,
    steps: 0,
  });
  const playerPos = mazeState.seed === mazeScenario.seed ? mazeState.pos : mazeScenario.start;
  const hasKey = mazeState.seed === mazeScenario.seed ? mazeState.hasKey : false;
  const mazeSteps = mazeState.seed === mazeScenario.seed ? mazeState.steps : 0;

  const [circuitState, setCircuitState] = useState<{
    seed: number;
    switches: [boolean, boolean, boolean];
  }>({
    seed: circuitScenario.seed,
    switches: circuitScenario.initialSwitches,
  });
  const switches = circuitState.seed === circuitScenario.seed ? circuitState.switches : circuitScenario.initialSwitches;
  const circuitPowered = circuitScenario.evaluate(switches[0], switches[1], switches[2]);

  const [spatialRot, setSpatialRot] = useState<[number, number, number]>([0.2, 0.3, 0]);
  const [mathSliderVal, setMathSliderVal] = useState<number>(3);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [highlightSolution, setHighlightSolution] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const startTimeRef = useRef<number>(0);

  const handleNewScene = () => {
    const nextSeed = ((effectiveSeed * 1664525 + 1013904223) >>> 0) % 999999 + 1;
    setSessionKey({ seed: nextSeed, gameId, diff: difficulty });
    setSelectedOpt('');
    setSubmitted(false);
    setIsCorrect(false);
    setHighlightSolution(false);
    setHintsUsed(0);
    setSpatialRot([0.2, 0.3, 0]);
    setMathSliderVal(3);
    startTimeRef.current = Date.now();
  };

  const recordPlayTime = () => {
    if (!startTimeRef.current) return 15;
    return Math.max(2, Math.round((Date.now() - startTimeRef.current) / 1000));
  };

  // Interactive Handlers
  const handleTileClick = (idx: number) => {
    const nextTiles = toggleTile(tiles, idx);
    setTilesState({ seed: puzzleScenario.seed, tiles: nextTiles, moves: moves + 1 });
    if (nextTiles.every(Boolean) && !submitted) {
      setIsCorrect(true);
      setSubmitted(true);
      onAttemptComplete?.(true, { hintsUsed, seconds: recordPlayTime() });
    }
  };

  const movePlayerInMaze = (nr: number, nc: number) => {
    if (nr < 0 || nr >= mazeScenario.size || nc < 0 || nc >= mazeScenario.size) return;
    if (mazeScenario.walls[nr][nc]) return;
    const dist = Math.abs(nr - playerPos[0]) + Math.abs(nc - playerPos[1]);
    if (dist !== 1) return;
    const pickedKey = hasKey || (nr === mazeScenario.keyPos[0] && nc === mazeScenario.keyPos[1]);
    const nextSteps = mazeSteps + 1;
    setMazeState({ seed: mazeScenario.seed, pos: [nr, nc], hasKey: pickedKey, steps: nextSteps });

    if (nr === mazeScenario.goal[0] && nc === mazeScenario.goal[1] && pickedKey && !submitted) {
      setIsCorrect(true);
      setSubmitted(true);
      onAttemptComplete?.(true, { hintsUsed, seconds: recordPlayTime() });
    }
  };

  const handleToggleSwitch = (idx: 0 | 1 | 2) => {
    const nextSw: [boolean, boolean, boolean] = [...switches] as [boolean, boolean, boolean];
    nextSw[idx] = !nextSw[idx];
    setCircuitState({ seed: circuitScenario.seed, switches: nextSw });
    const nowPowered = circuitScenario.evaluate(nextSw[0], nextSw[1], nextSw[2]);
    if (nowPowered && !submitted) {
      setIsCorrect(true);
      setSubmitted(true);
      onAttemptComplete?.(true, { hintsUsed, seconds: recordPlayTime() });
    }
  };

  const handleSubmitChoiceOrSlider = () => {
    let ok = false;
    if (gameId === 'math_intelligence') {
      ok = Math.abs(mathSliderVal - mathScenario.expectedAnswer) <= 0.25;
    } else if (gameId === 'pattern_detective') {
      ok = selectedOpt === patternScenario.correctAnswer;
    } else if (gameId === 'spatial_intelligence') {
      ok = selectedOpt === spatialScenario.correctAnswer;
    }
    setIsCorrect(ok);
    setSubmitted(true);
    setHighlightSolution(true);
    onAttemptComplete?.(ok, { hintsUsed, seconds: recordPlayTime() });
  };

  const envTitle =
    gameId === 'puzzle_master'
      ? puzzleScenario.theme.name
      : gameId === 'maze_challenge'
      ? mazeScenario.theme.name
      : gameId === 'pattern_detective'
      ? patternScenario.environmentName
      : gameId === 'circuit_breaker'
      ? circuitScenario.theme.name
      : gameId === 'spatial_intelligence'
      ? spatialScenario.environmentName
      : mathScenario.environmentName;

  const activePrompt =
    gameId === 'puzzle_master'
      ? puzzleScenario.objectiveText
      : gameId === 'maze_challenge'
      ? mazeScenario.objectiveText
      : gameId === 'pattern_detective'
      ? `Decode holographic sequence [${patternScenario.sequence.join(', ')}, ?] generated in ${patternScenario.environmentName}.`
      : gameId === 'circuit_breaker'
      ? `Power ON ${circuitScenario.theme.targetDevice} inside ${circuitScenario.theme.name} by toggling 3D Switches A, B, C so logic gate "${circuitScenario.gateExprLabel}" outputs HIGH (1).`
      : gameId === 'spatial_intelligence'
      ? spatialScenario.prompt
      : mathScenario.prompt;

  const activeHints =
    gameId === 'puzzle_master'
      ? puzzleScenario.hints
      : gameId === 'maze_challenge'
      ? mazeScenario.hints
      : gameId === 'pattern_detective'
      ? patternScenario.hints
      : gameId === 'circuit_breaker'
      ? [circuitScenario.targetHint]
      : gameId === 'spatial_intelligence'
      ? spatialScenario.hints
      : mathScenario.hints;

  const skyBg =
    gameId === 'puzzle_master'
      ? puzzleScenario.theme.skyColor
      : gameId === 'maze_challenge'
      ? mazeScenario.theme.skyColor
      : '#080F20';

  const fogBg =
    gameId === 'puzzle_master'
      ? puzzleScenario.theme.fogColor
      : gameId === 'maze_challenge'
      ? mazeScenario.theme.fogColor
      : undefined;

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-5 animate-fade-in">
      {/* Header + New Scenario Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>{envTitle} • Seed #{effectiveSeed % 10000} • {difficulty.toUpperCase()}</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">{meta.title}</h2>
        </div>

        <button
          type="button"
          onClick={handleNewScene}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Scenario</span>
        </button>
      </div>

      {/* Mission Brief */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-blue-50 to-sky-50 border border-indigo-200">
        <p className="text-[11px] uppercase font-extrabold text-indigo-800">Active 3D Mission Objective</p>
        <p className="text-sm font-bold text-slate-900 mt-0.5 leading-relaxed">{activePrompt}</p>
      </div>

      {/* LARGE INTERACTIVE 3D VIEWPORT */}
      <Arena3DViewport
        environmentName={envTitle}
        skyColor={skyBg}
        fogColor={fogBg}
        cameraPosition={gameId === 'maze_challenge' ? [0, 6.8, 6.2] : [0, 4.4, 7.2]}
        topOverlay={
          <div className="px-3 py-1.5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700 text-xs text-white font-bold flex items-center gap-2">
            {gameId === 'puzzle_master' && (
              <span>Moves: {moves} (Par {puzzleScenario.parMoves}) • Lit: {tiles.filter(Boolean).length}/9 — Click 3D tiles directly</span>
            )}
            {gameId === 'maze_challenge' && (
              <span className="inline-flex items-center gap-1.5">
                <Key className={`w-3.5 h-3.5 ${hasKey ? 'text-emerald-400' : 'text-amber-400'}`} />
                {hasKey ? 'Keycard Collected (Exit Open!)' : `Find Golden Keycard (${mazeScenario.keyPos[0]},${mazeScenario.keyPos[1]})`} • Steps: {mazeSteps}
              </span>
            )}
            {gameId === 'circuit_breaker' && (
              <span>Click 3D Breakers A/B/C inside room • Bus: {circuitPowered ? 'ENERGIZED' : 'OPEN'}</span>
            )}
            {(gameId === 'pattern_detective' || gameId === 'spatial_intelligence' || gameId === 'math_intelligence') && (
              <span>Drag to rotate 360° • Scroll to zoom</span>
            )}
          </div>
        }
        bottomRightOverlay={
          <button
            type="button"
            onClick={() => {
              setHighlightSolution(true);
              if (gameId === 'puzzle_master') {
                setTilesState({ seed: puzzleScenario.seed, tiles: Array(9).fill(true), moves });
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-emerald-600/95 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Preview 3D Solution</span>
          </button>
        }
      >
        {gameId === 'puzzle_master' && (
          <PuzzleMasterWorld
            scenario={puzzleScenario}
            tiles={tiles}
            onTileClick={handleTileClick}
            solved={tiles.every(Boolean)}
          />
        )}
        {gameId === 'maze_challenge' && (
          <MazeWorld3D
            scenario={mazeScenario}
            playerPos={playerPos}
            hasKey={hasKey}
            onCellClick={movePlayerInMaze}
          />
        )}
        {gameId === 'circuit_breaker' && (
          <CircuitBreakerWorld
            scenario={circuitScenario}
            switches={switches}
            onToggleSwitch={handleToggleSwitch}
            outputHigh={circuitPowered}
          />
        )}
        {(gameId === 'pattern_detective' || gameId === 'spatial_intelligence' || gameId === 'math_intelligence') && (
          <SpatialAndMath3DWorld
            gameId={gameId}
            patternSeq={patternScenario.sequence}
            patternColor={patternScenario.accentColor}
            spatial={spatialScenario}
            spatialRot={spatialRot}
            mathScenario={mathScenario}
            mathSliderVal={mathSliderVal}
            highlightSolution={highlightSolution}
          />
        )}
      </Arena3DViewport>

      {/* Interactive Game-Specific Controls */}
      {gameId === 'maze_challenge' && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-200">
          <div className="grid grid-cols-3 gap-1.5 w-48">
            <div />
            <button type="button" onClick={() => movePlayerInMaze(playerPos[0] - 1, playerPos[1])} className="py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 text-xs font-extrabold">↑ N</button>
            <div />
            <button type="button" onClick={() => movePlayerInMaze(playerPos[0], playerPos[1] - 1)} className="py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 text-xs font-extrabold">← W</button>
            <button type="button" onClick={() => movePlayerInMaze(playerPos[0] + 1, playerPos[1])} className="py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 text-xs font-extrabold">↓ S</button>
            <button type="button" onClick={() => movePlayerInMaze(playerPos[0], playerPos[1] + 1)} className="py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 text-xs font-extrabold">→ E</button>
          </div>
          <p className="text-xs text-slate-600 max-w-md font-medium">
            Click adjacent floor tiles inside the 3D maze OR use the N/S/E/W controls. Collect the glowing golden keycard before reaching the Exit Portal (optimal path: {mazeScenario.optimalSteps} steps).
          </p>
        </div>
      )}

      {gameId === 'circuit_breaker' && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-200">
          <div className="flex items-center gap-2">
            {(['Switch A', 'Switch B', 'Switch C'] as const).map((lbl, idx) => (
              <button
                key={lbl}
                type="button"
                onClick={() => handleToggleSwitch(idx as 0 | 1 | 2)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                  switches[idx]
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                {lbl}: {switches[idx] ? 'ON (1)' : 'OFF (0)'}
              </button>
            ))}
          </div>
          <span className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${circuitPowered ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
            Gate Output: {circuitPowered ? 'HIGH (1) — Core Powered!' : 'LOW (0)'}
          </span>
        </div>
      )}

      {gameId === 'spatial_intelligence' && (
        <div className="flex flex-wrap items-center gap-2 bg-slate-50 rounded-2xl p-3 border border-slate-200">
          <span className="text-xs font-extrabold text-slate-700 mr-1">Manipulate 3D Structure:</span>
          <button type="button" onClick={() => setSpatialRot(([x, y, z]) => [x + Math.PI / 2, y, z])} className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold hover:bg-blue-50">Rotate X +90°</button>
          <button type="button" onClick={() => setSpatialRot(([x, y, z]) => [x, y + Math.PI / 2, z])} className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold hover:bg-blue-50">Rotate Y +90°</button>
          <button type="button" onClick={() => setSpatialRot([0.2, 0.3, 0])} className="px-3 py-1.5 rounded-xl bg-slate-200 text-xs font-bold flex items-center gap-1"><RotateCw className="w-3 h-3" /> Reset View</button>
        </div>
      )}

      {gameId === 'math_intelligence' && (
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
            <span>
              Interactive 3D Dimension Control ({mathScenario.mode === 'torque' ? 'Counterweight Distance d₂' : 'Tank B Fluid Height h₂'}):
            </span>
            <span className="font-mono text-blue-700 text-sm">{mathSliderVal} {mathScenario.unit}</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={10}
            step={0.5}
            value={mathSliderVal}
            onChange={(e) => setMathSliderVal(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <button
            type="button"
            onClick={handleSubmitChoiceOrSlider}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Zap className="w-3.5 h-3.5" />
            Lock In 3D Measurement
          </button>
        </div>
      )}

      {(gameId === 'pattern_detective' || gameId === 'spatial_intelligence') && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(gameId === 'pattern_detective' ? patternScenario.options : spatialScenario.options).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setSelectedOpt(opt);
                  setSubmitted(false);
                }}
                className={`p-3.5 rounded-2xl border text-left text-xs font-bold transition-all ${
                  selectedOpt === opt ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-indigo-50'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!selectedOpt}
            onClick={handleSubmitChoiceOrSlider}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Verify Solution</span>
          </button>
        </div>
      )}

      {submitted && (
        <div
          className={`rounded-2xl p-4 text-xs space-y-1 border ${
            isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold">
            {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
            <span>
              {isCorrect ? '3D Challenge Solved! Progress & Score Updated.' : 'Not quite! Review the step-by-step physics/logic below.'}
            </span>
          </div>
          <p className="leading-relaxed">
            {gameId === 'pattern_detective'
              ? patternScenario.explanation
              : gameId === 'circuit_breaker'
              ? circuitScenario.explanation
              : gameId === 'spatial_intelligence'
              ? spatialScenario.explanation
              : gameId === 'math_intelligence'
              ? mathScenario.explanation
              : `Completed inside ${envTitle}! Click "New Scenario" to generate a brand-new 3D world.`}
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
