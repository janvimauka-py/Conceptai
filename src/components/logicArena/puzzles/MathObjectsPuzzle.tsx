import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  Calculator as CalcIcon,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Scale,
} from 'lucide-react';

interface MathChallenge {
  category: 'ratio_scale' | 'percentage' | 'probability' | 'geometry';
  title: string;
  problemText: string;
  expectedAnswer: number;
  unit: string;
  explanation: string;
  leftPanWeight?: number;
  rightPanWeight?: number;
}

function generateMathChallenge(difficulty: 'easy' | 'medium' | 'hard'): MathChallenge {
  const categories: Array<'ratio_scale' | 'percentage' | 'probability' | 'geometry'> =
    difficulty === 'easy'
      ? ['ratio_scale', 'percentage']
      : ['ratio_scale', 'percentage', 'probability', 'geometry'];

  const cat = categories[Math.floor(Math.random() * categories.length)];

  if (cat === 'ratio_scale') {
    // 3W + known = target
    const w = Math.floor(Math.random() * 8) + 3;
    const known = Math.floor(Math.random() * 10) + 4;
    const total = 3 * w + known;

    return {
      category: 'ratio_scale',
      title: '3D Mechanical Balance Scale Equilibrium',
      problemText: `A balance scale is in equilibrium. The left pan holds 3 identical mystery blocks (W) plus a single ${known} kg iron weight. The right pan holds a single ${total} kg counterweight. What is the weight of one mystery block W in kg?`,
      expectedAnswer: w,
      unit: 'kg',
      explanation: `Equation of equilibrium: 3W + ${known} = ${total}. Subtracting ${known} gives 3W = ${total - known}, so W = ${total - known} / 3 = ${w} kg.`,
      leftPanWeight: total,
      rightPanWeight: total,
    };
  }

  if (cat === 'percentage') {
    const originalPrice = [200, 400, 500, 800][Math.floor(Math.random() * 4)];
    const discountPct = [10, 20, 25, 30][Math.floor(Math.random() * 4)];
    const discounted = originalPrice * (1 - discountPct / 100);

    return {
      category: 'percentage',
      title: 'Commercial Percentage & Discount Deduction',
      problemText: `An architectural model kit originally costs ₹${originalPrice}. During a limited flash promotion, it receives an instant ${discountPct}% discount. What is the final discounted price in ₹?`,
      expectedAnswer: discounted,
      unit: '₹',
      explanation: `Discount amount = ${discountPct}% of ₹${originalPrice} = ₹${(originalPrice * discountPct) / 100}. Final Price = ₹${originalPrice} - ₹${(originalPrice * discountPct) / 100} = ₹${discounted}.`,
    };
  }

  if (cat === 'probability') {
    const blue = Math.floor(Math.random() * 4) + 3;
    const gold = Math.floor(Math.random() * 3) + 2;
    const total = blue + gold;
    const pct = Number(((gold / total) * 100).toFixed(1));

    return {
      category: 'probability',
      title: 'Probability Sphere Selection',
      problemText: `A collection jar contains ${blue} blue spheres and ${gold} gold spheres (total ${total} spheres). What is the probability (in percentage %) of drawing a gold sphere at random?`,
      expectedAnswer: pct,
      unit: '%',
      explanation: `Probability P = Number of Favorable Outcomes (${gold}) / Total Outcomes (${total}) = ${gold}/${total} ≈ ${(gold / total).toFixed(3)}. In percentage: ${(gold / total).toFixed(3)} × 100 = ${pct}%.`,
    };
  }

  // Geometry
  const radius = Math.floor(Math.random() * 4) + 2;
  const height = Math.floor(Math.random() * 5) + 4;
  // Volume of cylinder = π * r^2 * h (rounded to 1 decimal)
  const vol = Number((Math.PI * radius * radius * height).toFixed(1));

  return {
    category: 'geometry',
    title: '3D Cylinder Volume Calculation',
    problemText: `Calculate the volume of a 3D cylinder with radius r = ${radius} m and height h = ${height} m. (Use π ≈ 3.14159, round to 1 decimal place). Formula: V = π·r²·h`,
    expectedAnswer: vol,
    unit: 'm³',
    explanation: `V = π × r² × h = π × (${radius})² × ${height} = π × ${radius * radius} × ${height} = ${radius * radius * height}π ≈ ${vol} m³.`,
  };
}

// 3D Math Lab Scene: Balance Scale, Measuring Cylinder, and Shapes
const MathObjects3DScene: React.FC<{
  challenge: MathChallenge;
}> = () => {
  const scaleBeamRef = useRef<THREE.Group>(null);
  const shapeRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (scaleBeamRef.current) {
      scaleBeamRef.current.rotation.z = Math.sin(t * 1.5) * 0.04;
    }
    if (shapeRef.current) {
      shapeRef.current.rotation.y += 0.02;
    }
  });

  return (
    <group position={[0, -0.6, 0]}>
      {/* Wooden Lab Workstation Table */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[10, 0.1, 6]} />
        <meshStandardMaterial color="#475569" roughness={0.4} />
      </mesh>

      {/* Central Balance Scale Fulcrum Pillar */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.15, 0.35, 2.4, 16]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.9, 0.9, 0.1, 24]} />
          <meshStandardMaterial color="#334155" />
        </mesh>

        {/* Oscillating Beam with Hanging Left and Right Pans */}
        <group ref={scaleBeamRef} position={[0, 2.3, 0]}>
          <mesh>
            <boxGeometry args={[4.8, 0.12, 0.12]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.9} />
          </mesh>

          {/* Left Pan */}
          <group position={[-2.2, -1.0, 0]}>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.8, 0.6, 0.1, 24]} />
              <meshStandardMaterial color="#F59E0B" metalness={0.8} />
            </mesh>
            {/* Mystery Blocks on Left */}
            <mesh position={[-0.2, 0.3, 0]} castShadow>
              <boxGeometry args={[0.4, 0.4, 0.4]} />
              <meshStandardMaterial color="#3B82F6" />
            </mesh>
            <mesh position={[0.2, 0.3, 0]} castShadow>
              <boxGeometry args={[0.4, 0.4, 0.4]} />
              <meshStandardMaterial color="#3B82F6" />
            </mesh>
          </group>

          {/* Right Pan */}
          <group position={[2.2, -1.0, 0]}>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.8, 0.6, 0.1, 24]} />
              <meshStandardMaterial color="#F59E0B" metalness={0.8} />
            </mesh>
            {/* Known Weight Block */}
            <mesh position={[0, 0.4, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.35, 0.6, 16]} />
              <meshStandardMaterial color="#10B981" />
            </mesh>
          </group>
        </group>
      </group>

      {/* Floating 3D Geometric Mathematical Object */}
      <group ref={shapeRef} position={[3.6, 1.4, -1]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.6, 0.6, 1.2, 24]} />
          <meshStandardMaterial color="#8B5CF6" transparent opacity={0.75} roughness={0.2} />
        </mesh>
        <Text position={[0, 0, 0.7]} fontSize={0.25} color="#FFFFFF" anchorX="center" anchorY="middle">
          r, h
        </Text>
      </group>
    </group>
  );
};

export const MathObjectsPuzzle: React.FC<{
  difficulty?: 'easy' | 'medium' | 'hard';
  onPuzzleComplete?: (correct: boolean) => void;
}> = ({ difficulty = 'easy', onPuzzleComplete }) => {
  const [challenge, setChallenge] = useState<MathChallenge>(() => generateMathChallenge(difficulty));
  const [userVal, setUserVal] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [showCalculator, setShowCalculator] = useState(false);

  // Calculator logic
  const handleCalcBtn = (val: string) => {
    if (val === 'C') {
      setCalcDisplay('0');
    } else if (val === '=') {
      try {
        const clean = calcDisplay.replace(/[^0-9+\-*/.]/g, '');
        // eslint-disable-next-line no-eval
        const res = Function(`'use strict'; return (${clean})`)();
        setCalcDisplay(String(Number(res.toFixed(2))));
      } catch {
        setCalcDisplay('Error');
      }
    } else {
      setCalcDisplay((prev) => (prev === '0' || prev === 'Error' ? val : prev + val));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(userVal.trim());
    const match = Math.abs(parsed - challenge.expectedAnswer) < 0.6;
    setIsCorrect(match);
    setSubmitted(true);
    if (onPuzzleComplete) {
      onPuzzleComplete(match);
    }
  };

  const handleNextChallenge = () => {
    setChallenge(generateMathChallenge(difficulty));
    setUserVal('');
    setSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
  };

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-100 text-sky-800 flex items-center space-x-1">
              <Scale className="w-3 h-3" />
              <span>3D Interactive Mathematical Lab</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400 capitalize">
              Difficulty: {difficulty}
            </span>
          </div>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">
            {challenge.title}
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowCalculator((c) => !c)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center space-x-1.5 transition-colors"
          >
            <CalcIcon className="w-4 h-4 text-blue-600" />
            <span>{showCalculator ? 'Hide Calculator' : 'Use Calculator'}</span>
          </button>
          <button
            onClick={handleNextChallenge}
            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center space-x-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Fresh Problem</span>
          </button>
        </div>
      </div>

      {/* Problem Prompt */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 border border-sky-200/80 space-y-1">
        <p className="text-xs uppercase font-bold text-sky-800">Challenge Specification</p>
        <p className="text-sm md:text-base font-extrabold text-slate-900 leading-relaxed">
          {challenge.problemText}
        </p>
      </div>

      {/* 3D Lab Scene */}
      <div className="relative w-full h-64 md:h-72 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl overflow-hidden border border-slate-700 shadow-inner">
        <Canvas camera={{ position: [0, 2.2, 5.2], fov: 45 }}>
          <ambientLight intensity={1.1} />
          <pointLight position={[6, 8, 6]} intensity={1.8} />
          <directionalLight position={[-4, 6, 3]} intensity={1.2} />

          <MathObjects3DScene challenge={challenge} />

          <OrbitControls enableZoom={true} enablePan={false} maxDistance={8} minDistance={3} />
        </Canvas>

        <div className="absolute bottom-2 right-3 text-[10px] text-slate-400">
          3D Physics Balance Scale &amp; Geometry Simulator
        </div>
      </div>

      {/* Calculator Overlay */}
      {showCalculator && (
        <div className="max-w-xs mx-auto p-3 bg-slate-900 rounded-2xl border border-slate-700 shadow-soft-xl space-y-2 animate-fade-in">
          <div className="bg-slate-800 text-sky-400 font-mono text-right text-lg px-3 py-2 rounded-xl border border-slate-700">
            {calcDisplay}
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-xs font-bold text-white">
            {['7', '8', '9', '/'].map((b) => (
              <button key={b} onClick={() => handleCalcBtn(b)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg">{b}</button>
            ))}
            {['4', '5', '6', '*'].map((b) => (
              <button key={b} onClick={() => handleCalcBtn(b)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg">{b}</button>
            ))}
            {['1', '2', '3', '-'].map((b) => (
              <button key={b} onClick={() => handleCalcBtn(b)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg">{b}</button>
            ))}
            {['0', '.', '=', '+'].map((b) => (
              <button
                key={b}
                onClick={() => handleCalcBtn(b)}
                className={`p-2 rounded-lg ${b === '=' ? 'bg-sky-600 hover:bg-sky-500' : 'bg-slate-800 hover:bg-slate-700'}`}
              >
                {b}
              </button>
            ))}
            <button onClick={() => handleCalcBtn('C')} className="col-span-4 p-1.5 bg-rose-700 hover:bg-rose-600 rounded-lg">Clear (C)</button>
          </div>
        </div>
      )}

      {/* User Answer Submission */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Enter Your Computed Solution:
          </label>
          <div className="relative max-w-sm">
            <input
              type="number"
              step="any"
              value={userVal}
              onChange={(e) => setUserVal(e.target.value)}
              placeholder="e.g. 7 or 7.5"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold outline-none focus:border-sky-500 font-mono"
              required
            />
            <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">
              {challenge.unit}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="text-xs font-bold text-slate-500 hover:text-sky-600 flex items-center space-x-1"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5"
          >
            <span>Verify &amp; Submit Answer</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Hint Box */}
      {showHint && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1 animate-fade-in">
          <p className="font-bold flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Mathematical Intuition Hint</span>
          </p>
          <p>
            Break down the given parameters into an algebraic equation. Use the on-screen calculator to verify intermediate operations!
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
                <span>Correct! Your calculation matches the exact physical value!</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <span>Incorrect value. Expected answer was {challenge.expectedAnswer} {challenge.unit}.</span>
              </>
            )}
          </div>

          <div className="text-xs space-y-1 bg-white/70 p-3 rounded-xl border border-slate-200">
            <p className="font-bold text-slate-900">Step-by-Step Mathematical Derivation:</p>
            <p className="text-slate-700 font-mono">{challenge.explanation}</p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleNextChallenge}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-sm"
            >
              <span>Next Fresh Problem</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
