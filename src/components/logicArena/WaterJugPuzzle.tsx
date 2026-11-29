import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Lightbulb, CheckCircle2, ArrowRight } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import confetti from 'canvas-confetti';

export const WaterJugPuzzle: React.FC = () => {
  const { recordAttempt } = useProgress();
  const [jugA, setJugA] = useState<number>(0); // Capacity 5L
  const [jugB, setJugB] = useState<number>(0); // Capacity 3L
  const [history, setHistory] = useState<Array<{ a: number; b: number }>>([]);
  const [moves, setMoves] = useState<number>(0);
  const [hintIndex, setHintIndex] = useState<number>(0);
  const [solved, setSolved] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('Goal: Measure exactly 4 liters into the 5-liter container.');

  const hints = [
    'Notice that 5 minus 3 leaves 2 liters. If you transfer that 2 liters into the 3-liter jug, it only needs 1 more liter to be full.',
    'Step-by-step: 1) Fill Jug A (5L). 2) Pour A into B until B is full (leaves 2L in A). 3) Empty B. 4) Pour the 2L from A into B. 5) Fill A (5L). 6) Pour A into B until B is full (takes 1L, leaving exactly 4L in A!).',
  ];

  const recordMove = (newA: number, newB: number, actionName: string) => {
    setHistory((prev) => [...prev, { a: jugA, b: jugB }]);
    setJugA(newA);
    setJugB(newB);
    setMoves((prev) => prev + 1);

    if (newA === 4) {
      setSolved(true);
      setMessage(`Brilliant! You measured exactly 4 liters in ${moves + 1} moves!`);
      confetti({ particleCount: 75, spread: 70 });
      recordAttempt({
        puzzleId: 'water_jug',
        category: 'logical_puzzles',
        difficulty: 'medium',
        isCorrect: true,
        solvingTimeSeconds: 40,
        movesCount: moves + 1,
        hintsUsed: hintIndex,
      });
    } else {
      setMessage(`Action: ${actionName} (Jug A: ${newA}L, Jug B: ${newB}L)`);
    }
  };

  const handleFillA = () => recordMove(5, jugB, 'Fill 5L Jug');
  const handleFillB = () => recordMove(jugA, 3, 'Fill 3L Jug');
  const handleEmptyA = () => recordMove(0, jugB, 'Empty 5L Jug');
  const handleEmptyB = () => recordMove(jugA, 0, 'Empty 3L Jug');

  const handlePourAtoB = () => {
    const spaceInB = 3 - jugB;
    const transfer = Math.min(jugA, spaceInB);
    recordMove(jugA - transfer, jugB + transfer, 'Pour A into B');
  };

  const handlePourBtoA = () => {
    const spaceInA = 5 - jugA;
    const transfer = Math.min(jugB, spaceInA);
    recordMove(jugA + transfer, jugB - transfer, 'Pour B into A');
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setJugA(last.a);
    setJugB(last.b);
    setHistory(history.slice(0, -1));
    setMoves((prev) => Math.max(0, prev - 1));
    setSolved(false);
    setMessage('Undid last action.');
  };

  const handleReset = () => {
    setJugA(0);
    setJugB(0);
    setHistory([]);
    setMoves(0);
    setSolved(false);
    setMessage('Containers emptied. Measure exactly 4 liters in the 5L jug.');
  };

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-100">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-conceptSecondary/20 text-conceptText">
            3D Physics Simulation
          </span>
          <h3 className="text-lg font-bold text-conceptText mt-1">Water Jug Riddle (Die Hard Puzzle)</h3>
          <p className="text-xs text-conceptText-muted">
            Measure exactly 4 liters into the 5-liter container using only 5L and 3L jugs.
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <span className="text-[11px] text-conceptText-muted uppercase">Moves Count</span>
            <div className="text-xl font-bold font-mono text-conceptPrimary">{moves}</div>
          </div>
          <button
            onClick={handleReset}
            className="p-2 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
            title="Reset Jugs"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3D Visual Water Tanks Scene */}
      <div className="w-full h-64 md:h-72 rounded-2xl overflow-hidden bg-gradient-to-b from-[#EBF4F6] to-[#D5E8EB] relative mb-4 shadow-inner">
        <Canvas camera={{ position: [0, 2, 7], fov: 45 }}>
          <ambientLight intensity={1.2} />
          <directionalLight position={[5, 10, 5]} intensity={1.5} />
          <pointLight position={[0, -1, 3]} intensity={0.5} color="#8CCFD4" />

          {/* Table Surface */}
          <mesh position={[0, -1.8, 0]}>
            <boxGeometry args={[10, 0.4, 6]} />
            <meshStandardMaterial color="#CAD5E2" roughness={0.5} />
          </mesh>

          {/* JUG A: 5 Liters */}
          <group position={[-1.8, -0.6, 0]}>
            {/* Outer Transparent Glass Cylinder */}
            <mesh>
              <cylinderGeometry args={[1.0, 1.0, 2.2, 32, 1, true]} />
              <meshStandardMaterial color="#FFFFFF" transparent opacity={0.35} side={THREE.DoubleSide} />
            </mesh>
            {/* Water Volume */}
            {jugA > 0 && (
              <mesh position={[0, -1.1 + (jugA / 5) * 1.1, 0]}>
                <cylinderGeometry args={[0.96, 0.96, (jugA / 5) * 2.2, 32]} />
                <meshStandardMaterial color="#7479D8" transparent opacity={0.75} roughness={0.1} />
              </mesh>
            )}
            <Text position={[0, 1.5, 0]} fontSize={0.28} color="#25263A" anchorX="center">
              {`Jug A (5L Max): ${jugA}L`}
            </Text>
          </group>

          {/* JUG B: 3 Liters */}
          <group position={[1.8, -0.9, 0]}>
            <mesh>
              <cylinderGeometry args={[0.8, 0.8, 1.6, 32, 1, true]} />
              <meshStandardMaterial color="#FFFFFF" transparent opacity={0.35} side={THREE.DoubleSide} />
            </mesh>
            {jugB > 0 && (
              <mesh position={[0, -0.8 + (jugB / 3) * 0.8, 0]}>
                <cylinderGeometry args={[0.76, 0.76, (jugB / 3) * 1.6, 32]} />
                <meshStandardMaterial color="#8CCFD4" transparent opacity={0.75} roughness={0.1} />
              </mesh>
            )}
            <Text position={[0, 1.3, 0]} fontSize={0.28} color="#25263A" anchorX="center">
              {`Jug B (3L Max): ${jugB}L`}
            </Text>
          </group>

          <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 2} />
        </Canvas>

        {/* Target Badge */}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-conceptPrimary shadow-sm">
          Target: 4L in Jug A
        </div>
      </div>

      {/* Status Alert */}
      <div
        className={`p-3 rounded-xl mb-4 flex items-center space-x-2 text-xs font-medium ${
          solved ? 'bg-conceptSuccess-light text-conceptSuccess' : 'bg-conceptBg text-conceptText'
        }`}
      >
        {solved ? <CheckCircle2 className="w-4 h-4 text-conceptSuccess" /> : <ArrowRight className="w-4 h-4 text-conceptPrimary" />}
        <span>{message}</span>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
        {/* Jug A Operations */}
        <button
          onClick={handleFillA}
          disabled={jugA === 5 || solved}
          className="p-3 rounded-card bg-conceptPrimary/10 hover:bg-conceptPrimary/20 text-conceptPrimary text-xs font-bold transition-all disabled:opacity-40"
        >
          Fill 5L Jug (A)
        </button>
        <button
          onClick={handleEmptyA}
          disabled={jugA === 0 || solved}
          className="p-3 rounded-card bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all disabled:opacity-40"
        >
          Empty 5L Jug (A)
        </button>
        <button
          onClick={handlePourAtoB}
          disabled={jugA === 0 || jugB === 3 || solved}
          className="p-3 rounded-card bg-conceptPrimary text-white hover:bg-conceptPrimary-hover text-xs font-bold shadow-sm transition-all disabled:opacity-40"
        >
          Pour A → B
        </button>

        {/* Jug B Operations */}
        <button
          onClick={handleFillB}
          disabled={jugB === 3 || solved}
          className="p-3 rounded-card bg-conceptSecondary/20 hover:bg-conceptSecondary/30 text-conceptText text-xs font-bold transition-all disabled:opacity-40"
        >
          Fill 3L Jug (B)
        </button>
        <button
          onClick={handleEmptyB}
          disabled={jugB === 0 || solved}
          className="p-3 rounded-card bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all disabled:opacity-40"
        >
          Empty 3L Jug (B)
        </button>
        <button
          onClick={handlePourBtoA}
          disabled={jugB === 0 || jugA === 5 || solved}
          className="p-3 rounded-card bg-conceptSecondary text-conceptText hover:bg-conceptSecondary-hover text-xs font-bold shadow-sm transition-all disabled:opacity-40"
        >
          Pour B → A
        </button>
      </div>

      {/* Footer Utility Actions */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={handleUndo}
          disabled={history.length === 0}
          className="px-4 py-2 rounded-full bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all disabled:opacity-40"
        >
          Undo Step
        </button>

        <button
          onClick={() => setHintIndex((prev) => (prev + 1) % hints.length)}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-full bg-conceptAccent/20 hover:bg-conceptAccent/30 text-conceptText text-xs font-semibold transition-all"
        >
          <Lightbulb className="w-4 h-4 text-conceptPrimary" />
          <span>Hint ({hintIndex + 1}/{hints.length})</span>
        </button>
      </div>

      <div className="mt-3 p-3 bg-conceptAccent/10 rounded-xl text-xs text-conceptText leading-relaxed border border-conceptAccent/20">
        <span className="font-bold text-conceptPrimary uppercase text-[10px] block mb-1">
          Deduction Hint #{hintIndex + 1}
        </span>
        {hints[hintIndex]}
      </div>
    </div>
  );
};
