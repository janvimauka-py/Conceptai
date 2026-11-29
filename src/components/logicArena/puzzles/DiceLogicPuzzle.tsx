import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  Boxes,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Eye,
} from 'lucide-react';

interface DiceChallenge {
  type: 'opposite_face' | 'missing_face' | 'adjacent_spatial';
  question: string;
  expectedAnswer: number;
  explanation: string;
  topFace: number;
  frontFace: number;
  rightFace: number;
}

// In standard cubic dice:
// 1 is opposite 6 (sum = 7)
// 2 is opposite 5 (sum = 7)
// 3 is opposite 4 (sum = 7)
function getOpposite(num: number): number {
  return 7 - num;
}

function generateDiceChallenge(difficulty: 'easy' | 'medium' | 'hard'): DiceChallenge {
  const top = [1, 2, 3, 4, 5, 6][Math.floor(Math.random() * 6)];
  const possibleFronts = [1, 2, 3, 4, 5, 6].filter((n) => n !== top && n !== getOpposite(top));
  const front = possibleFronts[Math.floor(Math.random() * possibleFronts.length)];

  // For a standard right-handed die:
  // (top × front) defines right face
  const rightCandidates = [1, 2, 3, 4, 5, 6].filter(
    (n) => n !== top && n !== getOpposite(top) && n !== front && n !== getOpposite(front)
  );
  const right = rightCandidates[0] || 3;

  if (difficulty === 'easy') {
    const askFace = [top, front, right][Math.floor(Math.random() * 3)];
    const opp = getOpposite(askFace);
    return {
      type: 'opposite_face',
      question: `In a standard cubic die, opposite faces always sum to 7. What number is directly OPPOSITE to face ${askFace}?`,
      expectedAnswer: opp,
      explanation: `Standard cubic dice satisfy the invariant: Face + Opposite = 7. Therefore, 7 - ${askFace} = ${opp}.`,
      topFace: top,
      frontFace: front,
      rightFace: right,
    };
  }

  if (difficulty === 'medium') {
    const oppTop = getOpposite(top);
    return {
      type: 'missing_face',
      question: `Inspecting this 3D die, the TOP face is ${top} and the FRONT face is ${front}. What number is on the BOTTOM (opposite of top)?`,
      expectedAnswer: oppTop,
      explanation: `The bottom face is directly opposite the top face (${top}). Because opposite faces sum to 7, the bottom face must be 7 - ${top} = ${oppTop}.`,
      topFace: top,
      frontFace: front,
      rightFace: right,
    };
  }

  // Hard: Adjacent Spatial
  const oppRight = getOpposite(right);
  return {
    type: 'adjacent_spatial',
    question: `If the top face is ${top} and the right face is ${right}, what number is on the LEFT hidden face (opposite to right face ${right})?`,
    expectedAnswer: oppRight,
    explanation: `The left hidden face is opposite the right face (${right}). Opposite faces sum to 7, so 7 - ${right} = ${oppRight}.`,
    topFace: top,
    frontFace: front,
    rightFace: right,
  };
}

// 3D Rotatable Die Component
const Single3DDie: React.FC<{
  topFace: number;
  frontFace: number;
  rightFace: number;
}> = ({ topFace, frontFace, rightFace }) => {
  const meshRef = useRef<THREE.Group>(null);

  const bottomFace = getOpposite(topFace);
  const backFace = getOpposite(frontFace);
  const leftFace = getOpposite(rightFace);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(clock.elapsedTime * 1.5) * 0.08;
    }
  });

  return (
    <group ref={meshRef} position={[0, 0, 0]}>
      {/* Cube Body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.2, 2.2, 2.2]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.2} metalness={0.1} />
      </mesh>

      {/* Front Face (+Z) */}
      <Text position={[0, 0, 1.12]} fontSize={0.7} color="#0F172A" anchorX="center" anchorY="middle">
        {String(frontFace)}
      </Text>

      {/* Back Face (-Z) */}
      <Text position={[0, 0, -1.12]} rotation={[0, Math.PI, 0]} fontSize={0.7} color="#0F172A" anchorX="center" anchorY="middle">
        {String(backFace)}
      </Text>

      {/* Top Face (+Y) */}
      <Text position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.7} color="#0F172A" anchorX="center" anchorY="middle">
        {String(topFace)}
      </Text>

      {/* Bottom Face (-Y) */}
      <Text position={[0, -1.12, 0]} rotation={[Math.PI / 2, 0, 0]} fontSize={0.7} color="#0F172A" anchorX="center" anchorY="middle">
        {String(bottomFace)}
      </Text>

      {/* Right Face (+X) */}
      <Text position={[1.12, 0, 0]} rotation={[0, Math.PI / 2, 0]} fontSize={0.7} color="#0F172A" anchorX="center" anchorY="middle">
        {String(rightFace)}
      </Text>

      {/* Left Face (-X) */}
      <Text position={[-1.12, 0, 0]} rotation={[0, -Math.PI / 2, 0]} fontSize={0.7} color="#0F172A" anchorX="center" anchorY="middle">
        {String(leftFace)}
      </Text>
    </group>
  );
};

export const DiceLogicPuzzle: React.FC<{
  difficulty?: 'easy' | 'medium' | 'hard';
  onPuzzleComplete?: (correct: boolean) => void;
}> = ({ difficulty = 'easy', onPuzzleComplete }) => {
  const [challenge, setChallenge] = useState<DiceChallenge>(() => generateDiceChallenge(difficulty));
  const [userSelectedFace, setUserSelectedFace] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showNet, setShowNet] = useState(false);

  const handleSubmit = (num: number) => {
    setUserSelectedFace(num);
    const correct = num === challenge.expectedAnswer;
    setIsCorrect(correct);
    setSubmitted(true);
    if (onPuzzleComplete) {
      onPuzzleComplete(correct);
    }
  };

  const handleNextChallenge = () => {
    setChallenge(generateDiceChallenge(difficulty));
    setUserSelectedFace(null);
    setSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
    setShowNet(false);
  };

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 flex items-center space-x-1">
              <Boxes className="w-3 h-3" />
              <span>3D Spatial Geometry</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400 capitalize">
              Difficulty: {difficulty}
            </span>
          </div>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">
            3D Dice Logic &amp; Spatial Rotation Studio
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowNet((n) => !n)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center space-x-1 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-purple-600" />
            <span>{showNet ? 'Hide Unfolded Net' : 'Unfold 2D Net'}</span>
          </button>
          <button
            onClick={handleNextChallenge}
            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center space-x-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Fresh Die</span>
          </button>
        </div>
      </div>

      {/* Challenge Prompt */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-sky-50 border border-purple-200/80 space-y-1">
        <p className="text-xs uppercase font-bold text-purple-800">Spatial Challenge</p>
        <p className="text-sm md:text-base font-extrabold text-slate-900">
          {challenge.question}
        </p>
      </div>

      {/* 3D Rotatable Die Scene */}
      <div className="relative w-full h-64 md:h-72 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl overflow-hidden border border-slate-700 shadow-inner">
        <Canvas camera={{ position: [2.5, 2.5, 3.8], fov: 45 }}>
          <ambientLight intensity={1.1} />
          <pointLight position={[6, 8, 6]} intensity={1.8} />
          <directionalLight position={[-5, 5, 4]} intensity={1.2} />

          <Single3DDie
            topFace={challenge.topFace}
            frontFace={challenge.frontFace}
            rightFace={challenge.rightFace}
          />

          <OrbitControls enableZoom={true} enablePan={false} maxDistance={7} minDistance={2.5} />
        </Canvas>

        {/* Rotation Hint */}
        <div className="absolute bottom-2 right-3 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded text-[10px] text-slate-300 pointer-events-none">
          Click &amp; drag mouse to freely rotate 3D die
        </div>
      </div>

      {/* Optional Unfolded 2D Cube Net Diagram */}
      {showNet && (
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 animate-fade-in text-center">
          <p className="text-xs font-bold text-slate-700">Unfolded Cube Net View (Faces &amp; Opposite Symmetries):</p>
          <div className="inline-grid grid-cols-4 grid-rows-3 gap-1 p-2 bg-white rounded-xl border border-slate-200 text-xs font-extrabold">
            <div />
            <div className="w-9 h-9 flex items-center justify-center bg-blue-100 rounded text-blue-900 border">
              {challenge.topFace}
            </div>
            <div />
            <div />

            <div className="w-9 h-9 flex items-center justify-center bg-indigo-100 rounded text-indigo-900 border">
              {getOpposite(challenge.rightFace)}
            </div>
            <div className="w-9 h-9 flex items-center justify-center bg-emerald-100 rounded text-emerald-900 border">
              {challenge.frontFace}
            </div>
            <div className="w-9 h-9 flex items-center justify-center bg-indigo-100 rounded text-indigo-900 border">
              {challenge.rightFace}
            </div>
            <div className="w-9 h-9 flex items-center justify-center bg-emerald-100 rounded text-emerald-900 border">
              {getOpposite(challenge.frontFace)}
            </div>

            <div />
            <div className="w-9 h-9 flex items-center justify-center bg-blue-100 rounded text-blue-900 border">
              {getOpposite(challenge.topFace)}
            </div>
            <div />
            <div />
          </div>
          <p className="text-[11px] text-slate-500 italic">
            Opposite faces never touch each other in the unfolded net!
          </p>
        </div>
      )}

      {/* Answer Choice Buttons (1 through 6) */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-700">
          Select Your Deduce Face Number:
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 max-w-md mx-auto">
          {[1, 2, 3, 4, 5, 6].map((num) => {
            const isSelected = userSelectedFace === num;
            return (
              <button
                key={num}
                onClick={() => handleSubmit(num)}
                className={`aspect-square rounded-2xl font-black text-lg md:text-xl border shadow-sm transition-all active:scale-95 ${
                  isSelected
                    ? isCorrect
                      ? 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-400'
                      : 'bg-rose-600 text-white border-rose-700'
                    : 'bg-slate-100 hover:bg-purple-50 text-slate-800 hover:text-purple-700 border-slate-200 hover:border-purple-300'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hint & Verification */}
      <div className="flex justify-between items-center pt-1">
        <button
          type="button"
          onClick={() => setShowHint((h) => !h)}
          className="text-xs font-bold text-slate-500 hover:text-purple-600 flex items-center space-x-1"
        >
          <HelpCircle className="w-4 h-4" />
          <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
        </button>
      </div>

      {/* Hint Box */}
      {showHint && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1 animate-fade-in">
          <p className="font-bold flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Standard Cubic Invariant</span>
          </p>
          <p>
            On all standard dice, any pair of directly opposite faces add up to 7:
            (1 opposite 6, 2 opposite 5, 3 opposite 4).
          </p>
        </div>
      )}

      {/* Feedback & Mathematical Proof */}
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
                <span>Exact Deduction! Face {challenge.expectedAnswer} is correct!</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <span>Incorrect face. You selected {userSelectedFace}, but the true face is {challenge.expectedAnswer}.</span>
              </>
            )}
          </div>

          <div className="text-xs space-y-1 bg-white/70 p-3 rounded-xl border border-slate-200">
            <p className="font-bold text-slate-900">Spatial Deduction Proof:</p>
            <p className="text-slate-700">{challenge.explanation}</p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleNextChallenge}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-sm"
            >
              <span>Next Fresh Die Challenge</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
