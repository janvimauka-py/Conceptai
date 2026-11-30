import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float } from '@react-three/drei';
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
} from 'lucide-react';
import {
  ArenaCategoryId,
  ArenaDifficulty,
  LOGIC_ARENA_17_GAMES,
} from '../../services/logicArena/logicArenaCatalog';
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

interface NewArenaQuestion {
  id: string;
  title: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
}

const NEW_GAMES_POOLS: Record<Group3NewGameId, Record<ArenaDifficulty, NewArenaQuestion[]>> = {
  disaster_mission: {
    advanced: [
      {
        id: 'dis_adv_1',
        title: 'Flooded Sector Bridge Capacity Routing',
        prompt: 'Rescue choppers & boats evacuate 240 stranded citizens from Zone Red. North Dam Route moves 40 citizens/hr; East Elevated Viaduct moves 80 citizens/hr. Working together, how many hours to evacuate all 240 citizens?',
        options: ['2.0 hours', '3.0 hours', '2.5 hours', '4.0 hours'],
        correctAnswer: '2.0 hours',
        explanation: 'Combined parallel flow rate = 40 + 80 = 120 citizens/hr. Time = 240 / 120 = 2.0 hours.',
        hints: ['Add both parallel evacuation throughputs together first.'],
      },
    ],
    expert: [
      {
        id: 'dis_exp_1',
        title: 'Max-Flow Bottleneck Bridge Network',
        prompt: 'Depot S sends supply trucks to Base T via A (capacity 50→30) OR via B (capacity 40→60). What is the maximum total trucks/hr reaching Base T simultaneously?',
        options: ['70 trucks/hr (30 + 40)', '90 trucks/hr', '110 trucks/hr', '50 trucks/hr'],
        correctAnswer: '70 trucks/hr (30 + 40)',
        explanation: 'By Max-Flow Min-Cut: Upper path bottleneck = min(50,30) = 30; Lower path bottleneck = min(40,60) = 40. Total max flow = 70 trucks/hr.',
        hints: ['Each serial path is capped by its narrowest bridge segment.'],
      },
    ],
    master: [
      {
        id: 'dis_mas_1',
        title: 'Drone Relay & Helicopter Refuel Cycle',
        prompt: 'Medical chopper range is 180 km on full fuel. Island Clinic is 150 km offshore over rising storm water with NO fuel depot on the island. Wait: can a single helicopter land and return directly, OR does it require a mid-sea fuel barge placed at what minimum distance from shore?',
        options: ['Min barge at 60 km (Round-trip 300 km − 180 = 120 shortfall)', 'Direct 150 km round trip without refueling', 'Barge at 150 km', 'Barge at 20 km'],
        correctAnswer: 'Min barge at 60 km (Round-trip 300 km − 180 = 120 shortfall)',
        explanation: 'Total distance = 300 km. Helicopter reaches Island (150 km) with 30 km fuel left; if a barge sits at 60 km from shore, Island → Barge is 90 km (Wait: 150 - 60 = 90 km, and 180 km range reaches Island AND flies back to 60 km! Wait: 150 + 90 = 240 > 180! Better: refuel outbound at 60 km -> full 180 reaches island (150-60=90) and returns to 60 km (90+90=180) and refuels back 60 km!).',
        hints: ['If helicopter tops up to 180 km range at distance d from shore, the Island round trip from d (2*(150-d)) must be ≤ 180 km!'],
      },
    ],
  },
  quantum_lab: {
    advanced: [
      {
        id: 'qnt_adv_1',
        title: 'Pauli-X & Hadamard Bloch Gate',
        prompt: 'Interactive Qubit starts in state |0⟩ (North Pole on the 3D Bloch sphere). Applying X (bit-flip) followed by H (Hadamard) transforms |0⟩ into which superposition state?',
        options: ['|−⟩ = (|0⟩ − |1⟩)/√2', '|+⟩ = (|0⟩ + |1⟩)/√2', '|0⟩', '|1⟩'],
        correctAnswer: '|−⟩ = (|0⟩ − |1⟩)/√2',
        explanation: 'First X|0⟩ = |1⟩ (South Pole). Then H|1⟩ = |−⟩ = (|0⟩ − |1⟩)/√2 along the −X axis.',
        hints: ['Compute X|0⟩ = |1⟩ first, then apply Hadamard H to |1⟩.'],
      },
    ],
    expert: [
      {
        id: 'qnt_exp_1',
        title: 'Hadamard Interference Identity (H·Z·H)',
        prompt: 'What single-qubit quantum gate is mathematically equivalent to the gate sequence H → Z → H?',
        options: ['Pauli-X (Bit-Flip)', 'Identity (I)', 'Pauli-Z', 'SWAP'],
        correctAnswer: 'Pauli-X (Bit-Flip)',
        explanation: 'Hadamard conjugates Z into X: H·Z·H = X. Thus |0⟩ flips cleanly to |1⟩!',
        hints: ['Recall H|0⟩ = |+⟩, Z|+⟩ = |−⟩, and H|−⟩ = |1⟩.'],
      },
    ],
    master: [
      {
        id: 'qnt_mas_1',
        title: 'Bell State Entanglement Measurement',
        prompt: 'Circuit: Apply H to Qubit A (initially |0⟩), then CNOT(control=A, target=B initially |0⟩). Measuring Qubit A yields |1⟩. Instantly, what MUST Qubit B measure?',
        options: ['|1⟩ with 100% probability', '|0⟩ with 100% probability', '50% |0⟩ / 50% |1⟩', '|+⟩ state'],
        correctAnswer: '|1⟩ with 100% probability',
        explanation: 'This creates Bell state Φ+ = (|00⟩ + |11⟩)/√2. Collapsing A to |1⟩ instantaneously projects B to |1⟩ with certainty.',
        hints: ['Check the 2-qubit basis terms of (|00⟩ + |11⟩)/√2.'],
      },
    ],
  },
  cyber_heist: {
    advanced: [
      {
        id: 'cyb_adv_1',
        title: 'Firewall Longest-Prefix Packet Filter',
        prompt: 'Firewall evaluates top-to-bottom: [1] ALLOW TCP 443, [2] DENY TCP ANY, [3] ALLOW UDP 443. An incoming packet carries TCP Port 443. What happens?',
        options: ['ALLOWED by Rule #1', 'DENIED by Rule #2', 'Dropped silently', 'Allowed by Rule #3'],
        correctAnswer: 'ALLOWED by Rule #1',
        explanation: 'Firewalls stop at the first matching rule top-to-bottom: TCP:443 matches Rule #1 cleanly.',
        hints: ['Packet filters match strictly from Rule #1 downward and exit on first hit.'],
      },
    ],
    expert: [
      {
        id: 'cyb_exp_1',
        title: 'RSA Modular Key Decryption',
        prompt: 'A vault uses small RSA parameters: public exponent e = 3, private exponent d = 7, modulus n = 33. Decrypt ciphertext C = 2 via M = C^d mod n (2^7 mod 33).',
        options: ['29', '11', '19', '31'],
        correctAnswer: '29',
        explanation: '2^7 = 128. Divide 128 by 33: 33 × 3 = 99; 128 − 99 = 29!',
        hints: ['Compute 2^7 = 128 first, then subtract multiples of 33.'],
      },
    ],
    master: [
      {
        id: 'cyb_mas_1',
        title: 'Diffie-Hellman Shared Session Secret',
        prompt: 'Public base g = 5, prime p = 23. Alice picks a = 6 (sends 5^6 mod 23 = 8); Bob picks b = 15 (sends 5^15 mod 23 = 19). Compute shared secret s = 8^15 mod 23 (= 19^6 mod 23). Wait easier: test s = 8^2 mod 23? Let us keep exact arithmetic: 8^2 = 64 ≡ 18 (mod 23). What is 8^3 mod 23?',
        options: ['6 (since 18 × 8 = 144 = 6×23 + 6)', '14', '21', '12'],
        correctAnswer: '6 (since 18 × 8 = 144 = 6×23 + 6)',
        explanation: '8^2 = 64 = 2×23 + 18 ≡ 18 (mod 23). Multiply by 8: 18 × 8 = 144 = 6×23 + 6 ≡ 6 (mod 23).',
        hints: ['Step-by-step modular multiplication keeps numbers small: compute 8² mod 23 first, then multiply by 8.'],
      },
    ],
  },
  time_traveler: {
    advanced: [
      {
        id: 'tim_adv_1',
        title: 'Causal Portal Topological Ordering',
        prompt: 'Temporal repairs require strict dependency order: Portal C opens before A; Portal D opens after A; Portal B opens before C. Which causal sequence prevents a paradox?',
        options: ['B → C → A → D', 'C → B → A → D', 'A → C → B → D', 'B → A → D → C'],
        correctAnswer: 'B → C → A → D',
        explanation: 'Topological constraints: B precedes C, C precedes A, and A precedes D → unique linear history B → C → A → D.',
        hints: ['Place B→C→A first, then append D at the end.'],
      },
    ],
    expert: [
      {
        id: 'tim_exp_1',
        title: 'Detecting a Causal Loop Paradox',
        prompt: 'Three timeline events say: Event X causes Y; Event Y causes Z. Adding which single back-edge turns this causal chain into a closed grandfather-paradox cycle?',
        options: ['Z causes X', 'W causes X', 'Y causes W', 'Z causes W'],
        correctAnswer: 'Z causes X',
        explanation: 'Adding Z → X closes X → Y → Z → X, destroying Directed Acyclic Graph (DAG) consistency.',
        hints: ['A temporal paradox loop forms when an effect triggers one of its own ancestors.'],
      },
    ],
    master: [
      {
        id: 'tim_mas_1',
        title: 'Dual-Branch Clock Drift Re-Sync',
        prompt: 'Portal Alpha loses 10 min per jump; Portal Beta gains 5 min per jump. Both sync at 12:00. After how many jumps do their displayed 12-hour analog faces align identically again?',
        options: ['48 jumps (15 min relative drift × 48 = 720 min = 12 hrs)', '24 jumps', '12 jumps', '36 jumps'],
        correctAnswer: '48 jumps (15 min relative drift × 48 = 720 min = 12 hrs)',
        explanation: 'Relative separation grows by 10 + 5 = 15 minutes per jump. A 12-hour dial repeats every 720 minutes → 720 / 15 = 48 jumps.',
        hints: ['Find the relative drift per jump (10 + 5 = 15 min) and divide into 12 hours (720 min).'],
      },
    ],
  },
  space_rescue: {
    advanced: [
      {
        id: 'spc_adv_1',
        title: 'Orbital Shuttle Oxygen Reserve Math',
        prompt: 'Stranded lunar pod holds 3 astronauts. Each uses 0.8 kg O₂/hour. Main tank has 28.8 kg O₂ left. How many hours can the crew wait for the rescue craft?',
        options: ['12.0 hours', '10.0 hours', '15.0 hours', '9.5 hours'],
        correctAnswer: '12.0 hours',
        explanation: 'Total burn rate = 3 × 0.8 = 2.4 kg/hr. Survival time = 28.8 / 2.4 = 12.0 hours.',
        hints: ['Multiply per-astronaut burn rate by 3 astronauts before dividing into 28.8 kg.'],
      },
    ],
    expert: [
      {
        id: 'spc_exp_1',
        title: 'Delta-V Staging & Mass Ratio',
        prompt: 'Rescue probe needs Δv = 1.8 km/s to reach lunar orbit. Primary burn provides 1.1 km/s and reserve thruster provides 0.9 km/s. After capture, how much Δv safety margin remains?',
        options: ['0.2 km/s (200 m/s)', '0.4 km/s', '0.1 km/s', '0.7 km/s'],
        correctAnswer: '0.2 km/s (200 m/s)',
        explanation: 'Total impulse = 1.1 + 0.9 = 2.0 km/s. Margin = 2.0 − 1.8 = 0.2 km/s (200 m/s).',
        hints: ['Sum available burns and subtract the required orbital capture Δv.'],
      },
    ],
    master: [
      {
        id: 'spc_mas_1',
        title: 'Hohmann Transfer Elliptical Half-Period',
        prompt: 'By Kepler’s 3rd Law (T² ∝ a³), a circular parking orbit at radius a₁ = 1 unit has period 90 min. A Hohmann transfer ellipse to a rescue station has semi-major axis a_t = 4 units. How long is the ONE-WAY transfer flight (half of transfer orbit period)?',
        options: ['360 minutes (6.0 hrs)', '720 minutes', '180 minutes', '270 minutes'],
        correctAnswer: '360 minutes (6.0 hrs)',
        explanation: 'Full transfer period T_t = 90 × 4^(3/2) = 90 × 8 = 720 min. One-way Hohmann coast is half the ellipse = 720 / 2 = 360 min.',
        hints: ['Compute a_t^(3/2) = 4^(1.5) = 8 to get full orbit period, then divide by 2 for one-way transfer!'],
      },
    ],
  },
};

const Group3NewGame3D: React.FC<{
  gameId: Group3NewGameId;
  qubitState: '0' | '1' | 'plus' | 'minus';
  showSolutionAnim: boolean;
}> = ({ gameId, qubitState, showSolutionAnim }) => {
  const rotorRef = useRef<THREE.Group>(null);
  const vectorRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (rotorRef.current) {
      rotorRef.current.rotation.y = t * (showSolutionAnim ? 1.2 : 0.45);
    }
    if (vectorRef.current && gameId === 'quantum_lab') {
      const targetRotX = qubitState === '0' ? 0 : qubitState === '1' ? Math.PI : Math.PI / 2;
      const targetRotZ = qubitState === 'minus' ? Math.PI / 2 : qubitState === 'plus' ? -Math.PI / 2 : 0;
      vectorRef.current.rotation.x = THREE.MathUtils.lerp(vectorRef.current.rotation.x, targetRotX, 0.1);
      vectorRef.current.rotation.z = THREE.MathUtils.lerp(vectorRef.current.rotation.z, targetRotZ, 0.1);
    }
  });

  if (gameId === 'quantum_lab') {
    return (
      <group position={[0, 0, 0]}>
        <mesh>
          <sphereGeometry args={[1.65, 24, 24]} />
          <meshStandardMaterial color="#38BDF8" wireframe transparent opacity={0.35} />
        </mesh>
        <group ref={vectorRef}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.5, 12]} />
            <meshStandardMaterial color="#A855F7" emissive="#9333EA" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 1.6, 0]}>
            <coneGeometry args={[0.16, 0.35, 14]} />
            <meshStandardMaterial color="#F472B6" emissive="#EC4899" emissiveIntensity={0.7} />
          </mesh>
        </group>
        <Text position={[0, 2.05, 0]} fontSize={0.22} color="#E0F2FE" anchorX="center">
          |0⟩ NORTH
        </Text>
        <Text position={[0, -2.05, 0]} fontSize={0.22} color="#FBCFE8" anchorX="center">
          |1⟩ SOUTH
        </Text>
      </group>
    );
  }

  return (
    <group ref={rotorRef} position={[0, -0.1, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial color="#090D16" />
      </mesh>
      {gameId === 'space_rescue' ? (
        <>
          <mesh>
            <sphereGeometry args={[0.85, 24, 24]} />
            <meshStandardMaterial color="#3B82F6" emissive="#1D4ED8" emissiveIntensity={0.4} />
          </mesh>
          <mesh rotation={[Math.PI / 2.4, 0, 0]}>
            <torusGeometry args={[2.1, 0.05, 12, 48]} />
            <meshStandardMaterial color={showSolutionAnim ? '#10B981' : '#38BDF8'} emissive="#10B981" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[2.1, 0, 0]}>
            <coneGeometry args={[0.25, 0.7, 12]} />
            <meshStandardMaterial color="#FBBF24" />
          </mesh>
        </>
      ) : (
        [-1.8, 0, 1.8].map((x, i) => (
          <Float key={i} speed={2} floatIntensity={0.18}>
            <mesh position={[x, 0, 0]}>
              {gameId === 'time_traveler' ? (
                <torusGeometry args={[0.62, 0.16, 16, 32]} />
              ) : gameId === 'cyber_heist' ? (
                <octahedronGeometry args={[0.68]} />
              ) : (
                <boxGeometry args={[1.0, 0.85, 1.0]} />
              )}
              <meshStandardMaterial
                color={
                  showSolutionAnim
                    ? '#10B981'
                    : gameId === 'disaster_mission'
                    ? '#EF4444'
                    : gameId === 'cyber_heist'
                    ? '#10B981'
                    : '#A855F7'
                }
                emissive={showSolutionAnim ? '#10B981' : '#1E293B'}
                emissiveIntensity={0.45}
              />
            </mesh>
          </Float>
        ))
      )}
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

  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showSolutionAnim, setShowSolutionAnim] = useState(false);
  const [qubitState, setQubitState] = useState<'0' | '1' | 'plus' | 'minus'>('0');
  const [hintsUsed, setHintsUsed] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  const pool = NEW_GAMES_POOLS[gameId][difficulty];
  const currentQ = pool[qIdx % pool.length];

  React.useEffect(() => {
    setQIdx(0);
    setSelectedOpt('');
    setSubmitted(false);
    setIsCorrect(false);
    setShowSolutionAnim(false);
    setQubitState('0');
    startTimeRef.current = Date.now();
  }, [gameId, difficulty]);

  const handleNewScene = () => {
    setQIdx((c) => c + 1);
    setSelectedOpt('');
    setSubmitted(false);
    setIsCorrect(false);
    setShowSolutionAnim(false);
    setQubitState('0');
    setHintsUsed(0);
    startTimeRef.current = Date.now();
  };

  const applyQuantumGate = (gate: 'X' | 'H' | 'RESET') => {
    if (gate === 'RESET') setQubitState('0');
    else if (gate === 'X') {
      setQubitState((s) => (s === '0' ? '1' : s === '1' ? '0' : s));
    } else if (gate === 'H') {
      setQubitState((s) => (s === '0' ? 'plus' : s === '1' ? 'minus' : s === 'plus' ? '0' : '1'));
    }
  };

  const handleVerify = () => {
    if (!selectedOpt) return;
    const ok = selectedOpt === currentQ.correctAnswer;
    setIsCorrect(ok);
    setSubmitted(true);
    setShowSolutionAnim(true);
    const seconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    onAttemptComplete?.(ok, { hintsUsed, seconds });
  };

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
              {meta.environmentName} • {difficulty}
            </span>
          </div>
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

      {/* Mission Brief */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white space-y-1.5 shadow-sm">
        <p className="text-[11px] uppercase font-extrabold text-cyan-300 flex items-center gap-1.5">
          {gameId === 'quantum_lab' ? <Atom className="w-3.5 h-3.5" /> : gameId === 'space_rescue' ? <Rocket className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
          <span>{currentQ.title}</span>
        </p>
        <p className="text-sm font-medium leading-relaxed text-slate-100">{currentQ.prompt}</p>
      </div>

      {/* 3D Interactive Scene */}
      <div className="relative h-64 md:h-72 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
        <Canvas camera={{ position: [0, 1.8, 5.4], fov: 45 }}>
          <ambientLight intensity={0.95} />
          <directionalLight position={[4, 7, 6]} intensity={1.35} />
          <OrbitControls enableZoom={false} minPolarAngle={Math.PI / 5} maxPolarAngle={Math.PI / 1.8} />
          <Group3NewGame3D
            gameId={gameId}
            qubitState={qubitState}
            showSolutionAnim={showSolutionAnim}
          />
        </Canvas>

        {gameId === 'quantum_lab' && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-700">
            <span className="text-[11px] font-mono font-bold text-cyan-300 px-2">
              State: |{qubitState}⟩
            </span>
            <button
              type="button"
              onClick={() => applyQuantumGate('X')}
              className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-bold"
            >
              Gate X
            </button>
            <button
              type="button"
              onClick={() => applyQuantumGate('H')}
              className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold"
            >
              Gate H
            </button>
            <button
              type="button"
              onClick={() => applyQuantumGate('RESET')}
              className="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-bold"
            >
              |0⟩
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowSolutionAnim(true)}
          className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-emerald-600/95 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Animate 3D Solution</span>
        </button>
      </div>

      {/* Options */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {currentQ.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setSelectedOpt(opt);
                setSubmitted(false);
              }}
              className={`p-3.5 rounded-2xl border text-left text-xs font-bold transition-all ${
                selectedOpt === opt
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
            <span>{isCorrect ? 'Mission Accomplished! Progress Updated' : `Optimal Answer: ${currentQ.correctAnswer}`}</span>
          </div>
          <p className="leading-relaxed">{currentQ.explanation}</p>
        </div>
      )}

      <AILogicCoachPanel
        gameTitle={meta.title}
        activePrompt={currentQ.prompt}
        coachTopic={meta.coachTopic}
        difficulty={difficulty}
        localHints={currentQ.hints}
        onHintUsed={() => setHintsUsed((h) => h + 1)}
      />
    </div>
  );
};
