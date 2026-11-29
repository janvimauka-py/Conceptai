import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import {
  Code2,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  ArrowRight,
  Delete,
} from 'lucide-react';

interface CodingChallenge {
  sourceWord: string;
  encodedSource: string;
  targetWord: string;
  expectedAnswer: string;
  ruleType: 'forward_shift' | 'backward_shift' | 'reverse' | 'alternating';
  ruleDescription: string;
  shiftAmount: number;
}

const WORDS_POOL = [
  'CAT', 'DOG', 'BIRD', 'FISH', 'LION', 'BEAR', 'WOLF', 'STAR',
  'MOON', 'SUN', 'TREE', 'LEAF', 'GOLD', 'IRON', 'BLUE', 'ROSE'
];

function applyShift(word: string, shift: number): string {
  return word
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0) - 65;
      const shifted = (code + shift + 26) % 26;
      return String.fromCharCode(65 + shifted);
    })
    .join('');
}

function generateCodingChallenge(difficulty: 'easy' | 'medium' | 'hard'): CodingChallenge {
  const w1 = WORDS_POOL[Math.floor(Math.random() * (WORDS_POOL.length / 2))];
  let w2 = WORDS_POOL[Math.floor(Math.random() * (WORDS_POOL.length / 2)) + Math.floor(WORDS_POOL.length / 2)];
  while (w2.length !== w1.length) {
    w2 = WORDS_POOL[Math.floor(Math.random() * WORDS_POOL.length)];
  }

  let rule: 'forward_shift' | 'backward_shift' | 'reverse' | 'alternating' = 'forward_shift';
  let shift = 1;

  if (difficulty === 'easy') {
    rule = 'forward_shift';
    shift = Math.floor(Math.random() * 2) + 1; // +1 or +2
  } else if (difficulty === 'medium') {
    rule = Math.random() > 0.4 ? 'forward_shift' : 'backward_shift';
    shift = rule === 'forward_shift' ? Math.floor(Math.random() * 3) + 2 : -(Math.floor(Math.random() * 2) + 1);
  } else {
    const rules: Array<'forward_shift' | 'backward_shift' | 'reverse' | 'alternating'> = [
      'forward_shift', 'backward_shift', 'reverse', 'alternating'
    ];
    rule = rules[Math.floor(Math.random() * rules.length)];
    shift = Math.floor(Math.random() * 4) + 2;
  }

  let enc1 = '';
  let ans2 = '';

  if (rule === 'forward_shift' || rule === 'backward_shift') {
    enc1 = applyShift(w1, shift);
    ans2 = applyShift(w2, shift);
  } else if (rule === 'reverse') {
    enc1 = w1.split('').reverse().join('');
    ans2 = w2.split('').reverse().join('');
  } else {
    // Alternating (+1, -1, +1, -1)
    enc1 = w1.split('').map((c, i) => applyShift(c, i % 2 === 0 ? 1 : -1)).join('');
    ans2 = w2.split('').map((c, i) => applyShift(c, i % 2 === 0 ? 1 : -1)).join('');
  }

  const desc =
    rule === 'forward_shift'
      ? `Each letter is shifted forward by +${shift} position(s) in the alphabet.`
      : rule === 'backward_shift'
      ? `Each letter is shifted backward by ${shift} position(s) in the alphabet.`
      : rule === 'reverse'
      ? `The word's letters are completely reversed in sequence.`
      : `Alternating shift: odd positions shift forward +1, even positions shift backward -1.`;

  return {
    sourceWord: w1,
    encodedSource: enc1,
    targetWord: w2,
    expectedAnswer: ans2,
    ruleType: rule,
    ruleDescription: desc,
    shiftAmount: shift,
  };
}

// 3D Alphabet Tiles Scene with Three.js
const Alphabet3DScene: React.FC<{
  challenge: CodingChallenge;
  userSlots: string[];
}> = ({ challenge, userSlots }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.4) * 0.15;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.4, 0]}>
      {/* Background Grid Plate */}
      <mesh position={[0, 0, -1]}>
        <boxGeometry args={[10, 4.5, 0.2]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>

      {/* Row 1: Source Word -> Encoded Source */}
      <group position={[0, 1.2, 0]}>
        {challenge.sourceWord.split('').map((ch, i) => (
          <group key={i} position={[(i - (challenge.sourceWord.length - 1) / 2) * 1.3 - 2.2, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.9, 0.9, 0.3]} />
              <meshStandardMaterial color="#3B82F6" roughness={0.3} />
            </mesh>
            <Text position={[0, 0, 0.18]} fontSize={0.45} color="#FFFFFF" anchorX="center" anchorY="middle">
              {ch}
            </Text>
          </group>
        ))}

        <Text position={[0, 0, 0]} fontSize={0.4} color="#94A3B8" anchorX="center" anchorY="middle">
          =
        </Text>

        {challenge.encodedSource.split('').map((ch, i) => (
          <group key={i} position={[(i - (challenge.encodedSource.length - 1) / 2) * 1.3 + 2.2, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.9, 0.9, 0.3]} />
              <meshStandardMaterial color="#10B981" roughness={0.3} />
            </mesh>
            <Text position={[0, 0, 0.18]} fontSize={0.45} color="#FFFFFF" anchorX="center" anchorY="middle">
              {ch}
            </Text>
          </group>
        ))}
      </group>

      {/* Row 2: Target Word -> ? User Answer Tiles */}
      <group position={[0, -0.8, 0]}>
        {challenge.targetWord.split('').map((ch, i) => (
          <group key={i} position={[(i - (challenge.targetWord.length - 1) / 2) * 1.3 - 2.2, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.9, 0.9, 0.3]} />
              <meshStandardMaterial color="#6366F1" roughness={0.3} />
            </mesh>
            <Text position={[0, 0, 0.18]} fontSize={0.45} color="#FFFFFF" anchorX="center" anchorY="middle">
              {ch}
            </Text>
          </group>
        ))}

        <Text position={[0, 0, 0]} fontSize={0.4} color="#94A3B8" anchorX="center" anchorY="middle">
          =
        </Text>

        {challenge.targetWord.split('').map((_, i) => {
          const filled = userSlots[i] || '?';
          return (
            <group key={i} position={[(i - (challenge.targetWord.length - 1) / 2) * 1.3 + 2.2, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.9, 0.9, 0.3]} />
                <meshStandardMaterial color={userSlots[i] ? '#F59E0B' : '#475569'} roughness={0.3} />
              </mesh>
              <Text position={[0, 0, 0.18]} fontSize={0.45} color="#FFFFFF" anchorX="center" anchorY="middle">
                {filled}
              </Text>
            </group>
          );
        })}
      </group>
    </group>
  );
};

export const ABCCodingPuzzle: React.FC<{
  difficulty?: 'easy' | 'medium' | 'hard';
  onPuzzleComplete?: (correct: boolean) => void;
}> = ({ difficulty = 'easy', onPuzzleComplete }) => {
  const [challenge, setChallenge] = useState<CodingChallenge>(() => generateCodingChallenge(difficulty));
  const [userSlots, setUserSlots] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleTileClick = (letter: string) => {
    if (userSlots.length < challenge.targetWord.length) {
      setUserSlots((prev) => [...prev, letter]);
    }
  };

  const handleBackspace = () => {
    setUserSlots((prev) => prev.slice(0, prev.length - 1));
    setSubmitted(false);
  };

  const handleClear = () => {
    setUserSlots([]);
    setSubmitted(false);
  };

  const handleSubmit = () => {
    const userAnswer = userSlots.join('');
    const correct = userAnswer === challenge.expectedAnswer;
    setIsCorrect(correct);
    setSubmitted(true);
    if (onPuzzleComplete) {
      onPuzzleComplete(correct);
    }
  };

  const handleNextChallenge = () => {
    setChallenge(generateCodingChallenge(difficulty));
    setUserSlots([]);
    setSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
  };

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 flex items-center space-x-1">
              <Code2 className="w-3 h-3" />
              <span>Alphabet Cryptography</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400 capitalize">
              Difficulty: {difficulty}
            </span>
          </div>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">
            ABC Coding Logic &amp; Pattern Deduction
          </h2>
        </div>

        <button
          onClick={handleNextChallenge}
          className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center space-x-1 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Fresh Pattern</span>
        </button>
      </div>

      {/* Clue Prompt Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-sky-50 to-blue-50 border border-indigo-200/80 text-center space-y-1">
        <p className="text-xs uppercase font-bold text-slate-500">Decryption Challenge</p>
        <p className="text-base md:text-lg font-extrabold text-slate-900">
          If <span className="text-blue-700 font-mono">{challenge.sourceWord}</span> ={' '}
          <span className="text-emerald-700 font-mono">{challenge.encodedSource}</span>, then{' '}
          <span className="text-indigo-700 font-mono">{challenge.targetWord}</span> ={' '}
          <span className="text-amber-700 font-mono font-black">
            {userSlots.length > 0 ? userSlots.join('') : '?'.repeat(challenge.targetWord.length)}
          </span>
        </p>
      </div>

      {/* 3D Alphabet Tiles Canvas */}
      <div className="relative w-full h-56 md:h-64 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
        <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
          <ambientLight intensity={1.0} />
          <pointLight position={[5, 5, 5]} intensity={1.5} />
          <directionalLight position={[-4, 4, 3]} intensity={1.2} />

          <Alphabet3DScene challenge={challenge} userSlots={userSlots} />

          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>

        <div className="absolute bottom-2 right-3 text-[10px] text-slate-400">
          Interactive 3D Alphabet Matrix
        </div>
      </div>

      {/* Interactive Alphabet Tile Selection Keyboard */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Click Alphabet Tiles to Compose Solution:</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleBackspace}
              disabled={userSlots.length === 0}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center space-x-1 disabled:opacity-40"
            >
              <Delete className="w-3.5 h-3.5" />
              <span>Backspace</span>
            </button>
            <button
              onClick={handleClear}
              disabled={userSlots.length === 0}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold disabled:opacity-40"
            >
              Clear
            </button>
          </div>
        </div>

        {/* 26 Letter Tiles */}
        <div className="grid grid-cols-9 sm:grid-cols-13 gap-1.5 max-w-xl mx-auto">
          {alphabet.map((letter) => (
            <button
              key={letter}
              onClick={() => handleTileClick(letter)}
              disabled={userSlots.length >= challenge.targetWord.length}
              className="aspect-square rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white font-extrabold text-sm md:text-base border border-slate-200 shadow-2xs transition-all active:scale-95 disabled:opacity-40"
            >
              {letter}
            </button>
          ))}
        </div>
      </div>

      {/* Submit / Hint Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => setShowHint((h) => !h)}
          className="text-xs font-bold text-slate-500 hover:text-blue-600 flex items-center space-x-1"
        >
          <HelpCircle className="w-4 h-4" />
          <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
        </button>

        <button
          onClick={handleSubmit}
          disabled={userSlots.length < challenge.targetWord.length}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5"
        >
          <span>Verify Decoded Word</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Hint Box */}
      {showHint && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1 animate-fade-in">
          <p className="font-bold flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Pattern Analysis Hint</span>
          </p>
          <p>
            Examine the letter difference between &apos;{challenge.sourceWord[0]}&apos; and &apos;{challenge.encodedSource[0]}&apos; in the alphabet.
            Check if letters advance forward or move backward!
          </p>
        </div>
      )}

      {/* Verification Feedback */}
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
                <span>Correct! You cracked the cipher transformation!</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <span>Not quite. Your output was &apos;{userSlots.join('')}&apos;, but the expected word was &apos;{challenge.expectedAnswer}&apos;.</span>
              </>
            )}
          </div>

          <div className="text-xs space-y-1 bg-white/70 p-3 rounded-xl border border-slate-200">
            <p className="font-bold text-slate-900">Pattern Explanation:</p>
            <p className="text-slate-700">{challenge.ruleDescription}</p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleNextChallenge}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-sm"
            >
              <span>Next Fresh Pattern</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
