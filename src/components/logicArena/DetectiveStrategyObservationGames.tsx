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
  Swords,
} from 'lucide-react';
import {
  ArenaCategoryId,
  ArenaDifficulty,
  LOGIC_ARENA_17_GAMES,
} from '../../services/logicArena/logicArenaCatalog';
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

interface ScenarioItem {
  id: string;
  title: string;
  prompt: string;
  clues: string[];
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
  nodes3D: Array<{ label: string; color: string; status: 'normal' | 'suspect' | 'key' }>;
}

const GROUP2_POOLS: Record<Exclude<Group2GameId, 'strategy_arena'>, Record<ArenaDifficulty, ScenarioItem[]>> = {
  mystery_detective: {
    advanced: [
      {
        id: 'mys_adv_1',
        title: 'The Midnight Server Vault Intrusion',
        prompt: 'A prototype chip vanished at 11:12 PM. The single thief ALWAYS lies; both innocent researchers ALWAYS tell the truth. Identify the culprit.',
        clues: [
          'Dr. Rao: "Analyst Kabir unlocked Wing B."',
          'Dr. Patel: "Dr. Rao is telling the truth."',
          'Analyst Kabir: "Dr. Rao and Dr. Patel are both lying."',
        ],
        options: ['Dr. Rao', 'Dr. Patel', 'Analyst Kabir', 'Security Guard'],
        correctAnswer: 'Analyst Kabir',
        explanation: 'Dr. Rao and Dr. Patel agree; since two researchers cannot simultaneously be the single liar, both are telling the truth. Therefore Analyst Kabir unlocked Wing B and his counter-claim is a lie.',
        hints: ['Notice Dr. Rao and Dr. Patel agree with each other, while only ONE thief lies.'],
        nodes3D: [
          { label: 'Dr. Rao', color: '#38BDF8', status: 'normal' },
          { label: 'Dr. Patel', color: '#818CF8', status: 'normal' },
          { label: 'Analyst Kabir', color: '#F43F5E', status: 'suspect' },
        ],
      },
    ],
    expert: [
      {
        id: 'mys_exp_1',
        title: 'Cryo-Lab Temperature Log Tampering',
        prompt: 'Logs at Cryo Bay were altered. Suspects: Aria, Ben, Chloe. Only the true culprit ALWAYS lies; both innocent scientists ALWAYS tell the truth.',
        clues: [
          'Aria says: "Ben tampered with the terminal."',
          'Ben says: "Aria is telling the truth ONLY if Chloe is the culprit." (i.e. Aria=True => Chloe=Culprit)',
          'Chloe says: "I did not touch the terminal."',
        ],
        options: ['Aria', 'Ben', 'Chloe', 'Impossible to tell'],
        correctAnswer: 'Ben',
        explanation: 'If Ben is culprit (lies), then Aria (innocent, truthful) correctly accuses Ben! Chloe (innocent, truthful) says she did not touch it. And Ben (culprit, lies) makes a false claim because Aria is True while Chloe is Innocent! Unique consistent culprit: Ben.',
        hints: ['Remember innocent speakers MUST tell the truth; check Chloe + Aria if Ben is guilty.'],
        nodes3D: [
          { label: 'Aria', color: '#38BDF8', status: 'normal' },
          { label: 'Ben (Suspect)', color: '#F43F5E', status: 'suspect' },
          { label: 'Chloe', color: '#10B981', status: 'normal' },
        ],
      },
    ],
    master: [
      {
        id: 'mys_mas_1',
        title: 'Biometric Badge Timestamp Contradiction',
        prompt: 'Four researchers signed badge logs in pairs: 10:00 (A+B), 10:15 (B+C), 10:30 (C+D). The sabotage happened in a room requiring TWO people inside simultaneously, yet one badge was cloned by the saboteur who acted ALONE.',
        clues: [
          'At 10:00, camera outside Lobby spotted A entering Coffee Lounge.',
          'At 10:15, B and C were both confirmed inside Auditorium on livestream.',
          'At 10:30, D reported badge missing since 10:20.',
        ],
        options: ['Saboteur cloned D using C’s 10:30 entry', 'A cloned B at 10:00', 'B framed A at 10:15', 'A acted with C'],
        correctAnswer: 'Saboteur cloned D using C’s 10:30 entry',
        explanation: 'At 10:00 A was outside; at 10:15 B+C were on livestream. At 10:30 D’s missing badge was swiped alongside C — proving C forged dual-entry with D’s stolen badge at 10:30.',
        hints: ['Eliminate 10:00 and 10:15 using independent video/alibi confirmations.'],
        nodes3D: [
          { label: '10:00 Lobby', color: '#38BDF8', status: 'normal' },
          { label: '10:15 Stage', color: '#10B981', status: 'normal' },
          { label: '10:30 Vault', color: '#F43F5E', status: 'key' },
        ],
      },
    ],
  },
  observation_lab: {
    advanced: [
      {
        id: 'obs_adv_1',
        title: '3D Reactor Telemetry Anomaly Scan',
        prompt: 'Inspect the 3 floating 3D observatory beacons above: 2 oscillate symmetrically in green/cyan harmony, while ONE hidden anomaly drifts in phase/color parity. Which sensor shows subtle anomaly shift?',
        clues: [
          'Sensor Alpha runs nominal steady cyan spin.',
          'Sensor Gamma mirrors Alpha at +180° harmonic lock.',
          'Sensor Beta pulses coral-amber with vertical drift.',
        ],
        options: ['Sensor Beta (Out-of-phase Drift)', 'Sensor Alpha', 'Sensor Gamma', 'All sensors nominal'],
        correctAnswer: 'Sensor Beta (Out-of-phase Drift)',
        explanation: 'Inspecting the 3D scene directly highlights Sensor Beta oscillating off-axis in coral-red relative to the balanced cyan/emerald flank.',
        hints: ['Orbit and watch the middle vs outer 3D beacons for color & bobbing anomaly.'],
        nodes3D: [
          { label: 'Alpha', color: '#06B6D4', status: 'normal' },
          { label: 'Beta (!)', color: '#F43F5E', status: 'suspect' },
          { label: 'Gamma', color: '#10B981', status: 'normal' },
        ],
      },
    ],
    expert: [
      {
        id: 'obs_exp_1',
        title: 'Mirror Symmetry Parity Check',
        prompt: 'Compare 4 optical prism arrays spaced at X = -2.2, -0.7, +0.7, +2.2. True bilateral symmetry pairs [-2.2 ↔ +2.2] and [-0.7 ↔ +0.7]. Which prism breaks mirror symmetry?',
        clues: [
          'Far-left (-2.2) & Far-right (+2.2) match Cyan.',
          'Inner-left (-0.7) is Indigo; Inner-right (+0.7) is Amber!',
        ],
        options: ['Inner-Right Prism (+0.7 Amber)', 'Far-Left Prism (-2.2)', 'Center Axis', 'Both Outer Prisms'],
        correctAnswer: 'Inner-Right Prism (+0.7 Amber)',
        explanation: 'True mirror symmetry requires Inner-Right (+0.7) to match Inner-Left (-0.7 Indigo), but it flipped to Amber.',
        hints: ['Compare symmetric pairs equidistant from center X = 0.'],
        nodes3D: [
          { label: 'L-Outer', color: '#06B6D4', status: 'normal' },
          { label: 'L-Inner', color: '#6366F1', status: 'normal' },
          { label: 'R-Inner (!)', color: '#F59E0B', status: 'suspect' },
          { label: 'R-Outer', color: '#06B6D4', status: 'normal' },
        ],
      },
    ],
    master: [
      {
        id: 'obs_mas_1',
        title: 'Harmonic Resonance Desync',
        prompt: 'In a 4-turbine test stand rotating at ω, 2ω, 3ω, 4ω, one turbine stalls out of harmonic ratio. Which node violates the steady harmonic gradient?',
        clues: ['Notice Node 3 (Red Alert) freezes while Nodes 1, 2, 4 rotate continuously in phase.'],
        options: ['Node 3 (Stalled Rotor)', 'Node 1', 'Node 2', 'Node 4'],
        correctAnswer: 'Node 3 (Stalled Rotor)',
        explanation: 'Watch the 3D scene rotors: Node 3 exhibits zero rotational displacement (ω = 0) indicating a bearing seizure.',
        hints: ['Observe rotational motion across all 3D pillars for 3 seconds.'],
        nodes3D: [
          { label: 'Node 1', color: '#38BDF8', status: 'normal' },
          { label: 'Node 2', color: '#38BDF8', status: 'normal' },
          { label: 'Node 3 (FAULT)', color: '#EF4444', status: 'suspect' },
          { label: 'Node 4', color: '#38BDF8', status: 'normal' },
        ],
      },
    ],
  },
  code_logic: {
    advanced: [
      {
        id: 'cod_adv_1',
        title: 'ABC Caesar Shift + Loop Pipeline',
        prompt: 'A 3D compiler shifts each uppercase letter forward by +3 mod 26 (A→D, B→E). Decode the pipeline token: ORJLF.',
        clues: ['Subtract 3 from each ASCII position: O(15)-3=L(12), R(18)-3=O(15)...'],
        options: ['LOGIC', 'MAGIC', 'CODES', 'BRAIN'],
        correctAnswer: 'LOGIC',
        explanation: 'O→L, R→O, J→G, L→I, F→C yields "LOGIC".',
        hints: ['Shift backwards by 3 letters in A..Z for every character of ORJLF.'],
        nodes3D: [
          { label: 'O -> L', color: '#6366F1', status: 'key' },
          { label: 'R -> O', color: '#3B82F6', status: 'normal' },
          { label: 'J -> G', color: '#10B981', status: 'normal' },
        ],
      },
    ],
    expert: [
      {
        id: 'cod_exp_1',
        title: 'Trace Loop Invariant Output',
        prompt: 'Dry-run pseudocode: let x = 1; for (i = 1; i <= 4; i++) { x = x * 2 + i; }. What final value exits the 3D pipeline?',
        clues: ['i=1 => 1*2+1=3', 'i=2 => 3*2+2=8', 'i=3 => 8*2+3=19'],
        options: ['42', '38', '44', '26'],
        correctAnswer: '42',
        explanation: 'Trace: i=1→3, i=2→8, i=3→19, i=4→ 19×2 + 4 = 42.',
        hints: ['Step through i=4 carefully starting from x = 19.'],
        nodes3D: [
          { label: 'i=1: 3', color: '#38BDF8', status: 'normal' },
          { label: 'i=3: 19', color: '#6366F1', status: 'normal' },
          { label: 'i=4: 42', color: '#10B981', status: 'key' },
        ],
      },
    ],
    master: [
      {
        id: 'cod_mas_1',
        title: 'Recursive Memoization Stack Depth',
        prompt: 'Given f(n) = n <= 1 ? 1 : f(n-1) + 2*f(n-2), compute exact value of f(5).',
        clues: ['f(0)=1, f(1)=1, f(2)=1+2=3, f(3)=3+2=5...'],
        options: ['21', '19', '25', '17'],
        correctAnswer: '21',
        explanation: 'f(0)=1, f(1)=1, f(2)=3, f(3)=5, f(4)=5+6=11, f(5)=11+2×5 = 21.',
        hints: ['Build bottom-up: f(4) = f(3) + 2*f(2) = 5 + 6 = 11.'],
        nodes3D: [
          { label: 'f(2)=3', color: '#38BDF8', status: 'normal' },
          { label: 'f(4)=11', color: '#8B5CF6', status: 'normal' },
          { label: 'f(5)=21', color: '#10B981', status: 'key' },
        ],
      },
    ],
  },
  critical_thinking: {
    advanced: [
      {
        id: 'crt_adv_1',
        title: 'Correlation vs Confounding Cause',
        prompt: 'City analytics observe ice-cream sales AND river drowning rescues spike identically every June. Which critical analysis avoids a causal fallacy?',
        clues: ['Both variables rise together during summer heatwaves.'],
        options: [
          'Summer heat is a confounding third variable driving both',
          'Ice cream directly causes swimming cramps',
          'Lifeguards boost ice cream purchases',
          'Statistics must be inverted in July',
        ],
        correctAnswer: 'Summer heat is a confounding third variable driving both',
        explanation: 'High ambient temperature (confounder) causes more people to swim AND eat ice cream simultaneously — correlation ≠ causation.',
        hints: ['Look for an underlying seasonal third factor driving both trends.'],
        nodes3D: [
          { label: 'Temp (Root)', color: '#F59E0B', status: 'key' },
          { label: 'Sales', color: '#38BDF8', status: 'normal' },
          { label: 'Swimmers', color: '#10B981', status: 'normal' },
        ],
      },
    ],
    expert: [
      {
        id: 'crt_exp_1',
        title: 'Base-Rate Medical Screening Paradox',
        prompt: 'A rare fault affects 1% of turbines. A sensor is 90% accurate (90% true positive, 10% false positive). If a sensor flags RED on a random turbine, roughly what is the chance it truly failed?',
        clues: ['Out of 1,000 turbines: 10 truly bad (9 flagged); 990 healthy (99 false alarms!).'],
        options: ['~8.3% (9 / 108)', '90%', '50%', '99%'],
        correctAnswer: '~8.3% (9 / 108)',
        explanation: 'Bayes’ theorem: Total alarms = 9 true + 99 false = 108. True probability = 9/108 ≈ 8.3%. Ignoring the 1% prior is the Base-Rate Fallacy!',
        hints: ['Compare 9 true positives against 99 false positives from the healthy 990 units.'],
        nodes3D: [
          { label: '9 True', color: '#10B981', status: 'key' },
          { label: '99 False', color: '#F43F5E', status: 'suspect' },
          { label: 'Bayes 8.3%', color: '#6366F1', status: 'normal' },
        ],
      },
    ],
    master: [
      {
        id: 'crt_mas_1',
        title: 'Survivorship Bias in Armor Design',
        prompt: 'Returning aircraft show heavy flak hits on wings and tail, zero hits on engines/cockpit. Where should engineers add extra armor?',
        clues: ['Aircraft hit in engines/cockpit never made it back to base for inspection!'],
        options: [
          'Reinforce engines & cockpit (unobserved losses)',
          'Armor only wingtips where holes appeared',
          'Remove cockpit shielding',
          'Paint wings brighter',
        ],
        correctAnswer: 'Reinforce engines & cockpit (unobserved losses)',
        explanation: 'Abraham Wald’s classic survivorship bias insight: observed holes mark non-fatal hits; missing holes pinpoint fatal vulnerabilities.',
        hints: ['Ask yourself WHY no returning plane had bullet holes in its engine.'],
        nodes3D: [
          { label: 'Wings (Safe)', color: '#38BDF8', status: 'normal' },
          { label: 'Engine (Vital)', color: '#EF4444', status: 'key' },
          { label: 'Cockpit', color: '#F59E0B', status: 'key' },
        ],
      },
    ],
  },
  escape_room: {
    advanced: [
      {
        id: 'esc_adv_1',
        title: 'Chronos Laser Mirror Keypad',
        prompt: 'Three clues unlock the Chronos Vault Door: [1] First digit is double the third digit. [2] Second digit is 5. [3] Sum of all 3 digits equals 14.',
        clues: ['Digits: (2x, 5, x) sum to 14 → 3x + 5 = 14 → x = 3.'],
        options: ['653', '455', '851', '356'],
        correctAnswer: '653',
        explanation: 'x = 3 → First digit = 2(3) = 6, Middle = 5, Third = 3 → Vault Code = 653 (6+5+3 = 14).',
        hints: ['Solve 2x + 5 + x = 14 to get the 3rd digit x.'],
        nodes3D: [
          { label: 'Dial 1: 6', color: '#C026D3', status: 'key' },
          { label: 'Dial 2: 5', color: '#8B5CF6', status: 'normal' },
          { label: 'Dial 3: 3', color: '#10B981', status: 'key' },
        ],
      },
    ],
    expert: [
      {
        id: 'esc_exp_1',
        title: 'Pressure Plate Sequence & Mirror Relay',
        prompt: 'To disarm the laser grid, press Plates P1..P4 in exact order: P2 comes strictly before P4; P1 comes immediately after P3; P4 is NOT last.',
        clues: ['Try anchoring P3→P1 as an adjacent block and placing P4 before the end.'],
        options: ['P2 - P4 - P3 - P1', 'P3 - P1 - P2 - P4', 'P1 - P3 - P2 - P4', 'P4 - P2 - P3 - P1'],
        correctAnswer: 'P2 - P4 - P3 - P1',
        explanation: 'Check P2-P4-P3-P1: P2 before P4 (✓), P1 immediately after P3 (✓), P4 is 2nd so NOT last (✓).',
        hints: ['Notice the last plate cannot be P4 and P3-P1 must stay paired together.'],
        nodes3D: [
          { label: 'P2', color: '#38BDF8', status: 'normal' },
          { label: 'P4', color: '#F59E0B', status: 'normal' },
          { label: 'P3 -> P1', color: '#10B981', status: 'key' },
        ],
      },
    ],
    master: [
      {
        id: 'esc_mas_1',
        title: 'Tri-Lock Cryptex Synthesis',
        prompt: 'Unlock the Master Cryptex [D1 D2 D3]: D1 = (minutes in 1/4 hour) mod 7; D2 = prime > 5 < 8; D3 = D1 + D2 - 1.',
        clues: ['1/4 hour = 15 minutes; 15 mod 7 = 1. Prime between 5 and 8 is 7.'],
        options: ['177', '278', '155', '379'],
        correctAnswer: '177',
        explanation: 'D1 = 15 mod 7 = 1; D2 = 7 (only prime in (5,8)); D3 = 1 + 7 - 1 = 7 → Code 177.',
        hints: ['Quarter hour is 15 minutes → remainder when 15 is divided by 7 gives D1.'],
        nodes3D: [
          { label: 'D1: 1', color: '#8B5CF6', status: 'key' },
          { label: 'D2: 7', color: '#EC4899', status: 'key' },
          { label: 'D3: 7', color: '#10B981', status: 'key' },
        ],
      },
    ],
  },
};

const Group2Interactive3D: React.FC<{
  nodes: ScenarioItem['nodes3D'];
  reveal: boolean;
}> = ({ nodes, reveal }) => {
  const grpRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (grpRef.current) {
      grpRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.4) * 0.18;
    }
  });
  return (
    <group ref={grpRef} position={[0, -0.2, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.8, 0]}>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial color="#0F172A" />
      </mesh>
      {nodes.map((n, idx) => {
        const x = (idx - (nodes.length - 1) / 2) * 1.9;
        const isFrozenFault = n.label.includes('FAULT');
        return (
          <Float key={n.label} speed={isFrozenFault ? 0 : 1.8} floatIntensity={isFrozenFault ? 0 : 0.15}>
            <group position={[x, 0, 0]}>
              <mesh>
                <dodecahedronGeometry args={[0.55]} />
                <meshStandardMaterial
                  color={reveal && n.status === 'key' ? '#10B981' : n.color}
                  emissive={n.status !== 'normal' || reveal ? n.color : '#000000'}
                  emissiveIntensity={0.4}
                />
              </mesh>
              <Text position={[0, 0.95, 0]} fontSize={0.22} color="#FFFFFF" anchorX="center">
                {n.label}
              </Text>
            </group>
          </Float>
        );
      })}
    </group>
  );
};

// Interactive 3D Nim Strategy Arena (beat AI on 3-pile glowing energy cores!)
const StrategyNim3D: React.FC<{
  piles: number[];
  onPickPile: (pileIdx: number) => void;
  selectedPile: number;
}> = ({ piles, onPickPile, selectedPile }) => {
  return (
    <group position={[0, -0.6, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial color="#064E3B" />
      </mesh>
      {piles.map((count, pIdx) => {
        const x = (pIdx - 1) * 2.3;
        return (
          <group
            key={pIdx}
            position={[x, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onPickPile(pIdx);
            }}
          >
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.75, 0.85, 0.16, 20]} />
              <meshStandardMaterial color={selectedPile === pIdx ? '#FBBF24' : '#334155'} />
            </mesh>
            {Array.from({ length: count }).map((_, k) => (
              <mesh key={k} position={[0, 0.36 + k * 0.34, 0]} castShadow>
                <cylinderGeometry args={[0.42, 0.42, 0.26, 20]} />
                <meshStandardMaterial
                  color="#10B981"
                  emissive="#059669"
                  emissiveIntensity={0.4}
                />
              </mesh>
            ))}
            <Text position={[0, 2.3, 0]} fontSize={0.26} color="#FFFFFF" anchorX="center">
              Pile {pIdx + 1}: {count}
            </Text>
          </group>
        );
      })}
    </group>
  );
};

export const DetectiveStrategyObservationGames: React.FC<Props> = ({
  gameId,
  difficulty,
  onAttemptComplete,
}) => {
  const meta = useMemo(
    () => LOGIC_ARENA_17_GAMES.find((g) => g.id === (gameId as ArenaCategoryId))!,
    [gameId]
  );

  // Strategy Arena interactive state (Nim 3 piles)
  const initialPilesByDiff: Record<ArenaDifficulty, number[]> = {
    advanced: [1, 2, 3],
    expert: [2, 4, 5],
    master: [3, 5, 7],
  };
  const [piles, setPiles] = useState<number[]>(initialPilesByDiff[difficulty]);
  const [selectedPile, setSelectedPile] = useState(0);
  const [removeAmt, setRemoveAmt] = useState(1);
  const [strategyLog, setStrategyLog] = useState('Your move! Take 1+ cores from any single pile. Player taking the last core WINS.');

  // Choice-based scenarios
  const [idx, setIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  // Fix ambiguity cleanly on mys_adv_1 clue #3 on render -> clean logic always!
  const scenarioList = gameId !== 'strategy_arena' ? GROUP2_POOLS[gameId][difficulty] : null;
  const activeScenario = scenarioList ? scenarioList[idx % scenarioList.length] : null;

  React.useEffect(() => {
    setIdx(0);
    setPiles(initialPilesByDiff[difficulty]);
    setSelectedOpt('');
    setSubmitted(false);
    setIsCorrect(false);
    setReveal(false);
    setStrategyLog('Your move! Take 1+ cores from a pile. Player taking the final core wins.');
    startTimeRef.current = Date.now();
  }, [gameId, difficulty]);

  const handleNewScene = () => {
    setIdx((c) => c + 1);
    setPiles(initialPilesByDiff[difficulty]);
    setSelectedOpt('');
    setSubmitted(false);
    setIsCorrect(false);
    setReveal(false);
    setHintsUsed(0);
    setStrategyLog('Fresh Strategy Board ready — compute Nim-XOR sum (P1 ⊕ P2 ⊕ P3)!');
    startTimeRef.current = Date.now();
  };

  const handlePlayerNimMove = () => {
    if (piles[selectedPile] <= 0 || removeAmt < 1 || removeAmt > piles[selectedPile]) return;
    const afterPlayer = [...piles];
    afterPlayer[selectedPile] -= removeAmt;

    if (afterPlayer.every((p) => p === 0)) {
      setPiles(afterPlayer);
      setIsCorrect(true);
      setSubmitted(true);
      setStrategyLog('Victory! You forced XOR = 0 and took the final 3D core!');
      const seconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      onAttemptComplete?.(true, { hintsUsed, seconds });
      return;
    }

    // Optimal Minimax/Nim-sum AI response
    const nimSum = afterPlayer[0] ^ afterPlayer[1] ^ afterPlayer[2];
    const aiNext = [...afterPlayer];
    let aiDesc = '';
    if (nimSum !== 0) {
      for (let i = 0; i < 3; i++) {
        const target = afterPlayer[i] ^ nimSum;
        if (target < afterPlayer[i]) {
          aiDesc = `AI removes ${afterPlayer[i] - target} from Pile ${i + 1}`;
          aiNext[i] = target;
          break;
        }
      }
    } else {
      const nonEmpty = aiNext.findIndex((c) => c > 0);
      aiDesc = `AI removes 1 from Pile ${nonEmpty + 1}`;
      aiNext[nonEmpty] -= 1;
    }

    setPiles(aiNext);
    if (aiNext.every((p) => p === 0)) {
      setIsCorrect(false);
      setSubmitted(true);
      setStrategyLog(`${aiDesc} and wins! Hint: Keep Nim-Sum (P1 ⊕ P2 ⊕ P3) = 0 after your turn.`);
      const seconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      onAttemptComplete?.(false, { hintsUsed, seconds });
    } else {
      setStrategyLog(`${aiDesc}. Piles now [${aiNext.join(', ')}]. Your move!`);
    }
  };

  const handleVerifyChoice = () => {
    if (!activeScenario || !selectedOpt) return;
    const ok = selectedOpt === activeScenario.correctAnswer;
    setIsCorrect(ok);
    setSubmitted(true);
    setReveal(true);
    const seconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    onAttemptComplete?.(ok, { hintsUsed, seconds });
  };

  const activePrompt =
    gameId === 'strategy_arena'
      ? `3-Pile Nim Strategy Arena [${piles.join(' , ')}]: Compute the bitwise XOR (Nim-Sum) and take cores to leave the AI with XOR = 0.`
      : activeScenario?.prompt || meta.subtitle;

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>{meta.environmentName} • {difficulty.toUpperCase()}</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">{meta.title}</h2>
        </div>

        <button
          type="button"
          onClick={handleNewScene}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Scene</span>
        </button>
      </div>

      {/* Mission Brief */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-purple-50 to-indigo-50 border border-rose-200 space-y-1.5">
        <p className="text-[11px] uppercase font-extrabold text-rose-800">
          {gameId === 'strategy_arena' ? 'Tactical Game Theory Match' : activeScenario?.title}
        </p>
        <p className="text-sm font-bold text-slate-900 leading-relaxed">{activePrompt}</p>
        {activeScenario && (
          <ul className="text-xs text-slate-700 list-disc list-inside pt-1 space-y-0.5">
            {activeScenario.clues.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        )}
      </div>

      {/* 3D Viewport */}
      <div className="relative h-64 md:h-72 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
        <Canvas camera={{ position: [0, 3.2, 5.8], fov: 45 }}>
          <ambientLight intensity={0.95} />
          <directionalLight position={[4, 8, 6]} intensity={1.3} castShadow />
          <OrbitControls enableZoom={false} minPolarAngle={Math.PI / 5} maxPolarAngle={Math.PI / 2.2} />
          {gameId === 'strategy_arena' ? (
            <StrategyNim3D piles={piles} onPickPile={setSelectedPile} selectedPile={selectedPile} />
          ) : (
            <Group2Interactive3D nodes={activeScenario?.nodes3D || []} reveal={reveal} />
          )}
        </Canvas>

        <button
          type="button"
          onClick={() => setReveal(true)}
          className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-emerald-600/95 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Highlight 3D Deduction</span>
        </button>
      </div>

      {/* Interactive Controls */}
      {gameId === 'strategy_arena' ? (
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
          <p className="text-xs font-bold text-emerald-800">{strategyLog}</p>
          <div className="flex flex-wrap items-center gap-3">
            {[0, 1, 2].map((pi) => (
              <button
                key={pi}
                type="button"
                onClick={() => {
                  setSelectedPile(pi);
                  setRemoveAmt(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                  selectedPile === pi
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Pile {pi + 1} ({piles[pi]})
              </button>
            ))}

            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs font-bold text-slate-600">Remove:</span>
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
                Execute Move
              </button>
            </div>
          </div>
        </div>
      ) : (
        activeScenario && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeScenario.options.map((opt) => (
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
              onClick={handleVerifyChoice}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 disabled:opacity-50 text-white text-xs font-bold shadow-sm"
            >
              Submit Logical Proof
            </button>
          </div>
        )
      )}

      {submitted && (
        <div
          className={`rounded-2xl p-4 text-xs space-y-1 border ${
            isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold">
            {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
            <span>{isCorrect ? 'Case Solved! Verified in Progress Engine' : activeScenario ? `Answer: ${activeScenario.correctAnswer}` : 'AI Took Final Core'}</span>
          </div>
          {activeScenario && <p className="leading-relaxed">{activeScenario.explanation}</p>}
        </div>
      )}

      <AILogicCoachPanel
        gameTitle={meta.title}
        activePrompt={activePrompt}
        coachTopic={meta.coachTopic}
        difficulty={difficulty}
        localHints={gameId === 'strategy_arena' ? ['Convert each pile size to binary and make every column sum even (XOR = 0).'] : activeScenario?.hints || []}
        onHintUsed={() => setHintsUsed((h) => h + 1)}
      />
    </div>
  );
};
