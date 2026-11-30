import React, { useState, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Play,
  Sparkles,
  Swords,
  MessageSquare,
  FileSearch,
  KeyRound,
  StepForward,
} from 'lucide-react';
import {
  ArenaCategoryId,
  ArenaDifficulty,
  LOGIC_ARENA_17_GAMES,
} from '../../services/logicArena/logicArenaCatalog';
import {
  generateMysteryScenario,
  MysteryCaseScenario,
} from '../../services/logicArena/scenarioGeneratorEngine';
import {
  generateStrategyScenario,
  generateObservationScenario,
  generateCodeLogicScenario,
  generateCriticalThinkingScenario,
  generateEscapeRoomScenario,
  StrategyArenaScenario,
  ObservationScenario,
  CodeLogicScenario,
  CriticalThinkingScenario,
  EscapeRoomScenario,
} from '../../services/logicArena/scenarioGeneratorPart2';
import { HumanCharacterSystem } from '../digitalTwin/engine/HumanCharacterSystem';
import { HumanCharacterSpec } from '../../types/digitalTwin';
import { Arena3DViewport } from './Arena3DViewport';
import { MysteryDetectiveArena } from './MysteryDetectiveArena';
import { AILogicCoachPanel } from './AILogicCoachPanel';

export type Group2GameId =
  | 'mystery_detective'
  | 'strategy_arena'
  | 'observation_lab'
  | 'code_logic'
  | 'critical_thinking'
  | 'escape_room';

interface Props {
  gameId: Group2GameId;
  difficulty: ArenaDifficulty;
  onAttemptComplete?: (correct: boolean, meta?: { hintsUsed?: number; seconds?: number }) => void;
}

// ============================================================================
// 5. MYSTERY DETECTIVE 3D INVESTIGATION ROOM (Rigged Humans + Clickable Furniture/CCTV)
// ============================================================================
const MysteryDetectiveWorld: React.FC<{
  scenario: MysteryCaseScenario;
  selectedCharId: string | null;
  onSelectChar: (id: string) => void;
  selectedEvidenceId: string | null;
  onSelectEvidence: (id: string) => void;
}> = ({ scenario, selectedCharId, onSelectChar, selectedEvidenceId, onSelectEvidence }) => {
  const humanSpecs: HumanCharacterSpec[] = useMemo(
    () =>
      scenario.characters.map((ch) => ({
        id: ch.id,
        label: ch.name,
        role: ch.role,
        roleType: ch.roleType,
        locationLabel: ch.locationLabel,
        floorIndex: 0,
        position: ch.position,
        facingYaw: ch.id === 'det_lead' ? 0.65 : 0,
        status: selectedCharId === ch.id ? 'improved' : 'normal',
        statusLabel: 'Click to interview',
        situation: ch.dialogue,
        affectedSystems: ['Investigation Room'],
        supportAvailable: ch.alibiClaim,
        animationMode: ch.id === 'det_lead' ? 'walk' : 'idle',
      })),
    [scenario.characters, selectedCharId]
  );

  return (
    <group position={[0, -0.65, 0]}>
      {/* Detailed 3D Floor & Walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color={scenario.floorColor} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.8, -3.8]} receiveShadow>
        <boxGeometry args={[14, 3.6, 0.25]} />
        <meshStandardMaterial color={scenario.wallColor} roughness={0.65} />
      </mesh>

      {/* Evidence Board & Desk Furniture */}
      <mesh position={[0, 0.42, 0.8]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.84, 1.3]} />
        <meshStandardMaterial color="#78350F" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.1, -3.6]}>
        <boxGeometry args={[3.4, 1.5, 0.1]} />
        <meshStandardMaterial color="#FEF3C7" />
      </mesh>
      <Text position={[0, 2.6, -3.5]} fontSize={0.22} color="#1E293B" anchorX="center">
        CASE EVIDENCE BOARD
      </Text>

      {/* Clickable 3D Evidence Objects (CCTV Monitor, Badge Terminal, Table Artifact) */}
      {scenario.evidence.map((ev, idx) => {
        const active = selectedEvidenceId === ev.id;
        return (
          <group
            key={ev.id}
            position={[ev.position[0], ev.position[1] + 1.0, ev.position[2]]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectEvidence(ev.id);
            }}
          >
            <mesh castShadow>
              <boxGeometry args={[0.95, 0.65, 0.45]} />
              <meshStandardMaterial
                color={active ? '#10B981' : idx === 0 ? '#0EA5E9' : idx === 1 ? '#8B5CF6' : '#F59E0B'}
                emissive={active ? '#10B981' : '#1E293B'}
                emissiveIntensity={active ? 0.6 : 0.25}
              />
            </mesh>
            <Text position={[0, 0.62, 0]} fontSize={0.2} color="#FFFFFF" anchorX="center">
              {ev.name}
            </Text>
          </group>
        );
      })}

      {/* Realistic Rigged Human Suspects + Detective */}
      <HumanCharacterSystem
        characters={humanSpecs}
        selectedCharacterId={selectedCharId}
        onSelectCharacter={(c) => onSelectChar(c.id)}
      />
    </group>
  );
};

// ============================================================================
// 6. STRATEGY ARENA 3D TACTICAL BOARD (Rigged Commander + Sector Pods)
// ============================================================================
const StrategyArenaWorld: React.FC<{
  scenario: StrategyArenaScenario;
  piles: number[];
  selectedPile: number;
  onSelectPile: (idx: number) => void;
}> = ({ scenario, piles, selectedPile, onSelectPile }) => {
  const cmdSpecs: HumanCharacterSpec[] = useMemo(
    () => [
      {
        id: 'strat_cmd',
        label: scenario.commanderName,
        role: 'Tactical Sector Commander',
        roleType: scenario.commanderRole,
        locationLabel: 'Command Pad',
        floorIndex: 0,
        position: [-3.8, 0, 1.4],
        facingYaw: 0.9,
        status: 'normal',
        statusLabel: 'Tactical Ready',
        situation: scenario.missionBrief,
        affectedSystems: [scenario.themeName],
        supportAvailable: 'Minimax XOR Advisor',
        animationMode: 'work',
      },
    ],
    [scenario]
  );

  return (
    <group position={[0, -0.65, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color={scenario.groundColor} roughness={0.8} />
      </mesh>
      <gridHelper args={[14, 14, '#334155', '#1E293B']} position={[0, 0.02, 0]} />

      {piles.map((count, pIdx) => {
        const x = (pIdx - 1) * 2.5;
        return (
          <group
            key={pIdx}
            position={[x, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPile(pIdx);
            }}
          >
            <mesh position={[0, 0.1, 0]} receiveShadow>
              <cylinderGeometry args={[0.95, 1.05, 0.2, 24]} />
              <meshStandardMaterial color={selectedPile === pIdx ? '#FBBF24' : '#334155'} />
            </mesh>
            {Array.from({ length: count }).map((_, k) => (
              <mesh key={k} position={[0, 0.36 + k * 0.34, 0]} castShadow>
                <cylinderGeometry args={[0.45, 0.45, 0.26, 20]} />
                <meshStandardMaterial color={scenario.accentColor} emissive={scenario.accentColor} emissiveIntensity={0.35} />
              </mesh>
            ))}
            <Text position={[0, 2.8, 0]} fontSize={0.26} color="#FFFFFF" anchorX="center">
              Sector {pIdx + 1}: {count}
            </Text>
          </group>
        );
      })}

      <HumanCharacterSystem characters={cmdSpecs} selectedCharacterId={null} onSelectCharacter={() => {}} />
    </group>
  );
};

// ============================================================================
// 9, 10, 11, 12 3D WORLDS (Observation, Code Pipeline, Critical, Escape Room)
// ============================================================================
const ObservationWorld: React.FC<{
  scenario: ObservationScenario;
  pickedId: string | null;
  onPickProp: (id: string) => void;
}> = ({ scenario, pickedId, onPickProp }) => {
  const staffSpecs: HumanCharacterSpec[] = useMemo(
    () => [
      {
        id: 'obs_staff',
        label: scenario.staffName,
        role: 'Facility Lead',
        roleType: 'doctor',
        locationLabel: 'Observation Floor',
        floorIndex: 0,
        position: [0, 0, 1.8],
        facingYaw: Math.PI,
        status: 'normal',
        statusLabel: 'Observing',
        situation: scenario.prompt,
        affectedSystems: [scenario.environmentName],
        supportAvailable: 'Inspect benches visually',
        animationMode: 'idle',
      },
    ],
    [scenario]
  );

  return (
    <group position={[0, -0.65, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color={scenario.floorColor} />
      </mesh>
      {scenario.props.map((p) => {
        const picked = pickedId === p.id;
        return (
          <group
            key={p.id}
            position={p.pos}
            rotation={[p.isAnomaly ? 0.14 : 0, 0, p.isAnomaly ? -0.18 : 0]}
            onClick={(e) => {
              e.stopPropagation();
              onPickProp(p.id);
            }}
          >
            <mesh castShadow>
              <boxGeometry args={[1.1, 1.1, 0.9]} />
              <meshStandardMaterial
                color={picked ? '#FBBF24' : p.color}
                emissive={p.isAnomaly ? '#DC2626' : '#000000'}
                emissiveIntensity={p.isAnomaly ? 0.45 : 0}
              />
            </mesh>
            <Text position={[0, 0.9, 0]} fontSize={0.2} color="#FFFFFF" anchorX="center">
              {p.label}
            </Text>
          </group>
        );
      })}
      <HumanCharacterSystem characters={staffSpecs} selectedCharacterId={null} onSelectCharacter={() => {}} />
    </group>
  );
};

const CodePipelineWorld: React.FC<{
  scenario: CodeLogicScenario;
  stepIdx: number;
}> = ({ scenario, stepIdx }) => {
  const packetRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (packetRef.current) {
      packetRef.current.rotation.y = clock.elapsedTime * 2;
    }
  });

  const targetX = -2.4 + Math.min(stepIdx, scenario.stepOutputs.length - 1) * 1.45;
  const engSpecs: HumanCharacterSpec[] = useMemo(
    () => [
      {
        id: 'code_eng',
        label: 'Systems Programmer',
        role: 'Pipeline Engineer',
        roleType: 'technician',
        locationLabel: 'Compiler Rack',
        floorIndex: 0,
        position: [-3.6, 0, 1.2],
        facingYaw: 0.7,
        status: 'normal',
        statusLabel: 'Debugging',
        situation: 'Stepping compiler execution pipeline.',
        affectedSystems: [scenario.environmentName],
        supportAvailable: 'Step-by-step trace',
        animationMode: 'work',
      },
    ],
    [scenario.environmentName]
  );

  return (
    <group position={[0, -0.6, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color="#090D16" />
      </mesh>
      {scenario.stepOutputs.map((val, i) => (
        <group key={i} position={[-2.4 + i * 1.45, 0.6, -0.4]}>
          <mesh castShadow>
            <boxGeometry args={[0.95, 1.1, 0.8]} />
            <meshStandardMaterial
              color={i <= stepIdx ? '#3B82F6' : '#1E293B'}
              emissive={i === stepIdx ? '#0EA5E9' : '#000000'}
              emissiveIntensity={i === stepIdx ? 0.65 : 0}
            />
          </mesh>
          <Text position={[0, 0.85, 0]} fontSize={0.22} color="#E0F2FE" anchorX="center">
            {i === scenario.stepOutputs.length - 1 && stepIdx < i ? 'FINAL: ?' : `Step ${i}: ${val}`}
          </Text>
        </group>
      ))}
      <mesh ref={packetRef} position={[targetX, 1.8, -0.4]}>
        <octahedronGeometry args={[0.3]} />
        <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={0.8} />
      </mesh>
      <HumanCharacterSystem characters={engSpecs} selectedCharacterId={null} onSelectCharacter={() => {}} />
    </group>
  );
};

const EscapeRoomWorld: React.FC<{
  scenario: EscapeRoomScenario;
  inspectedIds: string[];
  onInspectObj: (id: string) => void;
  unlocked: boolean;
}> = ({ scenario, inspectedIds, onInspectObj, unlocked }) => {
  const doorRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (doorRef.current) {
      const targetRotY = unlocked ? Math.PI * 0.45 : 0;
      doorRef.current.rotation.y = THREE.MathUtils.lerp(doorRef.current.rotation.y, targetRotY, delta * 3);
    }
  });

  return (
    <group position={[0, -0.65, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color={scenario.floorColor} />
      </mesh>
      <mesh position={[0, 1.7, -3.5]}>
        <boxGeometry args={[12, 3.4, 0.25]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      {/* Escape Vault Door on Right Wall */}
      <mesh ref={doorRef} position={[3.4, 1.3, -3.1]} castShadow>
        <boxGeometry args={[1.6, 2.5, 0.28]} />
        <meshStandardMaterial color={unlocked ? '#10B981' : '#B91C1C'} metalness={0.5} />
      </mesh>
      <Text position={[3.4, 2.8, -3.0]} fontSize={0.22} color="#FFFFFF" anchorX="center">
        {unlocked ? 'EXIT UNLOCKED!' : 'LOCKED VAULT'}
      </Text>

      {scenario.objects.map((obj) => {
        const seen = inspectedIds.includes(obj.id);
        return (
          <group
            key={obj.id}
            position={obj.pos}
            onClick={(e) => {
              e.stopPropagation();
              onInspectObj(obj.id);
            }}
          >
            <mesh castShadow>
              <boxGeometry args={[1.2, 0.9, 0.8]} />
              <meshStandardMaterial
                color={seen ? '#10B981' : '#F59E0B'}
                emissive={seen ? '#059669' : '#B45309'}
                emissiveIntensity={0.35}
              />
            </mesh>
            <Text position={[0, 0.78, 0]} fontSize={0.22} color="#FFFFFF" anchorX="center">
              {obj.label} {seen ? '✓' : '?'}
            </Text>
          </group>
        );
      })}
    </group>
  );
};

const CriticalThinkingWorld: React.FC<{
  scenario: CriticalThinkingScenario;
  decisionCommitted: boolean;
}> = ({ scenario, decisionCommitted }) => {
  const advisorSpecs: HumanCharacterSpec[] = useMemo(
    () => [
      {
        id: 'crit_adv',
        label: scenario.staffName,
        role: 'Operations Lead',
        roleType: scenario.staffRole,
        locationLabel: 'Briefing Stand',
        floorIndex: 0,
        position: [-2.2, 0, 0.8],
        facingYaw: 0.4,
        status: decisionCommitted ? 'improved' : 'attention',
        statusLabel: decisionCommitted ? 'Resolved' : 'Audit Pending',
        situation: scenario.prompt,
        affectedSystems: [scenario.environmentName],
        supportAvailable: 'Evidence Verification',
        animationMode: decisionCommitted ? 'assist' : 'work',
      },
    ],
    [scenario, decisionCommitted]
  );

  return (
    <group position={[0, -0.65, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color="#0F172A" />
      </mesh>
      {['Telemetry Data', 'Causal Audit', 'Decision Core'].map((lbl, idx) => (
        <group key={lbl} position={[-1.8 + idx * 1.9, 0.7, -1.5]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.55, 0.65, 1.4, 16]} />
            <meshStandardMaterial
              color={decisionCommitted ? '#10B981' : idx === 1 ? '#F59E0B' : '#38BDF8'}
              emissive={decisionCommitted ? '#10B981' : '#1E293B'}
              emissiveIntensity={0.35}
            />
          </mesh>
          <Text position={[0, 1.0, 0]} fontSize={0.2} color="#FFFFFF" anchorX="center">
            {lbl}
          </Text>
        </group>
      ))}
      <HumanCharacterSystem characters={advisorSpecs} selectedCharacterId={null} onSelectCharacter={() => {}} />
    </group>
  );
};

export const DetectiveStrategyObservationGames: React.FC<Props> = (props) => {
  if (props.gameId === 'mystery_detective') {
    return (
      <MysteryDetectiveArena
        difficulty={props.difficulty}
        onAttemptComplete={props.onAttemptComplete}
      />
    );
  }
  return <OtherGroup2Games {...props} />;
};

const OtherGroup2Games: React.FC<Props> = ({
  gameId,
  difficulty,
  onAttemptComplete,
}) => {
  const meta = useMemo(
    () => LOGIC_ARENA_17_GAMES.find((g) => g.id === (gameId as ArenaCategoryId))!,
    [gameId]
  );

  const [sessionKey, setSessionKey] = useState<{ seed: number; gameId: Group2GameId; diff: ArenaDifficulty }>({
    seed: 204881,
    gameId,
    diff: difficulty,
  });

  const effectiveSeed =
    sessionKey.gameId === gameId && sessionKey.diff === difficulty
      ? sessionKey.seed
      : (sessionKey.seed + gameId.length * 6133 + difficulty.length * 887) >>> 0;

  const mysteryScenario = useMemo(() => generateMysteryScenario(effectiveSeed, difficulty), [effectiveSeed, difficulty]);
  const strategyScenario = useMemo(() => generateStrategyScenario(effectiveSeed + 19, difficulty), [effectiveSeed, difficulty]);
  const obsScenario = useMemo(() => generateObservationScenario(effectiveSeed + 37), [effectiveSeed]);
  const codeScenario = useMemo(() => generateCodeLogicScenario(effectiveSeed + 59, difficulty), [effectiveSeed, difficulty]);
  const criticalScenario = useMemo(() => generateCriticalThinkingScenario(effectiveSeed + 79, difficulty), [effectiveSeed, difficulty]);
  const escapeScenario = useMemo(() => generateEscapeRoomScenario(effectiveSeed + 101, difficulty), [effectiveSeed, difficulty]);

  // Interactive Game States
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [selectedEvId, setSelectedEvId] = useState<string | null>(null);
  const [accusedSuspect, setAccusedSuspect] = useState<string>('');

  const [pilesState, setPilesState] = useState<{ seed: number; piles: number[]; log: string }>({
    seed: strategyScenario.seed,
    piles: strategyScenario.initialPiles,
    log: strategyScenario.missionBrief,
  });
  const piles = pilesState.seed === strategyScenario.seed ? pilesState.piles : strategyScenario.initialPiles;
  const strategyLog = pilesState.seed === strategyScenario.seed ? pilesState.log : strategyScenario.missionBrief;
  const [selectedPile, setSelectedPile] = useState(0);
  const [removeAmt, setRemoveAmt] = useState(1);

  const [pickedObsId, setPickedObsId] = useState<string | null>(null);
  const [codeStepIdx, setCodeStepIdx] = useState(0);
  const [escapeInspected, setEscapeInspected] = useState<string[]>([]);
  const [escapeKeypad, setEscapeKeypad] = useState('');

  const [selectedOpt, setSelectedOpt] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const startTimeRef = useRef<number>(0);

  const handleNewScene = () => {
    const nextSeed = ((effectiveSeed * 1664525 + 1013904223) >>> 0) % 999999 + 11;
    setSessionKey({ seed: nextSeed, gameId, diff: difficulty });
    setSelectedCharId(null);
    setSelectedEvId(null);
    setAccusedSuspect('');
    setPickedObsId(null);
    setCodeStepIdx(0);
    setEscapeInspected([]);
    setEscapeKeypad('');
    setSelectedOpt('');
    setSubmitted(false);
    setIsCorrect(false);
    setHintsUsed(0);
    startTimeRef.current = Date.now();
  };

  const elapsedSec = () => (!startTimeRef.current ? 18 : Math.max(2, Math.round((Date.now() - startTimeRef.current) / 1000)));

  const handlePlayerNimMove = () => {
    if (piles[selectedPile] <= 0 || removeAmt < 1 || removeAmt > piles[selectedPile]) return;
    const afterPlayer = [...piles];
    afterPlayer[selectedPile] -= removeAmt;
    if (afterPlayer.every((p) => p === 0)) {
      setPilesState({ seed: strategyScenario.seed, piles: afterPlayer, log: 'Victory! You claimed the final core unit.' });
      setIsCorrect(true);
      setSubmitted(true);
      onAttemptComplete?.(true, { hintsUsed, seconds: elapsedSec() });
      return;
    }
    const nimSum = afterPlayer[0] ^ afterPlayer[1] ^ afterPlayer[2];
    const aiNext = [...afterPlayer];
    let aiNote = '';
    if (nimSum !== 0) {
      for (let i = 0; i < 3; i++) {
        const tgt = afterPlayer[i] ^ nimSum;
        if (tgt < afterPlayer[i]) {
          aiNote = `AI takes ${afterPlayer[i] - tgt} from Sector ${i + 1}`;
          aiNext[i] = tgt;
          break;
        }
      }
    } else {
      const idx = aiNext.findIndex((c) => c > 0);
      aiNote = `AI takes 1 from Sector ${idx + 1}`;
      aiNext[idx] -= 1;
    }
    if (aiNext.every((p) => p === 0)) {
      setPilesState({ seed: strategyScenario.seed, piles: aiNext, log: `${aiNote} and won! Keep Nim-XOR = 0 after your move.` });
      setIsCorrect(false);
      setSubmitted(true);
      onAttemptComplete?.(false, { hintsUsed, seconds: elapsedSec() });
    } else {
      setPilesState({ seed: strategyScenario.seed, piles: aiNext, log: `${aiNote}. Remaining: [${aiNext.join(', ')}].` });
    }
  };

  const handleVerifyMystery = () => {
    if (!accusedSuspect) return;
    const ok = accusedSuspect === mysteryScenario.culpritName;
    setIsCorrect(ok);
    setSubmitted(true);
    onAttemptComplete?.(ok, { hintsUsed, seconds: elapsedSec() });
  };

  const handleVerifyObservation = (propId: string) => {
    setPickedObsId(propId);
    const prop = obsScenario.props.find((p) => p.id === propId);
    if (!prop) return;
    setIsCorrect(prop.isAnomaly);
    setSubmitted(true);
    onAttemptComplete?.(prop.isAnomaly, { hintsUsed, seconds: elapsedSec() });
  };

  const handleVerifyEscape = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = escapeKeypad.trim() === escapeScenario.codeDigits;
    setIsCorrect(ok);
    setSubmitted(true);
    onAttemptComplete?.(ok, { hintsUsed, seconds: elapsedSec() });
  };

  const handleVerifyChoice = () => {
    if (!selectedOpt) return;
    const targetAns = gameId === 'code_logic' ? codeScenario.correctAnswer : criticalScenario.correctAnswer;
    const ok = selectedOpt === targetAns;
    setIsCorrect(ok);
    setSubmitted(true);
    onAttemptComplete?.(ok, { hintsUsed, seconds: elapsedSec() });
  };

  const selectedCharacter = mysteryScenario.characters.find((c) => c.id === selectedCharId) || null;
  const selectedEvidence = mysteryScenario.evidence.find((e) => e.id === selectedEvId) || null;

  const envName =
    gameId === 'mystery_detective'
      ? mysteryScenario.environmentName
      : gameId === 'strategy_arena'
      ? strategyScenario.themeName
      : gameId === 'observation_lab'
      ? obsScenario.environmentName
      : gameId === 'code_logic'
      ? codeScenario.environmentName
      : gameId === 'critical_thinking'
      ? criticalScenario.environmentName
      : escapeScenario.environmentName;

  const activePrompt =
    gameId === 'mystery_detective'
      ? mysteryScenario.summary
      : gameId === 'strategy_arena'
      ? strategyScenario.missionBrief
      : gameId === 'observation_lab'
      ? obsScenario.prompt
      : gameId === 'code_logic'
      ? `Trace the pipeline output cleanly inside ${codeScenario.environmentName}: ${codeScenario.codeLines.join(' ')}`
      : gameId === 'critical_thinking'
      ? criticalScenario.prompt
      : escapeScenario.prompt;

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>{envName} • Seed #{effectiveSeed % 10000} • {difficulty.toUpperCase()}</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">{meta.title}</h2>
        </div>

        <button
          type="button"
          onClick={handleNewScene}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Scenario</span>
        </button>
      </div>

      {/* Mission Brief */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-purple-50 to-indigo-50 border border-rose-200">
        <p className="text-[11px] uppercase font-extrabold text-rose-800">
          {gameId === 'mystery_detective' ? mysteryScenario.title : envName}
        </p>
        <p className="text-sm font-bold text-slate-900 mt-0.5 leading-relaxed">{activePrompt}</p>
      </div>

      {/* LARGE INTERACTIVE 3D VIEWPORT */}
      <Arena3DViewport
        environmentName={envName}
        skyColor={gameId === 'strategy_arena' ? strategyScenario.skyColor : '#0B1220'}
        cameraPosition={[0, 4.3, 7.8]}
        topOverlay={
          <div className="px-3 py-1.5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700 text-xs text-white font-bold">
            {gameId === 'mystery_detective' && 'Click rigged 3D suspects to interview & click CCTV / Badge / Table to inspect evidence'}
            {gameId === 'strategy_arena' && `Sector Status: [${piles.join(' , ')}] — Click 3D sector pedestals`}
            {gameId === 'observation_lab' && 'Click directly on the anomalous instrument inside the 3D scene'}
            {gameId === 'code_logic' && `Execution Stage: Step ${codeStepIdx}/${codeScenario.stepOutputs.length - 1}`}
            {gameId === 'critical_thinking' && `${criticalScenario.staffName} (${criticalScenario.environmentName})`}
            {gameId === 'escape_room' && `Clues Discovered: ${escapeInspected.length}/3 — Click Desk, Blueprint & Cabinet in 3D`}
          </div>
        }
      >
        {gameId === 'mystery_detective' && (
          <MysteryDetectiveWorld
            scenario={mysteryScenario}
            selectedCharId={selectedCharId}
            onSelectChar={(id) => {
              setSelectedCharId(id);
              setSelectedEvId(null);
            }}
            selectedEvidenceId={selectedEvId}
            onSelectEvidence={(id) => {
              setSelectedEvId(id);
              setSelectedCharId(null);
            }}
          />
        )}
        {gameId === 'strategy_arena' && (
          <StrategyArenaWorld
            scenario={strategyScenario}
            piles={piles}
            selectedPile={selectedPile}
            onSelectPile={setSelectedPile}
          />
        )}
        {gameId === 'observation_lab' && (
          <ObservationWorld
            scenario={obsScenario}
            pickedId={pickedObsId}
            onPickProp={handleVerifyObservation}
          />
        )}
        {gameId === 'code_logic' && (
          <CodePipelineWorld scenario={codeScenario} stepIdx={codeStepIdx} />
        )}
        {gameId === 'critical_thinking' && (
          <CriticalThinkingWorld scenario={criticalScenario} decisionCommitted={submitted && isCorrect} />
        )}
        {gameId === 'escape_room' && (
          <EscapeRoomWorld
            scenario={escapeScenario}
            inspectedIds={escapeInspected}
            onInspectObj={(id) =>
              setEscapeInspected((prev) => (prev.includes(id) ? prev : [...prev, id]))
            }
            unlocked={submitted && isCorrect}
          />
        )}
      </Arena3DViewport>

      {/* Interactive Game Controls */}
      {gameId === 'mystery_detective' && (
        <div className="space-y-4">
          {/* Quick clickable Interview & Evidence Chips */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-[11px] font-extrabold uppercase text-slate-600 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                Interview Suspects &amp; Staff
              </p>
              <div className="flex flex-wrap gap-1.5">
                {mysteryScenario.characters.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCharId(c.id);
                      setSelectedEvId(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                      selectedCharId === c.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-800 border-slate-200 hover:bg-indigo-50'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              {selectedCharacter && (
                <div className="p-3 rounded-xl bg-white border border-indigo-200 text-xs space-y-1">
                  <p className="font-extrabold text-indigo-900">{selectedCharacter.name} ({selectedCharacter.role})</p>
                  <p className="text-slate-700 italic">{selectedCharacter.dialogue}</p>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-[11px] font-extrabold uppercase text-slate-600 flex items-center gap-1.5">
                <FileSearch className="w-3.5 h-3.5 text-emerald-600" />
                Examine 3D Forensic Evidence
              </p>
              <div className="flex flex-wrap gap-1.5">
                {mysteryScenario.evidence.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      setSelectedEvId(ev.id);
                      setSelectedCharId(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                      selectedEvId === ev.id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-800 border-slate-200 hover:bg-emerald-50'
                    }`}
                  >
                    {ev.name}
                  </button>
                ))}
              </div>
              {selectedEvidence && (
                <div className="p-3 rounded-xl bg-white border border-emerald-200 text-xs space-y-1">
                  <p className="font-extrabold text-emerald-900">{selectedEvidence.name}</p>
                  <p className="text-slate-700">{selectedEvidence.findingText}</p>
                </div>
              )}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-indigo-950">Accuse Culprit:</span>
              {mysteryScenario.characters
                .filter((c) => c.id !== 'det_lead')
                .map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setAccusedSuspect(s.name);
                      setSubmitted(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                      accusedSuspect === s.name ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-800 border-slate-200'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
            </div>
            <button
              type="button"
              disabled={!accusedSuspect}
              onClick={handleVerifyMystery}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 disabled:opacity-50 text-white text-xs font-bold"
            >
              Submit Case Conclusion
            </button>
          </div>
        </div>
      )}

      {gameId === 'strategy_arena' && (
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
          <p className="text-xs font-bold text-emerald-800">{strategyLog}</p>
          <div className="flex flex-wrap items-center gap-2">
            {[0, 1, 2].map((pi) => (
              <button
                key={pi}
                type="button"
                onClick={() => {
                  setSelectedPile(pi);
                  setRemoveAmt(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                  selectedPile === pi ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Sector {pi + 1} ({piles[pi]})
              </button>
            ))}
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs font-bold text-slate-600">Deploy/Extract:</span>
              <input
                type="number"
                min={1}
                max={Math.max(1, piles[selectedPile])}
                value={removeAmt}
                onChange={(e) => setRemoveAmt(Number(e.target.value))}
                className="w-16 px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-mono font-bold"
              />
              <button
                type="button"
                disabled={piles[selectedPile] === 0}
                onClick={handlePlayerNimMove}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
              >
                <Swords className="w-3.5 h-3.5" />
                Execute Tactical Move
              </button>
            </div>
          </div>
        </div>
      )}

      {gameId === 'code_logic' && (
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-900 text-cyan-200 font-mono text-xs space-y-1">
            {codeScenario.codeLines.map((ln, idx) => (
              <div key={idx}>{ln}</div>
            ))}
            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCodeStepIdx((s) => Math.min(codeScenario.stepOutputs.length - 1, s + 1))}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-sans font-bold text-xs inline-flex items-center gap-1"
              >
                <StepForward className="w-3.5 h-3.5" />
                Step Execute 3D Pipeline ({codeStepIdx}/{codeScenario.stepOutputs.length - 1})
              </button>
              <button
                type="button"
                onClick={() => setCodeStepIdx(0)}
                className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-sans font-bold text-xs"
              >
                Reset Trace
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {codeScenario.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setSelectedOpt(opt);
                  setSubmitted(false);
                }}
                className={`p-3 rounded-xl border text-xs font-mono font-bold ${
                  selectedOpt === opt ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-800 border-slate-200'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!selectedOpt}
            onClick={handleVerifyChoice}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 disabled:opacity-50 text-white text-xs font-bold"
          >
            Verify Pipeline Output
          </button>
        </div>
      )}

      {gameId === 'critical_thinking' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {criticalScenario.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setSelectedOpt(opt);
                  setSubmitted(false);
                }}
                className={`p-3.5 rounded-2xl border text-left text-xs font-bold ${
                  selectedOpt === opt ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-indigo-50'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!selectedOpt}
            onClick={handleVerifyChoice}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 disabled:opacity-50 text-white text-xs font-bold"
          >
            Commit Decision
          </button>
        </div>
      )}

      {gameId === 'escape_room' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {escapeScenario.objects.map((obj) => {
              const seen = escapeInspected.includes(obj.id);
              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() =>
                    setEscapeInspected((prev) => (prev.includes(obj.id) ? prev : [...prev, obj.id]))
                  }
                  className={`p-3 rounded-2xl border text-left text-xs space-y-1 ${
                    seen ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-amber-50'
                  }`}
                >
                  <p className="font-extrabold">{obj.label}</p>
                  <p className="text-[11px]">{seen ? obj.clueText : 'Click here or inside 3D room to search!'}</p>
                </button>
              );
            })}
          </div>
          <form onSubmit={handleVerifyEscape} className="flex flex-wrap items-center gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <KeyRound className="w-4 h-4 text-fuchsia-600" />
            <input
              type="text"
              maxLength={4}
              value={escapeKeypad}
              onChange={(e) => setEscapeKeypad(e.target.value)}
              placeholder="Enter 3-digit Keypad Code"
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm font-mono font-bold w-56"
            />
            <button
              type="submit"
              disabled={!escapeKeypad.trim()}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white text-xs font-bold disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              Unlock Exit Vault
            </button>
          </form>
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
              {isCorrect ? 'Solved! Progress & Streak Updated' : 'Incorrect Deduction — Inspect Explanation'}
            </span>
          </div>
          <p className="leading-relaxed">
            {gameId === 'mystery_detective'
              ? mysteryScenario.explanation
              : gameId === 'observation_lab'
              ? obsScenario.explanation
              : gameId === 'code_logic'
              ? codeScenario.explanation
              : gameId === 'critical_thinking'
              ? criticalScenario.explanation
              : gameId === 'escape_room'
              ? escapeScenario.explanation
              : strategyLog}
          </p>
        </div>
      )}

      <AILogicCoachPanel
        gameTitle={meta.title}
        activePrompt={activePrompt}
        coachTopic={meta.coachTopic}
        difficulty={difficulty}
        localHints={
          gameId === 'mystery_detective'
            ? mysteryScenario.hints
            : gameId === 'strategy_arena'
            ? strategyScenario.hints
            : gameId === 'code_logic'
            ? codeScenario.hints
            : gameId === 'critical_thinking'
            ? criticalScenario.hints
            : gameId === 'escape_room'
            ? escapeScenario.hints
            : ['Watch which 3D station glows crimson or tilts slightly off-axis.']
        }
        onHintUsed={() => setHintsUsed((h) => h + 1)}
      />
    </div>
  );
};
