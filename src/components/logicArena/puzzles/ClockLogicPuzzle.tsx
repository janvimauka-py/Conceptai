import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  Clock as ClockIcon,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Plus,
  Minus,
} from 'lucide-react';

interface ClockChallenge {
  type: 'angle' | 'elapsed_time' | 'mirror_image';
  givenHour: number;
  givenMinute: number;
  addHours?: number;
  addMinutes?: number;
  expectedAnswer: string;
  expectedNumericAngle?: number;
  questionText: string;
  explanation: string;
}

function calculateClockAngle(hour: number, minute: number): number {
  const h = hour % 12;
  const m = minute % 60;
  const hourAngle = h * 30 + m * 0.5;
  const minuteAngle = m * 6;
  let diff = Math.abs(hourAngle - minuteAngle);
  if (diff > 180) diff = 360 - diff;
  return Number(diff.toFixed(1));
}

function generateClockChallenge(difficulty: 'easy' | 'medium' | 'hard'): ClockChallenge {
  const hour = Math.floor(Math.random() * 12) + 1;
  const minuteCandidates = difficulty === 'easy' ? [0, 15, 30, 45] : [10, 20, 25, 35, 40, 50];
  const minute = minuteCandidates[Math.floor(Math.random() * minuteCandidates.length)];

  const types: Array<'angle' | 'elapsed_time' | 'mirror_image'> =
    difficulty === 'easy'
      ? ['angle', 'elapsed_time']
      : ['angle', 'elapsed_time', 'mirror_image'];

  const selectedType = types[Math.floor(Math.random() * types.length)];

  if (selectedType === 'angle') {
    const angle = calculateClockAngle(hour, minute);
    const padM = String(minute).padStart(2, '0');
    return {
      type: 'angle',
      givenHour: hour,
      givenMinute: minute,
      expectedAnswer: `${angle}`,
      expectedNumericAngle: angle,
      questionText: `What is the exact angle in degrees between the hour and minute hands at ${hour}:${padM}?`,
      explanation: `At ${hour}:${padM}, the minute hand is at ${minute * 6}° and the hour hand is at (${hour % 12} × 30° + ${minute} × 0.5°) = ${
        (hour % 12) * 30 + minute * 0.5
      }°. The difference is |${(hour % 12) * 30 + minute * 0.5}° - ${minute * 6}°| = ${angle}°.`,
    };
  }

  if (selectedType === 'elapsed_time') {
    const addH = Math.floor(Math.random() * 3) + 1;
    const addM = [15, 30, 45][Math.floor(Math.random() * 3)];
    const totalMinutes = hour * 60 + minute + addH * 60 + addM;
    let endH = Math.floor((totalMinutes / 60) % 12);
    if (endH === 0) endH = 12;
    const endM = totalMinutes % 60;
    const padGivenM = String(minute).padStart(2, '0');
    const padEndM = String(endM).padStart(2, '0');
    const ans = `${endH}:${padEndM}`;

    return {
      type: 'elapsed_time',
      givenHour: hour,
      givenMinute: minute,
      addHours: addH,
      addMinutes: addM,
      expectedAnswer: ans,
      questionText: `If the clock currently shows ${hour}:${padGivenM}, what time will it display after exactly ${addH} hours and ${addM} minutes? (Format H:MM)`,
      explanation: `Adding ${addH} hours and ${addM} minutes to ${hour}:${padGivenM} gives ${hour + addH}:${Number(minute) + addM}. Normalizing minutes and 12-hour wrap yields ${ans}.`,
    };
  }

  // Mirror Image
  const totalMin = hour * 60 + minute;
  const mirrorMin = 12 * 60 - totalMin;
  let mirH = Math.floor((mirrorMin / 60) % 12);
  if (mirH === 0) mirH = 12;
  const mirM = mirrorMin % 60;
  const padGivenM = String(minute).padStart(2, '0');
  const padMirM = String(mirM).padStart(2, '0');
  const ans = `${mirH}:${padMirM}`;

  return {
    type: 'mirror_image',
    givenHour: hour,
    givenMinute: minute,
    expectedAnswer: ans,
    questionText: `If a clock shows ${hour}:${padGivenM} when viewed directly, what time does its reflection show in a vertical flat mirror? (Format H:MM)`,
    explanation: `For vertical plane mirror reflections, subtract the given time from 11:60 (12:00). 11:60 - ${hour}:${padGivenM} = ${ans}.`,
  };
}

// 3D Clock Dial Scene
const Clock3DScene: React.FC<{
  hour: number;
  minute: number;
}> = ({ hour, minute }) => {
  const clockRef = useRef<THREE.Group>(null);

  // Rotation angles for hands: 12 o'clock is 0 rad (top)
  const minuteAngle = -(minute / 60) * Math.PI * 2;
  const hourAngle = -((hour % 12) / 12 + minute / (12 * 60)) * Math.PI * 2;

  useFrame(({ clock }) => {
    if (clockRef.current) {
      clockRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.4) * 0.1;
    }
  });

  return (
    <group ref={clockRef} position={[0, 0, 0]}>
      {/* Outer Golden Bezel */}
      <mesh position={[0, 0, -0.15]}>
        <cylinderGeometry args={[2.5, 2.5, 0.3, 48]} />
        <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* Clock Face Plate */}
      <mesh position={[0, 0, 0.01]}>
        <cylinderGeometry args={[2.3, 2.3, 0.05, 48]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
      </mesh>

      {/* 12 Hour Marks on Dial */}
      {Array.from({ length: 12 }, (_, i) => {
        const num = i + 1;
        const ang = (num / 12) * Math.PI * 2;
        const radius = 1.8;
        const x = Math.sin(ang) * radius;
        const y = Math.cos(ang) * radius;
        return (
          <group key={num} position={[x, y, 0.06]}>
            <Text fontSize={0.28} color="#0F172A" anchorX="center" anchorY="middle">
              {String(num)}
            </Text>
          </group>
        );
      })}

      {/* Hour Hand (Thick Blue) */}
      <group rotation={[0, 0, hourAngle]} position={[0, 0, 0.08]}>
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[0.14, 1.2, 0.04]} />
          <meshStandardMaterial color="#1E40AF" roughness={0.3} />
        </mesh>
      </group>

      {/* Minute Hand (Slender Emerald) */}
      <group rotation={[0, 0, minuteAngle]} position={[0, 0, 0.12]}>
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[0.08, 1.7, 0.04]} />
          <meshStandardMaterial color="#10B981" roughness={0.3} />
        </mesh>
      </group>

      {/* Center Pivot Brass Pin */}
      <mesh position={[0, 0, 0.16]}>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 16]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.8} />
      </mesh>
    </group>
  );
};

export const ClockLogicPuzzle: React.FC<{
  difficulty?: 'easy' | 'medium' | 'hard';
  onPuzzleComplete?: (correct: boolean) => void;
}> = ({ difficulty = 'easy', onPuzzleComplete }) => {
  const [challenge, setChallenge] = useState<ClockChallenge>(() => generateClockChallenge(difficulty));
  const [interactiveHour, setInteractiveHour] = useState(challenge.givenHour);
  const [interactiveMinute, setInteractiveMinute] = useState(challenge.givenMinute);
  const [userAnswer, setUserAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleAdjustMinutes = (delta: number) => {
    let nextTotal = interactiveHour * 60 + interactiveMinute + delta;
    if (nextTotal < 60) nextTotal += 12 * 60;
    let nextH = Math.floor((nextTotal / 60) % 12);
    if (nextH === 0) nextH = 12;
    const nextM = ((nextTotal % 60) + 60) % 60;
    setInteractiveHour(nextH);
    setInteractiveMinute(nextM);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = userAnswer.trim().replace(/\s/g, '');
    const cleanExp = challenge.expectedAnswer.trim().replace(/\s/g, '');

    let correct = false;
    if (challenge.type === 'angle') {
      correct = Math.abs(Number(cleanUser) - Number(cleanExp)) <= 0.5;
    } else {
      correct = cleanUser.toLowerCase() === cleanExp.toLowerCase();
    }

    setIsCorrect(correct);
    setSubmitted(true);
    if (onPuzzleComplete) {
      onPuzzleComplete(correct);
    }
  };

  const handleNextChallenge = () => {
    const next = generateClockChallenge(difficulty);
    setChallenge(next);
    setInteractiveHour(next.givenHour);
    setInteractiveMinute(next.givenMinute);
    setUserAnswer('');
    setSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
  };

  const currentAngle = calculateClockAngle(interactiveHour, interactiveMinute);

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 flex items-center space-x-1">
              <ClockIcon className="w-3 h-3" />
              <span>3D Chronometric Geometry</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400 capitalize">
              Difficulty: {difficulty}
            </span>
          </div>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">
            Clock Logic &amp; Hand Angle Studio
          </h2>
        </div>

        <button
          onClick={handleNextChallenge}
          className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center space-x-1 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Fresh Challenge</span>
        </button>
      </div>

      {/* Challenge Question Prompt */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border border-emerald-200/80 space-y-1">
        <p className="text-xs uppercase font-bold text-emerald-800">Challenge Objective</p>
        <p className="text-sm md:text-base font-extrabold text-slate-900">
          {challenge.questionText}
        </p>
      </div>

      {/* 3D Animated Clock Scene */}
      <div className="relative w-full h-64 md:h-72 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl overflow-hidden border border-slate-700 shadow-inner">
        <Canvas camera={{ position: [0, 0, 5.2], fov: 45 }}>
          <ambientLight intensity={1.1} />
          <pointLight position={[6, 6, 6]} intensity={1.8} />
          <directionalLight position={[-4, 4, 3]} intensity={1.0} />

          <Clock3DScene hour={interactiveHour} minute={interactiveMinute} />

          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>

        {/* Floating Digital Readout & Angle HUD */}
        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono text-white flex items-center space-x-2">
          <span className="text-emerald-400 font-bold">
            {interactiveHour}:{String(interactiveMinute).padStart(2, '0')}
          </span>
          <span className="text-slate-400">•</span>
          <span className="text-sky-300 font-bold">{currentAngle}° angle</span>
        </div>

        <div className="absolute bottom-2 right-3 text-[10px] text-slate-400">
          Interactive 3D Analog Chronometer
        </div>
      </div>

      {/* Interactive Time Adjuster Buttons */}
      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-700">Manipulate Clock Hands:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => handleAdjustMinutes(-60)}
            className="px-2.5 py-1 bg-white hover:bg-slate-100 rounded-lg border border-slate-300 font-bold flex items-center space-x-1"
          >
            <Minus className="w-3 h-3" />
            <span>1 Hour</span>
          </button>
          <button
            onClick={() => handleAdjustMinutes(-15)}
            className="px-2.5 py-1 bg-white hover:bg-slate-100 rounded-lg border border-slate-300 font-bold flex items-center space-x-1"
          >
            <Minus className="w-3 h-3" />
            <span>15 Min</span>
          </button>
          <button
            onClick={() => handleAdjustMinutes(15)}
            className="px-2.5 py-1 bg-white hover:bg-slate-100 rounded-lg border border-slate-300 font-bold flex items-center space-x-1"
          >
            <Plus className="w-3 h-3" />
            <span>15 Min</span>
          </button>
          <button
            onClick={() => handleAdjustMinutes(60)}
            className="px-2.5 py-1 bg-white hover:bg-slate-100 rounded-lg border border-slate-300 font-bold flex items-center space-x-1"
          >
            <Plus className="w-3 h-3" />
            <span>1 Hour</span>
          </button>
        </div>
      </div>

      {/* Answer Input Submission */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Your Calculated Answer:
          </label>
          <div className="relative max-w-sm">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder={challenge.type === 'angle' ? 'e.g. 75 or 75.5' : 'e.g. 8:20'}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold outline-none focus:border-emerald-500 font-mono"
              required
            />
            {challenge.type === 'angle' && (
              <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">deg (°)</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="text-xs font-bold text-slate-500 hover:text-emerald-600 flex items-center space-x-1"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5"
          >
            <span>Verify Calculation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Hint Box */}
      {showHint && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1 animate-fade-in">
          <p className="font-bold flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Clock Arithmetic Hint</span>
          </p>
          {challenge.type === 'angle' && (
            <p>• Hand Angle Formula: θ = |30 × H - 5.5 × M|. If angle &gt; 180°, subtract from 360°.</p>
          )}
          {challenge.type === 'mirror_image' && (
            <p>• Vertical Mirror Reflection: Subtract actual time from 11:60 (12:00).</p>
          )}
          {challenge.type === 'elapsed_time' && (
            <p>• Add hours and minutes separately, then convert any surplus minutes (≥ 60) into hours.</p>
          )}
        </div>
      )}

      {/* Verification & Detailed Step-by-Step Explanation */}
      {submitted && (
        <div
          className={`p-4 rounded-2xl border space-y-2.5 animate-fade-in ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-center space-x-2 font-bold text-sm">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Exact match! Your clock calculation is 100% correct!</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <span>Incorrect calculation. Expected answer was &apos;{challenge.expectedAnswer}&apos;.</span>
              </>
            )}
          </div>

          <div className="text-xs space-y-1 bg-white/70 p-3 rounded-xl border border-slate-200">
            <p className="font-bold text-slate-900">Step-by-Step Derivation:</p>
            <p className="text-slate-700">{challenge.explanation}</p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleNextChallenge}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-sm"
            >
              <span>Next Fresh Challenge</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
