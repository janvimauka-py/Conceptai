import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Lightbulb, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { generateWaterJugVariation, WaterJugConfig } from '../../services/puzzleSolverEngine';
import confetti from 'canvas-confetti';

export const WaterJugPuzzle: React.FC = () => {
  const { recordAttempt } = useProgress();
  const [config, setConfig] = useState<WaterJugConfig>(() => generateWaterJugVariation('medium'));
  const [jugA, setJugA] = useState<number>(0);
  const [jugB, setJugB] = useState<number>(0);
  const [history, setHistory] = useState<Array<{ a: number; b: number }>>([]);
  const [moves, setMoves] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [solved, setSolved] = useState<boolean>(false);
  const [message, setMessage] = useState<string>(
    `Goal: Measure exactly ${config.targetAmount} liters using ${config.capacityA}L and ${config.capacityB}L containers.`
  );

  const recordMove = (newA: number, newB: number, actionName: string) => {
    setHistory((prev) => [...prev, { a: jugA, b: jugB }]);
    setJugA(newA);
    setJugB(newB);
    setMoves((prev) => prev + 1);

    const isMatch =
      config.targetJug === 'A'
        ? newA === config.targetAmount
        : config.targetJug === 'B'
        ? newB === config.targetAmount
        : newA === config.targetAmount || newB === config.targetAmount;

    if (isMatch) {
      setSolved(true);
      setMessage(`Brilliant! You measured exactly ${config.targetAmount}L in ${moves + 1} transfers!`);
      confetti({ particleCount: 75, spread: 70 });
      recordAttempt({
        puzzleId: config.id,
        category: 'logical_puzzles',
        difficulty: config.difficulty,
        isCorrect: true,
        solvingTimeSeconds: 40,
        movesCount: moves + 1,
        hintsUsed: showHint ? 1 : 0,
      });
    } else {
      setMessage(`Action: ${actionName} (Jug A: ${newA}L, Jug B: ${newB}L)`);
    }
  };

  const handleFillA = () => recordMove(config.capacityA, jugB, `Fill ${config.capacityA}L Jug`);
  const handleFillB = () => recordMove(jugA, config.capacityB, `Fill ${config.capacityB}L Jug`);
  const handleEmptyA = () => recordMove(0, jugB, 'Empty Jug A');
  const handleEmptyB = () => recordMove(jugA, 0, 'Empty Jug B');

  const handlePourAtoB = () => {
    const spaceInB = config.capacityB - jugB;
    const transfer = Math.min(jugA, spaceInB);
    recordMove(jugA - transfer, jugB + transfer, 'Pour A into B');
  };

  const handlePourBtoA = () => {
    const spaceInA = config.capacityA - jugA;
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
    setMessage(`Containers emptied. Measure exactly ${config.targetAmount} liters.`);
  };

  const handleNewVariation = () => {
    const nextDiff = config.difficulty === 'easy' ? 'medium' : config.difficulty === 'medium' ? 'hard' : 'easy';
    const next = generateWaterJugVariation(nextDiff, [config.id]);
    setConfig(next);
    setJugA(0);
    setJugB(0);
    setHistory([]);
    setMoves(0);
    setSolved(false);
    setShowHint(false);
    setMessage(`New verified setup: Measure ${next.targetAmount}L using ${next.capacityA}L & ${next.capacityB}L jugs.`);
  };

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-conceptSecondary/20 text-conceptText">
              3D Physics Simulation
            </span>
            <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-conceptBg text-conceptPrimary">
              {config.difficulty}
            </span>
          </div>
          <h3 className="text-lg font-bold text-conceptText mt-1">
            Water Jug Riddle ({config.capacityA}L & {config.capacityB}L)
          </h3>
          <p className="text-xs text-conceptText-muted">
            Measure exactly <span className="font-bold text-conceptPrimary">{config.targetAmount} liters</span> using only these containers.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleNewVariation}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-conceptPrimary/10 hover:bg-conceptPrimary/20 text-conceptPrimary text-xs font-bold transition-all"
            title="Generate Next Solvable Water Jug Setup"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Setup</span>
          </button>

          <div className="text-right">
            <span className="text-[11px] text-conceptText-muted uppercase">Moves</span>
            <div className="text-lg font-bold font-mono text-conceptPrimary">{moves}</div>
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

          {/* JUG A */}
          <group position={[-1.8, -0.6, 0]}>
            <mesh>
              <cylinderGeometry args={[1.0, 1.0, 2.2, 32, 1, true]} />
              <meshStandardMaterial color="#FFFFFF" transparent opacity={0.35} side={THREE.DoubleSide} />
            </mesh>
            {jugA > 0 && (
              <mesh position={[0, -1.1 + (jugA / config.capacityA) * 1.1, 0]}>
                <cylinderGeometry args={[0.96, 0.96, (jugA / config.capacityA) * 2.2, 32]} />
                <meshStandardMaterial color="#7479D8" transparent opacity={0.75} roughness={0.1} />
              </mesh>
            )}
            <Text position={[0, 1.5, 0]} fontSize={0.28} color="#25263A" anchorX="center">
              {`Jug A (${config.capacityA}L): ${jugA}L`}
            </Text>
          </group>

          {/* JUG B */}
          <group position={[1.8, -0.9, 0]}>
            <mesh>
              <cylinderGeometry args={[0.8, 0.8, 1.6, 32, 1, true]} />
              <meshStandardMaterial color="#FFFFFF" transparent opacity={0.35} side={THREE.DoubleSide} />
            </mesh>
            {jugB > 0 && (
              <mesh position={[0, -0.8 + (jugB / config.capacityB) * 0.8, 0]}>
                <cylinderGeometry args={[0.76, 0.76, (jugB / config.capacityB) * 1.6, 32]} />
                <meshStandardMaterial color="#8CCFD4" transparent opacity={0.75} roughness={0.1} />
              </mesh>
            )}
            <Text position={[0, 1.3, 0]} fontSize={0.28} color="#25263A" anchorX="center">
              {`Jug B (${config.capacityB}L): ${jugB}L`}
            </Text>
          </group>

          <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 2} />
        </Canvas>

        {/* Target Badge */}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-conceptPrimary shadow-sm">
          Target: {config.targetAmount}L (Min Optimal: {config.minMoves} transfers)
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
          disabled={jugA === config.capacityA || solved}
          className="p-3 rounded-card bg-conceptPrimary/10 hover:bg-conceptPrimary/20 text-conceptPrimary text-xs font-bold transition-all disabled:opacity-40"
        >
          Fill {config.capacityA}L Jug (A)
        </button>
        <button
          onClick={handleEmptyA}
          disabled={jugA === 0 || solved}
          className="p-3 rounded-card bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all disabled:opacity-40"
        >
          Empty Jug A
        </button>
        <button
          onClick={handlePourAtoB}
          disabled={jugA === 0 || jugB === config.capacityB || solved}
          className="p-3 rounded-card bg-conceptPrimary text-white hover:bg-conceptPrimary-hover text-xs font-bold shadow-sm transition-all disabled:opacity-40"
        >
          Pour A → B
        </button>

        {/* Jug B Operations */}
        <button
          onClick={handleFillB}
          disabled={jugB === config.capacityB || solved}
          className="p-3 rounded-card bg-conceptSecondary/20 hover:bg-conceptSecondary/30 text-conceptText text-xs font-bold transition-all disabled:opacity-40"
        >
          Fill {config.capacityB}L Jug (B)
        </button>
        <button
          onClick={handleEmptyB}
          disabled={jugB === 0 || solved}
          className="p-3 rounded-card bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all disabled:opacity-40"
        >
          Empty Jug B
        </button>
        <button
          onClick={handlePourBtoA}
          disabled={jugB === 0 || jugA === config.capacityA || solved}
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
          Undo Transfer
        </button>

        <button
          onClick={() => setShowHint(!showHint)}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-full bg-conceptAccent/20 hover:bg-conceptAccent/30 text-conceptText text-xs font-semibold transition-all"
        >
          <Lightbulb className="w-4 h-4 text-conceptPrimary" />
          <span>{showHint ? 'Hide Hint' : 'Show Solution Steps'}</span>
        </button>
      </div>

      {showHint && (
        <div className="mt-3 p-3 bg-conceptAccent/10 rounded-xl text-xs text-conceptText leading-relaxed border border-conceptAccent/20 space-y-1.5">
          <span className="font-bold text-conceptPrimary uppercase text-[10px] block">
            BFS Verified Shortest Path:
          </span>
          <p>{config.explanation}</p>
          <ol className="list-decimal list-inside space-y-0.5 text-[11px] font-mono text-conceptText">
            {config.optimalSequence.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
