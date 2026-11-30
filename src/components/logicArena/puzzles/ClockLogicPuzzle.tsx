import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  Clock as ClockIcon,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Plus,
  Minus,
  Play,
  RefreshCw,
} from 'lucide-react';
import { ArenaDifficulty } from '../../../services/logicArena/logicArenaCatalog';
import { AILogicCoachPanel } from '../AILogicCoachPanel';

type AnyDifficulty = 'easy' | 'medium' | 'hard' | ArenaDifficulty;

interface ClockSceneEnv {
  id: string;
  label: string;
  backdropColor: string;
  frameColor: string;
  dialColor: string;
  accentColor: string;
}

const CLOCK_ENVIRONMENTS: ClockSceneEnv[] = [
  {
    id: 'tower_clock',
    label: 'City Tower Clock',
    backdropColor: '#0F172A',
    frameColor: '#B45309',
    dialColor: '#FEF3C7',
    accentColor: '#F59E0B',
  },
  {
    id: 'classroom',
    label: 'School Classroom',
    backdropColor: '#134E4A',
    frameColor: '#78350F',
    dialColor: '#F8FAFC',
    accentColor: '#10B981',
  },
  {
    id: 'railway_station',
    label: 'Railway Station',
    backdropColor: '#1E293B',
    frameColor: '#334155',
    dialColor: '#F1F5F9',
    accentColor: '#3B82F6',
  },
  {
    id: 'airport_lounge',
    label: 'Airport Lounge',
    backdropColor: '#0C4A6E',
    frameColor: '#475569',
    dialColor: '#E0F2FE',
    accentColor: '#38BDF8',
  },
  {
    id: 'luxury_store',
    label: 'Luxury Watch Store',
    backdropColor: '#27173A',
    frameColor: '#BE185D',
    dialColor: '#FDF4FF',
    accentColor: '#F472B6',
  },
  {
    id: 'study_room',
    label: 'Modern Study Room',
    backdropColor: '#1E1B4B',
    frameColor: '#4338CA',
    dialColor: '#EEF2FF',
    accentColor: '#818CF8',
  },
];

type ClockChallengeType = 'angle' | 'elapsed_time' | 'mirror_image' | 'right_angle_time' | 'fast_slow_train';

interface ClockChallenge {
  id: string;
  type: ClockChallengeType;
  env: ClockSceneEnv;
  givenHour: number;
  givenMinute: number;
  targetVisualHour: number;
  targetVisualMinute: number;
  expectedAnswer: string;
  questionText: string;
  answerHintFormat: string;
  explanation: string;
  hints: string[];
}

function normalizeDiff(d: AnyDifficulty): 'advanced' | 'expert' | 'master' {
  if (d === 'easy' || d === 'advanced') return 'advanced';
  if (d === 'medium' || d === 'expert') return 'expert';
  return 'master';
}

export function calculateClockAngle(hour: number, minute: number): number {
  const h = hour % 12;
  const m = minute % 60;
  const hourAngle = h * 30 + m * 0.5;
  const minuteAngle = m * 6;
  let diff = Math.abs(hourAngle - minuteAngle);
  if (diff > 180) diff = 360 - diff;
  return Number(diff.toFixed(1));
}

function generateClockChallenge(difficulty: AnyDifficulty, envIndex?: number): ClockChallenge {
  const diff = normalizeDiff(difficulty);
  const env = CLOCK_ENVIRONMENTS[(envIndex ?? Math.floor(Math.random() * CLOCK_ENVIRONMENTS.length)) % CLOCK_ENVIRONMENTS.length];
  const hour = Math.floor(Math.random() * 11) + 1;
  const minutePool =
    diff === 'advanced' ? [0, 15, 30, 45] : diff === 'expert' ? [10, 20, 25, 35, 40, 50] : [12, 18, 24, 36, 42, 48];
  const minute = minutePool[Math.floor(Math.random() * minutePool.length)];
  const padM = String(minute).padStart(2, '0');

  const typesByDiff: Record<'advanced' | 'expert' | 'master', ClockChallengeType[]> = {
    advanced: ['angle', 'elapsed_time', 'mirror_image'],
    expert: ['angle', 'mirror_image', 'fast_slow_train'],
    master: ['angle', 'right_angle_time', 'fast_slow_train', 'mirror_image'],
  };
  const types = typesByDiff[diff];
  const type = types[Math.floor(Math.random() * types.length)];

  if (type === 'angle') {
    const angle = calculateClockAngle(hour, minute);
    return {
      id: `clk_ang_${Date.now()}_${Math.random()}`,
      type,
      env,
      givenHour: hour,
      givenMinute: minute,
      targetVisualHour: hour,
      targetVisualMinute: minute,
      expectedAnswer: `${angle}`,
      answerHintFormat: 'Degrees (e.g. 75 or 112.5)',
      questionText: `At the ${env.label}, the clock shows ${hour}:${padM}. What is the smaller interior angle (in degrees) between the hour and minute hands?`,
      explanation: `Hour hand moves 30° per hour + 0.5° per minute = ${(hour % 12) * 30 + minute * 0.5}°. Minute hand is at ${minute * 6}°. Difference = |${(hour % 12) * 30 + minute * 0.5} - ${minute * 6}| = ${angle}° (reflex adjusted ≤ 180°).`,
      hints: [
        'Every minute moves the minute hand 6°, and the hour hand 0.5°.',
        `Compute Hour Angle = (30 × ${hour} + 0.5 × ${minute})° and Minute Angle = (6 × ${minute})°.`,
      ],
    };
  }

  if (type === 'elapsed_time') {
    const addH = diff === 'advanced' ? 2 : 3;
    const addM = [15, 30, 45][Math.floor(Math.random() * 3)];
    const totalM = hour * 60 + minute + addH * 60 + addM;
    let endH = Math.floor((totalM / 60) % 12);
    if (endH === 0) endH = 12;
    const endM = totalM % 60;
    const ans = `${endH}:${String(endM).padStart(2, '0')}`;
    return {
      id: `clk_el_${Date.now()}_${Math.random()}`,
      type,
      env,
      givenHour: hour,
      givenMinute: minute,
      targetVisualHour: endH,
      targetVisualMinute: endM,
      expectedAnswer: ans,
      answerHintFormat: 'Time (e.g. 5:45)',
      questionText: `In ${env.label}, the clock shows ${hour}:${padM}. What time will it read after ${addH} hours and ${addM} minutes?`,
      explanation: `Start ${hour}:${padM} + ${addH}h ${addM}m → wrap around 12-hour dial → ${ans}.`,
      hints: [
        `Add ${addM} minutes to ${minute} first and carry over 60 minutes as +1 hour.`,
        'Remember: after 12:59 comes 1:00 on an analog 12-hour face.',
      ],
    };
  }

  if (type === 'mirror_image') {
    const mHour = minute === 0 ? (12 - hour === 0 ? 12 : 12 - hour) : (11 - hour <= 0 ? 11 - hour + 12 : 11 - hour);
    const mMin = minute === 0 ? 0 : 60 - minute;
    const ans = `${mHour}:${String(mMin).padStart(2, '0')}`;
    return {
      id: `clk_mir_${Date.now()}_${Math.random()}`,
      type,
      env,
      givenHour: hour,
      givenMinute: minute,
      targetVisualHour: mHour,
      targetVisualMinute: mMin,
      expectedAnswer: ans,
      answerHintFormat: 'Time (e.g. 8:20)',
      questionText: `Looking into a vertical mirror inside ${env.label}, the clock reads ${hour}:${padM}. What is the ACTUAL time?`,
      explanation: `Left-right vertical mirror reflection transforms time T into 12:00 - T (written as 11:60 - ${hour}:${padM}) = ${ans}.`,
      hints: [
        'Vertical mirror reflection swaps left (9) and right (3) about the 12–6 vertical axis.',
        'Subtract the reflected time from 11:60 (or 12:00 if minutes = 00).',
      ],
    };
  }

  if (type === 'right_angle_time') {
    // Exact integer minute approximation or exact nearest whole/decimal? Use clean integer minute nearest coincidence!
    // Wait: hands overlap at H : (60*H/11). Make it a clean conceptual/nearest integer question or clean fraction check:
    const exactMin = Number(((60 * hour) / 11).toFixed(1));
    const ans = `${hour}:${exactMin < 10 ? '0' : ''}${exactMin}`;
    return {
      id: `clk_ov_${Date.now()}_${Math.random()}`,
      type,
      env,
      givenHour: hour,
      givenMinute: 0,
      targetVisualHour: hour,
      targetVisualMinute: Math.round(exactMin),
      expectedAnswer: String(exactMin),
      answerHintFormat: `Minutes past ${hour} (1 decimal, e.g. 16.4)`,
      questionText: `Master Check (${env.label}): Starting at ${hour}:00, after how many minutes (to 1 decimal place) will the hour and minute hands overlap (0°)?`,
      explanation: `Minute hand closes on hour hand at relative speed (6 - 0.5) = 5.5°/min. Starting gap = ${hour * 30}°. Overlap time = ${hour * 30} / 5.5 = ${exactMin} minutes past ${hour}:00.`,
      hints: [
        'Use relative angular velocity: minute hand leads by 5.5° every minute.',
        `Divide the initial ${hour * 30}° head-start by 5.5°/min.`,
      ],
    };
  }

  // fast_slow_train
  const gainPerHourMin = diff === 'expert' ? 3 : 5;
  const elapsedH = diff === 'expert' ? 4 : 6;
  const trainRealHour = (hour + elapsedH) % 12 || 12;
  const totalDrift = gainPerHourMin * elapsedH;
  const shownTotal = trainRealHour * 60 + totalDrift;
  const shownH = Math.floor((shownTotal / 60) % 12) || 12;
  const shownM = shownTotal % 60;
  const ans = `${shownH}:${String(shownM).padStart(2, '0')}`;

  return {
    id: `clk_fs_${Date.now()}_${Math.random()}`,
    type,
    env,
    givenHour: hour,
    givenMinute: 0,
    targetVisualHour: shownH,
    targetVisualMinute: shownM,
    expectedAnswer: ans,
    answerHintFormat: 'Clock reading (e.g. 5:12)',
    questionText: `At ${env.label}, a faulty station clock gains ${gainPerHourMin} minutes every real hour. It was set accurately at ${hour}:00. What time will the faulty clock show when the Express Train departs at ${trainRealHour}:00 true time (${elapsedH} hours later)?`,
    explanation: `In ${elapsedH} real hours, true time reaches ${trainRealHour}:00. Plus ${elapsedH} × ${gainPerHourMin} = +${totalDrift} minutes gained → Faulty clock displays ${ans}.`,
    hints: [
      `First find the real departure time after ${elapsedH} hours.`,
      `Multiply ${gainPerHourMin} min/hr by ${elapsedH} hours and add that drift forward.`,
    ],
  };
}

const Clock3DScene: React.FC<{
  hour: number;
  minute: number;
  env: ClockSceneEnv;
  animatingSolution?: boolean;
}> = ({ hour, minute, env, animatingSolution }) => {
  const hourRef = useRef<THREE.Group>(null);
  const minRef = useRef<THREE.Group>(null);
  const secRef = useRef<THREE.Mesh>(null);

  const targetHourRad = -(((hour % 12) + minute / 60) * ((Math.PI * 2) / 12));
  const targetMinRad = -(minute * ((Math.PI * 2) / 60));

  useFrame(({ clock }, delta) => {
    if (hourRef.current) {
      hourRef.current.rotation.z = THREE.MathUtils.lerp(
        hourRef.current.rotation.z,
        targetHourRad,
        Math.min(1, delta * (animatingSolution ? 3.5 : 8))
      );
    }
    if (minRef.current) {
      minRef.current.rotation.z = THREE.MathUtils.lerp(
        minRef.current.rotation.z,
        targetMinRad,
        Math.min(1, delta * (animatingSolution ? 3.5 : 8))
      );
    }
    if (secRef.current) {
      secRef.current.rotation.z = -clock.elapsedTime * 1.1;
    }
  });

  const markers = Array.from({ length: 12 }, (_, idx) => {
    const n = idx === 0 ? 12 : idx;
    const theta = (idx * Math.PI * 2) / 12;
    return {
      n,
      x: Math.sin(theta) * 1.62,
      y: Math.cos(theta) * 1.62,
      tickX: Math.sin(theta) * 1.98,
      tickY: Math.cos(theta) * 1.98,
      rotZ: -theta,
    };
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Environment Architectural Backdrop Pedestal */}
      <mesh position={[0, 0, -0.32]} receiveShadow>
        <boxGeometry args={[6.2, 4.8, 0.25]} />
        <meshStandardMaterial color={env.backdropColor} roughness={0.65} />
      </mesh>
      <Text position={[0, 2.28, -0.15]} fontSize={0.22} color={env.accentColor} anchorX="center">
        {env.label.toUpperCase()}
      </Text>

      {/* Outer Clock Casing */}
      <mesh position={[0, 0, -0.08]}>
        <cylinderGeometry args={[2.32, 2.38, 0.24, 48]} />
        <meshStandardMaterial color={env.frameColor} metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.22, 0.12, 16, 48]} />
        <meshStandardMaterial color={env.accentColor} metalness={0.6} roughness={0.25} />
      </mesh>

      {/* Clock Dial Face */}
      <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[2.12, 2.12, 0.05, 48]} />
        <meshStandardMaterial color={env.dialColor} roughness={0.2} />
      </mesh>

      {markers.map((m) => (
        <group key={m.n}>
          <mesh position={[m.tickX, m.tickY, 0.06]} rotation={[0, 0, m.rotZ]}>
            <boxGeometry args={[0.06, 0.2, 0.04]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <Text position={[m.x, m.y, 0.08]} fontSize={0.25} color="#0F172A" anchorX="center" anchorY="middle">
            {String(m.n)}
          </Text>
        </group>
      ))}

      {/* Hour Hand */}
      <group ref={hourRef} position={[0, 0, 0.11]}>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[0.13, 1.15, 0.05]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      </group>

      {/* Minute Hand */}
      <group ref={minRef} position={[0, 0, 0.15]}>
        <mesh position={[0, 0.84, 0]}>
          <boxGeometry args={[0.08, 1.72, 0.04]} />
          <meshStandardMaterial color={env.accentColor} emissive={env.accentColor} emissiveIntensity={0.2} />
        </mesh>
      </group>

      {/* Sweep Second Hand */}
      <mesh ref={secRef} position={[0, 0, 0.18]}>
        <boxGeometry args={[0.025, 1.85, 0.02]} />
        <meshBasicMaterial color="#EF4444" />
      </mesh>

      {/* Center Brass Cap */}
      <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.08, 16]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
};

export const ClockLogicPuzzle: React.FC<{
  difficulty?: AnyDifficulty;
  onPuzzleComplete?: (correct: boolean, meta?: { hintsUsed?: number; seconds?: number }) => void;
}> = ({ difficulty = 'advanced', onPuzzleComplete }) => {
  const [envIdx, setEnvIdx] = useState(0);
  const [challenge, setChallenge] = useState<ClockChallenge>(() => generateClockChallenge(difficulty, 0));
  const [interactiveHour, setInteractiveHour] = useState(challenge.givenHour);
  const [interactiveMinute, setInteractiveMinute] = useState(challenge.givenMinute);
  const [userAnswer, setUserAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [animatingSolution, setAnimatingSolution] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  const loadNewScene = (targetEnvIdx?: number) => {
    const nextIdx = targetEnvIdx !== undefined ? targetEnvIdx : (envIdx + 1) % CLOCK_ENVIRONMENTS.length;
    setEnvIdx(nextIdx);
    const next = generateClockChallenge(difficulty, nextIdx);
    setChallenge(next);
    setInteractiveHour(next.givenHour);
    setInteractiveMinute(next.givenMinute);
    setUserAnswer('');
    setSubmitted(false);
    setIsCorrect(false);
    setAnimatingSolution(false);
    setHintsUsed(0);
    startTimeRef.current = Date.now();
  };

  const handleAdjustMinutes = (delta: number) => {
    setAnimatingSolution(false);
    let nextTotal = interactiveHour * 60 + interactiveMinute + delta;
    while (nextTotal < 60) nextTotal += 12 * 60;
    let nextH = Math.floor((nextTotal / 60) % 12);
    if (nextH === 0) nextH = 12;
    const nextM = ((nextTotal % 60) + 60) % 60;
    setInteractiveHour(nextH);
    setInteractiveMinute(nextM);
  };

  const handleAnimateSolution = () => {
    setAnimatingSolution(true);
    setInteractiveHour(challenge.targetVisualHour);
    setInteractiveMinute(challenge.targetVisualMinute);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = userAnswer.trim().replace(/\s/g, '');
    const cleanExp = challenge.expectedAnswer.trim().replace(/\s/g, '');
    let correct = false;
    if (challenge.type === 'angle' || challenge.type === 'right_angle_time') {
      correct = Math.abs(Number(cleanUser) - Number(cleanExp)) <= 0.6;
    } else {
      correct = cleanUser.toLowerCase() === cleanExp.toLowerCase();
    }
    setIsCorrect(correct);
    setSubmitted(true);
    const seconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    onPuzzleComplete?.(correct, { hintsUsed, seconds });
  };

  const currentAngle = calculateClockAngle(interactiveHour, interactiveMinute);

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-100 text-sky-800 inline-flex items-center gap-1">
            <ClockIcon className="w-3 h-3" />
            <span>6 Realistic 3D Clock Scenes • Interactive Hands</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">
            3D Clock Logic Studio — {challenge.env.label}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => loadNewScene()}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Scene</span>
        </button>
      </div>

      {/* 6 Scene Switcher Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CLOCK_ENVIRONMENTS.map((env, i) => (
          <button
            key={env.id}
            type="button"
            onClick={() => loadNewScene(i)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              challenge.env.id === env.id
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {env.label}
          </button>
        ))}
      </div>

      {/* Prompt */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 border border-sky-200 space-y-1">
        <p className="text-[11px] uppercase font-extrabold text-sky-800">Active Chronometric Mission</p>
        <p className="text-sm font-bold text-slate-900 leading-relaxed">{challenge.questionText}</p>
      </div>

      {/* 3D Canvas + Hand Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 relative h-72 md:h-80 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
          <Canvas camera={{ position: [0, 0, 5.6], fov: 44 }}>
            <ambientLight intensity={0.9} />
            <directionalLight position={[4, 6, 8]} intensity={1.3} />
            <OrbitControls enableZoom={false} minPolarAngle={Math.PI / 3} maxPolarAngle={(2 * Math.PI) / 3} />
            <Clock3DScene
              hour={interactiveHour}
              minute={interactiveMinute}
              env={challenge.env}
              animatingSolution={animatingSolution}
            />
          </Canvas>

          <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-white flex items-center gap-2">
            <span className="font-mono font-bold text-cyan-300 text-sm">
              {interactiveHour}:{String(interactiveMinute).padStart(2, '0')}
            </span>
            <span className="text-slate-400">•</span>
            <span className="font-mono font-bold text-amber-300">{currentAngle}° gap</span>
          </div>

          <button
            type="button"
            onClick={handleAnimateSolution}
            className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-emerald-600/95 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Animate 3D Solution Position</span>
          </button>
        </div>

        {/* Manual Hand Controls + Answer Input */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
              Manual 3D Clock Hand Controls
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: '-1 Hr', delta: -60 },
                { label: '-15 Min', delta: -15 },
                { label: '-1 Min', delta: -1 },
                { label: '+1 Hr', delta: 60 },
                { label: '+15 Min', delta: 15 },
                { label: '+1 Min', delta: 1 },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => handleAdjustMinutes(btn.delta)}
                  className="py-2 px-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                >
                  {btn.delta < 0 ? <Minus className="w-3 h-3 text-rose-500" /> : <Plus className="w-3 h-3 text-emerald-600" />}
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Your Answer ({challenge.answerHintFormat})
              </label>
              <input
                type="text"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Enter exact value..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={!userAnswer.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition-all"
            >
              Verify Clock Answer
            </button>
          </form>

          {submitted && (
            <div
              className={`rounded-xl p-3 text-xs space-y-1.5 border ${
                isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-1.5 font-extrabold">
                {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
                <span>
                  {isCorrect ? 'Exact Precision! +25 Arena Points' : `Expected Answer: ${challenge.expectedAnswer}`}
                </span>
              </div>
              <p className="leading-relaxed opacity-90">{challenge.explanation}</p>
            </div>
          )}
        </div>
      </div>

      {/* Live AI Logic Coach */}
      <AILogicCoachPanel
        gameTitle="3D Clock Logic Studio"
        activePrompt={challenge.questionText}
        coachTopic="Analog clock hand angles (30H + 0.5M vs 6M), vertical mirror time (11:60 - T), and relative hand speed (5.5 deg/min)"
        difficulty={normalizeDiff(difficulty)}
        localHints={challenge.hints}
        onHintUsed={() => setHintsUsed((h) => h + 1)}
      />
    </div>
  );
};
