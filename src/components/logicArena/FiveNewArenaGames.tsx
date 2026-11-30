import React, { useState, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import {
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Play,
  Sparkles,
  Atom,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  Hourglass,
} from 'lucide-react';
import {
  ArenaCategoryId,
  ArenaDifficulty,
  LOGIC_ARENA_17_GAMES,
} from '../../services/logicArena/logicArenaCatalog';
import {
  generateDisasterScenario,
  generateQuantumScenario,
  generateCyberScenario,
  generateTimeTravelerScenario,
  generateSpaceRescueScenario,
  DisasterMissionScenario,
  QuantumLabScenario,
  CyberHeistScenario,
  TimeTravelerScenario,
  SpaceRescueScenario,
} from '../../services/logicArena/scenarioGeneratorPart2';
import { HumanCharacterSystem } from '../digitalTwin/engine/HumanCharacterSystem';
import { HumanCharacterSpec } from '../../types/digitalTwin';
import { Arena3DViewport } from './Arena3DViewport';
import { AILogicCoachPanel } from './AILogicCoachPanel';

export type Group3NewGameId =
  | 'disaster_mission'
  | 'quantum_lab'
  | 'cyber_heist'
  | 'time_traveler'
  | 'space_rescue';

interface Props {
  gameId: Group3NewGameId;
  difficulty: ArenaDifficulty;
  onAttemptComplete?: (correct: boolean, meta?: { hintsUsed?: number; seconds?: number }) => void;
}

// ============================================================================
// 13. DISASTER MISSION 3D CITY + HELICOPTER + FLOODWATER + HUMAN RESPONDERS
// ============================================================================
const DisasterMissionWorld: React.FC<{
  scenario: DisasterMissionScenario;
  evacActive: boolean;
}> = ({ scenario, evacActive }) => {
  const rotorRef = useRef<THREE.Mesh>(null);
  const chopperRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (rotorRef.current) {
      rotorRef.current.rotation.y += delta * 18;
    }
    if (chopperRef.current) {
      chopperRef.current.position.y = 2.6 + Math.sin(t * 2) * 0.22;
      chopperRef.current.position.x = evacActive ? Math.sin(t * 0.8) * 1.6 : -1.5;
    }
  });

  const crewSpecs: HumanCharacterSpec[] = useMemo(
    () => [
      {
        id: 'dis_resp',
        label: 'Emergency Coordinator',
        role: 'Disaster Response Lead',
        roleType: 'responder',
        locationLabel: 'Command Post',
        floorIndex: 0,
        position: [-2.6, 0, 1.5],
        facingYaw: 0.6,
        status: evacActive ? 'improved' : 'critical',
        statusLabel: evacActive ? 'Routes Cleared' : 'Coordinating Evac',
        situation: scenario.prompt,
        affectedSystems: [scenario.environmentName],
        supportAvailable: 'Helicopter & Relief Convoy',
        animationMode: evacActive ? 'assist' : 'work',
      },
      {
        id: 'dis_res',
        label: 'Stranded Citizen',
        role: 'District Resident',
        roleType: 'resident',
        locationLabel: 'Elevated Refuge',
        floorIndex: 0,
        position: [2.2, 0.35, -0.5],
        facingYaw: -0.9,
        status: evacActive ? 'improved' : 'attention',
        statusLabel: evacActive ? 'Boarding Rescue' : 'Awaiting Transport',
        situation: 'Waiting at shelter platform.',
        affectedSystems: ['Shelter Access'],
        supportAvailable: 'Rescue Chopper',
        animationMode: 'idle',
      },
    ],
    [scenario.environmentName, scenario.prompt, evacActive]
  );

  const waterColor = scenario.disasterType === 'flood' || scenario.disasterType === 'cyclone' ? '#0284C7' : '#334155';

  return (
    <group position={[0, -0.7, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 16]} />
        <meshStandardMaterial color={waterColor} transparent opacity={0.88} roughness={0.25} />
      </mesh>
      {/* Elevated Roadway / Damaged Bridge Span */}
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <boxGeometry args={[9.5, 0.35, 2.6]} />
        <meshStandardMaterial color="#475569" roughness={0.7} />
      </mesh>
      {/* Shelter Tower */}
      <mesh position={[2.6, 1.1, -1.6]} castShadow>
        <boxGeometry args={[2.2, 2.2, 2.0]} />
        <meshStandardMaterial color="#CBD5E1" />
      </mesh>
      {/* Emergency Vehicle */}
      <group position={[-1.2, 0.65, 0.2]}>
        <mesh castShadow>
          <boxGeometry args={[1.6, 0.75, 0.85]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.35, 0.14, 0.35]} />
          <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={0.8} />
        </mesh>
      </group>
      {/* Rescue Helicopter */}
      <group ref={chopperRef} position={[-1.5, 2.6, -0.8]}>
        <mesh castShadow>
          <boxGeometry args={[1.6, 0.65, 0.75]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        <mesh position={[-1.2, 0.08, 0]}>
          <boxGeometry args={[1.0, 0.16, 0.16]} />
          <meshStandardMaterial color="#FBBF24" />
        </mesh>
        <mesh ref={rotorRef} position={[0, 0.46, 0]}>
          <boxGeometry args={[3.2, 0.05, 0.22]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
      </group>

      <HumanCharacterSystem characters={crewSpecs} selectedCharacterId={null} onSelectCharacter={() => {}} />
    </group>
  );
};

// ============================================================================
// 14. QUANTUM LAB 3D BLOCH SPHERE + ENTANGLEMENT PARTNER + PHYSICIST
// ============================================================================
const QuantumLabWorld: React.FC<{
  qubitState: '0' | '1' | 'plus' | 'minus';
  zPhase: number;
  highlight: boolean;
}> = ({ qubitState, zPhase, highlight }) => {
  const vecRef = useRef<THREE.Group>(null);
  useFrame(() => {
    if (vecRef.current) {
      const targetX = qubitState === '0' ? 0 : qubitState === '1' ? Math.PI : Math.PI / 2;
      const targetZ = qubitState === 'minus' ? Math.PI / 2 : qubitState === 'plus' ? -Math.PI / 2 : 0;
      vecRef.current.rotation.x = THREE.MathUtils.lerp(vecRef.current.rotation.x, targetX, 0.12);
      vecRef.current.rotation.z = THREE.MathUtils.lerp(vecRef.current.rotation.z, targetZ, 0.12);
      vecRef.current.rotation.y = THREE.MathUtils.lerp(vecRef.current.rotation.y, zPhase * Math.PI, 0.12);
    }
  });

  const scientistSpecs: HumanCharacterSpec[] = useMemo(
    () => [
      {
        id: 'qnt_phys',
        label: 'Dr. Kavita (Quantum Physicist)',
        role: 'Cryo Optics Lead',
        roleType: 'doctor',
        locationLabel: 'Cryo Console',
        floorIndex: 0,
        position: [-3.4, -0.65, 1.4],
        facingYaw: 0.75,
        status: highlight ? 'improved' : 'normal',
        statusLabel: 'Calibrating Microwave Pulses',
        situation: 'Applying Pauli-X, Hadamard H & Phase Z gates.',
        affectedSystems: ['Bloch Qubit #1'],
        supportAvailable: 'Gate Fidelity 99.8%',
        animationMode: 'work',
      },
    ],
    [highlight]
  );

  return (
    <group position={[0, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.7, 0]}>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color="#070C1A" />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.65, 28, 28]} />
        <meshStandardMaterial color={highlight ? '#10B981' : '#38BDF8'} wireframe transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.65, 0.025, 12, 64]} />
        <meshBasicMaterial color="#A855F7" />
      </mesh>
      <group ref={vecRef}>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 1.5, 12]} />
          <meshStandardMaterial color="#C084FC" emissive="#9333EA" emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[0, 1.62, 0]}>
          <coneGeometry args={[0.18, 0.36, 16]} />
          <meshStandardMaterial color="#F472B6" emissive="#EC4899" emissiveIntensity={0.85} />
        </mesh>
      </group>
      <Text position={[0, 2.05, 0]} fontSize={0.24} color="#E0F2FE" anchorX="center">|0⟩</Text>
      <Text position={[0, -2.05, 0]} fontSize={0.24} color="#FBCFE8" anchorX="center">|1⟩</Text>
      <Text position={[2.1, 0, 0]} fontSize={0.22} color="#C4B5FD" anchorX="center">|+⟩</Text>
      <Text position={[-2.1, 0, 0]} fontSize={0.22} color="#FDA4AF" anchorX="center">|−⟩</Text>

      <HumanCharacterSystem characters={scientistSpecs} selectedCharacterId={null} onSelectCharacter={() => {}} />
    </group>
  );
};

// ============================================================================
// 15, 16, 17 3D WORLDS (Cyber Heist SOC, Time Traveler Portals, Space Rescue)
// ============================================================================
const CyberTimeSpaceWorld: React.FC<{
  gameId: 'cyber_heist' | 'time_traveler' | 'space_rescue';
  cyberScenario?: CyberHeistScenario;
  portBlocked: boolean;
  onTogglePort: () => void;
  timeScenario?: TimeTravelerScenario;
  spaceScenario?: SpaceRescueScenario;
  burnOffset: number;
  highlight: boolean;
}> = ({
  gameId,
  cyberScenario,
  portBlocked,
  onTogglePort,
  timeScenario,
  spaceScenario,
  burnOffset,
  highlight,
}) => {
  const animRef = useRef<THREE.Group>(null);
  const packetRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (animRef.current) {
      animRef.current.rotation.y = t * 0.35;
    }
    if (packetRef.current) {
      packetRef.current.position.x = ((t * 2.2) % 6) - 3;
    }
  });

  const actorSpecs: HumanCharacterSpec[] = useMemo(
    () => [
      {
        id: `actor_${gameId}`,
        label:
          gameId === 'cyber_heist'
            ? 'SOC Security Analyst'
            : gameId === 'time_traveler'
            ? 'Chrono Archivist'
            : 'EVA Rescue Astronaut',
        role:
          gameId === 'cyber_heist'
            ? 'Cyber Defense Lead'
            : gameId === 'time_traveler'
            ? 'Timeline Engineer'
            : 'Orbital Commander',
        roleType:
          gameId === 'cyber_heist'
            ? 'technician'
            : gameId === 'time_traveler'
            ? 'teacher'
            : 'astronaut',
        locationLabel: 'Primary Station',
        floorIndex: 0,
        position: [-3.4, -0.6, 1.5],
        facingYaw: 0.7,
        status: highlight ? 'improved' : 'normal',
        statusLabel: highlight ? 'Mission Safe' : 'Active Operations',
        situation: 'Executing 3D operations.',
        affectedSystems: [gameId],
        supportAvailable: 'Telemetry Online',
        animationMode: 'work',
      },
    ],
    [gameId, highlight]
  );

  if (gameId === 'cyber_heist' && cyberScenario) {
    return (
      <group position={[0, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.65, 0]}>
          <planeGeometry args={[20, 14]} />
          <meshStandardMaterial color="#07111A" />
        </mesh>
        {/* Server Racks */}
        {[-2.4, 2.4].map((x, i) => (
          <mesh key={i} position={[x, 0.55, -1.2]} castShadow>
            <boxGeometry args={[1.2, 2.2, 1.0]} />
            <meshStandardMaterial color="#1E293B" metalness={0.5} />
          </mesh>
        ))}
        {/* Interactive Clickable Firewall Node in 3D */}
        <group
          position={[0, 0.7, -0.6]}
          onClick={(e) => {
            e.stopPropagation();
            onTogglePort();
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[1.6, 1.8, 0.35]} />
            <meshStandardMaterial
              color={portBlocked ? '#10B981' : '#EF4444'}
              emissive={portBlocked ? '#059669' : '#B91C1C'}
              emissiveIntensity={0.55}
            />
          </mesh>
          <Text position={[0, 1.25, 0]} fontSize={0.22} color="#FFFFFF" anchorX="center">
            {portBlocked ? `PORT ${cyberScenario.roguePort} BLOCKED` : `CLICK FIREWALL: DENY ${cyberScenario.roguePort}`}
          </Text>
        </group>
        {/* Animated Data Packet */}
        <mesh ref={packetRef} position={[0, 0.6, 0.6]}>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshStandardMaterial color={portBlocked ? '#10B981' : '#F43F5E'} emissive={portBlocked ? '#10B981' : '#E11D48'} emissiveIntensity={0.8} />
        </mesh>
        <HumanCharacterSystem characters={actorSpecs} selectedCharacterId={null} onSelectCharacter={() => {}} />
      </group>
    );
  }

  if (gameId === 'time_traveler' && timeScenario) {
    return (
      <group position={[0, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.65, 0]}>
          <planeGeometry args={[20, 14]} />
          <meshStandardMaterial color="#130924" />
        </mesh>
        {timeScenario.eventsOrder.map((ev, i) => (
          <group key={ev} position={[-2.7 + i * 1.8, 0.6, -0.5]}>
            <mesh>
              <torusGeometry args={[0.62, 0.14, 14, 32]} />
              <meshStandardMaterial
                color={highlight ? '#10B981' : '#A855F7'}
                emissive={highlight ? '#10B981' : '#7E22CE'}
                emissiveIntensity={0.65}
              />
            </mesh>
            <Text position={[0, 1.0, 0]} fontSize={0.18} color="#F3E8FF" anchorX="center" maxWidth={1.6}>
              {i + 1}. {ev}
            </Text>
          </group>
        ))}
        <HumanCharacterSystem characters={actorSpecs} selectedCharacterId={null} onSelectCharacter={() => {}} />
      </group>
    );
  }

  // SPACE RESCUE 3D ORBIT + STATION + RESCUE CAPSULE
  return (
    <group position={[0, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.65, 0]}>
        <planeGeometry args={[22, 16]} />
        <meshStandardMaterial color="#020617" />
      </mesh>
      <group ref={animRef}>
        <mesh position={[0, 0.6, -1.2]}>
          <sphereGeometry args={[1.05, 28, 28]} />
          <meshStandardMaterial color="#2563EB" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.6, -1.2]} rotation={[Math.PI / 2.2, 0, 0]}>
          <torusGeometry args={[2.3, 0.04, 12, 64]} />
          <meshBasicMaterial color={highlight ? '#10B981' : '#38BDF8'} />
        </mesh>
      </group>
      {/* Target Space Station */}
      <group position={[2.2, 0.9, -1.0]}>
        <mesh>
          <cylinderGeometry args={[0.35, 0.35, 1.5, 16]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.2, 0.08, 0.55]} />
          <meshStandardMaterial color="#1D4ED8" metalness={0.6} />
        </mesh>
        <Text position={[0, 1.0, 0]} fontSize={0.2} color="#BAE6FD" anchorX="center">
          STATION ({spaceScenario?.o2ReserveKg} kg O2)
        </Text>
      </group>
      {/* Rescue Shuttle moving closer with Burn slider */}
      <group position={[-2.2 + burnOffset * 0.36, 0.9, 0.4]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh>
          <coneGeometry args={[0.28, 0.85, 14]} />
          <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={0.35} />
        </mesh>
      </group>
      <HumanCharacterSystem characters={actorSpecs} selectedCharacterId={null} onSelectCharacter={() => {}} />
    </group>
  );
};

export const FiveNewArenaGames: React.FC<Props> = ({
  gameId,
  difficulty,
  onAttemptComplete,
}) => {
  const meta = useMemo(
    () => LOGIC_ARENA_17_GAMES.find((g) => g.id === (gameId as ArenaCategoryId))!,
    [gameId]
  );

  const [sessionKey, setSessionKey] = useState<{ seed: number; gameId: Group3NewGameId; diff: ArenaDifficulty }>({
    seed: 309123,
    gameId,
    diff: difficulty,
  });

  const effectiveSeed =
    sessionKey.gameId === gameId && sessionKey.diff === difficulty
      ? sessionKey.seed
      : (sessionKey.seed + gameId.length * 7331 + difficulty.length * 1013) >>> 0;

  const disasterScenario = useMemo(() => generateDisasterScenario(effectiveSeed, difficulty), [effectiveSeed, difficulty]);
  const quantumScenario = useMemo(() => generateQuantumScenario(effectiveSeed + 23, difficulty), [effectiveSeed, difficulty]);
  const cyberScenario = useMemo(() => generateCyberScenario(effectiveSeed + 41, difficulty), [effectiveSeed, difficulty]);
  const timeScenario = useMemo(() => generateTimeTravelerScenario(effectiveSeed + 67), [effectiveSeed]);
  const spaceScenario = useMemo(() => generateSpaceRescueScenario(effectiveSeed + 89, difficulty), [effectiveSeed, difficulty]);

  const [qubitState, setQubitState] = useState<'0' | '1' | 'plus' | 'minus'>('0');
  const [zPhase, setZPhase] = useState(0);
  const [portBlocked, setPortBlocked] = useState(false);
  const [burnOffset, setBurnOffset] = useState(2);

  const [selectedOpt, setSelectedOpt] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const startTimeRef = useRef<number>(0);

  const handleNewScene = () => {
    const nextSeed = ((effectiveSeed * 1664525 + 1013904223) >>> 0) % 999999 + 19;
    setSessionKey({ seed: nextSeed, gameId, diff: difficulty });
    setQubitState('0');
    setZPhase(0);
    setPortBlocked(false);
    setBurnOffset(2);
    setSelectedOpt('');
    setSubmitted(false);
    setIsCorrect(false);
    setHighlight(false);
    setHintsUsed(0);
    startTimeRef.current = Date.now();
  };

  const applyQuantumGate = (g: 'X' | 'H' | 'Z' | 'RESET') => {
    if (g === 'RESET') {
      setQubitState('0');
      setZPhase(0);
    } else if (g === 'X') {
      setQubitState((s) => (s === '0' ? '1' : s === '1' ? '0' : s));
    } else if (g === 'H') {
      setQubitState((s) => (s === '0' ? 'plus' : s === '1' ? 'minus' : s === 'plus' ? '0' : '1'));
    } else if (g === 'Z') {
      setZPhase((p) => (p + 1) % 2);
      setQubitState((s) => (s === 'plus' ? 'minus' : s === 'minus' ? 'plus' : s));
    }
  };

  const activeData = useMemo(() => {
    if (gameId === 'disaster_mission') {
      return {
        env: disasterScenario.environmentName,
        prompt: disasterScenario.prompt,
        options: disasterScenario.options,
        answer: disasterScenario.correctAnswer,
        expl: disasterScenario.explanation,
        hints: disasterScenario.hints,
      };
    }
    if (gameId === 'quantum_lab') {
      return {
        env: quantumScenario.environmentName,
        prompt: quantumScenario.gateQuestion,
        options: quantumScenario.options,
        answer: quantumScenario.correctAnswer,
        expl: quantumScenario.explanation,
        hints: quantumScenario.hints,
      };
    }
    if (gameId === 'cyber_heist') {
      return {
        env: cyberScenario.environmentName,
        prompt: cyberScenario.prompt,
        options: cyberScenario.options,
        answer: cyberScenario.correctAnswer,
        expl: cyberScenario.explanation,
        hints: cyberScenario.hints,
      };
    }
    if (gameId === 'time_traveler') {
      return {
        env: timeScenario.environmentName,
        prompt: timeScenario.prompt,
        options: timeScenario.options,
        answer: timeScenario.correctAnswer,
        expl: timeScenario.explanation,
        hints: timeScenario.hints,
      };
    }
    return {
      env: spaceScenario.environmentName,
      prompt: spaceScenario.prompt,
      options: spaceScenario.options,
      answer: spaceScenario.correctAnswer,
      expl: spaceScenario.explanation,
      hints: spaceScenario.hints,
    };
  }, [gameId, disasterScenario, quantumScenario, cyberScenario, timeScenario, spaceScenario]);

  const handleVerify = () => {
    if (!selectedOpt) return;
    const ok = selectedOpt === activeData.answer;
    setIsCorrect(ok);
    setSubmitted(true);
    setHighlight(true);
    const secs = !startTimeRef.current ? 18 : Math.max(2, Math.round((Date.now() - startTimeRef.current) / 1000));
    onAttemptComplete?.(ok, { hintsUsed, seconds: secs });
  };

  const HeaderIcon =
    gameId === 'quantum_lab'
      ? Atom
      : gameId === 'space_rescue'
      ? Rocket
      : gameId === 'cyber_heist'
      ? ShieldCheck
      : gameId === 'time_traveler'
      ? Hourglass
      : ShieldAlert;

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-blue-600 to-violet-600 text-white inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>NEW ARENA MISSION</span>
            </span>
            <span className="text-[11px] font-bold text-slate-500 uppercase">
              {activeData.env} • Seed #{effectiveSeed % 10000} • {difficulty}
            </span>
          </div>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">{meta.title}</h2>
        </div>

        <button
          type="button"
          onClick={handleNewScene}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Scenario</span>
        </button>
      </div>

      {/* Mission Brief */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white space-y-1.5 shadow-sm">
        <p className="text-[11px] uppercase font-extrabold text-cyan-300 flex items-center gap-1.5">
          <HeaderIcon className="w-3.5 h-3.5" />
          <span>{activeData.env}</span>
        </p>
        <p className="text-sm font-medium leading-relaxed text-slate-100">{activeData.prompt}</p>
      </div>

      {/* LARGE INTERACTIVE 3D VIEWPORT */}
      <Arena3DViewport
        environmentName={activeData.env}
        cameraPosition={[0, 2.8, 6.8]}
        topOverlay={
          gameId === 'quantum_lab' ? (
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-700">
              <span className="text-[11px] font-mono font-bold text-cyan-300 px-2">State: |{qubitState}⟩</span>
              <button type="button" onClick={() => applyQuantumGate('X')} className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-bold">X Gate</button>
              <button type="button" onClick={() => applyQuantumGate('H')} className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold">H Gate</button>
              <button type="button" onClick={() => applyQuantumGate('Z')} className="px-2.5 py-1 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-[11px] font-bold">Z Gate</button>
              <button type="button" onClick={() => applyQuantumGate('RESET')} className="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-bold">Reset |0⟩</button>
            </div>
          ) : (
            <div className="px-3 py-1.5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700 text-xs text-white font-bold">
              {gameId === 'cyber_heist'
                ? 'Click the 3D Firewall Node directly inside the SOC Server Room to isolate intrusion'
                : 'Drag 3D viewport to inspect operators, craft & telemetry'}
            </div>
          )
        }
        bottomRightOverlay={
          <button
            type="button"
            onClick={() => setHighlight(true)}
            className="px-3 py-1.5 rounded-xl bg-emerald-600/95 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Activate 3D Response</span>
          </button>
        }
      >
        {gameId === 'disaster_mission' && (
          <DisasterMissionWorld scenario={disasterScenario} evacActive={highlight} />
        )}
        {gameId === 'quantum_lab' && (
          <QuantumLabWorld qubitState={qubitState} zPhase={zPhase} highlight={highlight} />
        )}
        {(gameId === 'cyber_heist' || gameId === 'time_traveler' || gameId === 'space_rescue') && (
          <CyberTimeSpaceWorld
            gameId={gameId}
            cyberScenario={cyberScenario}
            portBlocked={portBlocked}
            onTogglePort={() => setPortBlocked((b) => !b)}
            timeScenario={timeScenario}
            spaceScenario={spaceScenario}
            burnOffset={burnOffset}
            highlight={highlight}
          />
        )}
      </Arena3DViewport>

      {gameId === 'space_rescue' && (
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2">
          <div className="flex justify-between text-xs font-extrabold text-slate-800">
            <span>Rescue Capsule Orbital Burn Alignment</span>
            <span className="font-mono text-blue-700">{burnOffset}0% Thrust Vector</span>
          </div>
          <input
            type="range"
            min={0}
            max={10}
            value={burnOffset}
            onChange={(e) => setBurnOffset(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
      )}

      {/* Decision Options */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {activeData.options.map((opt) => (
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
          onClick={handleVerify}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 disabled:opacity-50 text-white text-xs font-bold shadow-sm"
        >
          Execute &amp; Verify Mission
        </button>
      </div>

      {submitted && (
        <div
          className={`rounded-2xl p-4 text-xs space-y-1 border ${
            isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold">
            {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
            <span>{isCorrect ? 'Mission Accomplished! Progress Updated' : `Optimal Answer: ${activeData.answer}`}</span>
          </div>
          <p className="leading-relaxed">{activeData.expl}</p>
        </div>
      )}

      <AILogicCoachPanel
        gameTitle={meta.title}
        activePrompt={activeData.prompt}
        coachTopic={meta.coachTopic}
        difficulty={difficulty}
        localHints={activeData.hints}
        onHintUsed={() => setHintsUsed((h) => h + 1)}
      />
    </div>
  );
};
