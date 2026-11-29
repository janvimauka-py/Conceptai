import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { RotateCcw, Lightbulb, CheckCircle2, AlertTriangle, ArrowRightLeft, Sparkles } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { generateRiverCrossingVariation, RiverConfig, RiverItem } from '../../services/puzzleSolverEngine';
import confetti from 'canvas-confetti';

export const RiverCrossingPuzzle: React.FC = () => {
  const { recordAttempt } = useProgress();
  const [config, setConfig] = useState<RiverConfig>(() => generateRiverCrossingVariation('medium'));
  const [leftBank, setLeftBank] = useState<string[]>(() => config.items.map((i) => i.id));
  const [rightBank, setRightBank] = useState<string[]>([]);
  const [boatPassengers, setBoatPassengers] = useState<string[]>([]);
  const [boatSide, setBoatSide] = useState<'left' | 'right'>('left');
  const [moves, setMoves] = useState<number>(0);
  const [history, setHistory] = useState<any[]>([]);
  const [solved, setSolved] = useState<boolean>(false);
  const [violation, setViolation] = useState<string | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);

  const getItem = (id: string): RiverItem => config.items.find((i) => i.id === id)!;

  // Check safety invariants on banks where human/farmer is NOT present
  const checkSafety = (left: string[], right: string[], boatPosition: 'left' | 'right', boat: string[]): string | null => {
    // Current total items on left including boat if boat is left
    const currentLeft = boatPosition === 'left' ? [...left, ...boat] : left;
    const currentRight = boatPosition === 'right' ? [...right, ...boat] : right;

    const hasHumanLeft = currentLeft.some((id) => getItem(id).isHuman);
    const hasHumanRight = currentRight.some((id) => getItem(id).isHuman);

    for (const [a, b] of config.incompatiblePairs) {
      if (!hasHumanLeft && left.includes(a) && left.includes(b)) {
        return `Danger! Left alone on the west bank, the ${getItem(a).name} harmed the ${getItem(b).name}!`;
      }
      if (!hasHumanRight && right.includes(a) && right.includes(b)) {
        return `Danger! Left alone on the east bank, the ${getItem(a).name} harmed the ${getItem(b).name}!`;
      }
    }
    return null;
  };

  const handleBoardBoat = (itemId: string) => {
    if (solved) return;
    if (boatPassengers.length >= config.boatCapacity) return;

    if (boatSide === 'left') {
      if (!leftBank.includes(itemId)) return;
      setLeftBank((prev) => prev.filter((id) => id !== itemId));
    } else {
      if (!rightBank.includes(itemId)) return;
      setRightBank((prev) => prev.filter((id) => id !== itemId));
    }
    setBoatPassengers((prev) => [...prev, itemId]);
    setViolation(null);
  };

  const handleDisembark = (itemId: string) => {
    if (solved) return;
    setBoatPassengers((prev) => prev.filter((id) => id !== itemId));
    if (boatSide === 'left') {
      setLeftBank((prev) => [...prev, itemId]);
    } else {
      setRightBank((prev) => [...prev, itemId]);
    }
    setViolation(null);
  };

  const handleRowBoat = () => {
    if (solved) return;
    const hasHuman = boatPassengers.some((id) => getItem(id).isHuman);
    if (!hasHuman) {
      setViolation('The boat cannot row itself! The farmer/explorer must steer the oars.');
      return;
    }

    const nextSide = boatSide === 'left' ? 'right' : 'left';

    // Save history
    setHistory((prev) => [
      ...prev,
      {
        leftBank: [...leftBank],
        rightBank: [...rightBank],
        boatPassengers: [...boatPassengers],
        boatSide,
      },
    ]);

    const failReason = checkSafety(leftBank, rightBank, nextSide, boatPassengers);
    setBoatSide(nextSide);
    setMoves((prev) => prev + 1);

    if (failReason) {
      setViolation(failReason);
    } else {
      setViolation(null);
      // Check win condition: everyone on right bank or boat on right with all
      const totalRight = nextSide === 'right' ? [...rightBank, ...boatPassengers] : rightBank;
      if (totalRight.length === config.items.length) {
        setSolved(true);
        confetti({ particleCount: 80, spread: 60 });
        recordAttempt({
          puzzleId: config.id,
          category: 'logical_puzzles',
          difficulty: config.difficulty,
          isCorrect: true,
          solvingTimeSeconds: 40,
          movesCount: moves + 1,
          hintsUsed: showHint ? 1 : 0,
        });
      }
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setLeftBank(last.leftBank);
    setRightBank(last.rightBank);
    setBoatPassengers(last.boatPassengers);
    setBoatSide(last.boatSide);
    setHistory((prev) => prev.slice(0, -1));
    setViolation(null);
    setSolved(false);
  };

  const handleReset = () => {
    setLeftBank(config.items.map((i) => i.id));
    setRightBank([]);
    setBoatPassengers([]);
    setBoatSide('left');
    setMoves(0);
    setHistory([]);
    setSolved(false);
    setViolation(null);
  };

  const handleNewVariation = () => {
    const next = generateRiverCrossingVariation(config.difficulty === 'medium' ? 'hard' : 'medium', [config.id]);
    setConfig(next);
    setLeftBank(next.items.map((i) => i.id));
    setRightBank([]);
    setBoatPassengers([]);
    setBoatSide('left');
    setMoves(0);
    setHistory([]);
    setSolved(false);
    setViolation(null);
  };

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-conceptSecondary/20 text-conceptText">
              3D River Physics
            </span>
            <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-conceptBg text-conceptPrimary">
              {config.difficulty}
            </span>
          </div>
          <h3 className="text-lg font-bold text-conceptText mt-1">{config.title}</h3>
          <p className="text-xs text-conceptText-muted max-w-xl">{config.story}</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleNewVariation}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-conceptPrimary/10 hover:bg-conceptPrimary/20 text-conceptPrimary text-xs font-bold transition-all"
            title="Generate New Solvable Variation"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Variation</span>
          </button>
          <button
            onClick={handleReset}
            className="p-2 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3D River & Raft Stage */}
      <div className="w-full h-64 md:h-72 rounded-2xl overflow-hidden bg-gradient-to-b from-[#1E293B] to-[#0F172A] relative mb-4 shadow-inner">
        <Canvas camera={{ position: [0, 4, 8], fov: 45 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 10, 5]} intensity={1.4} />
          <pointLight position={[boatSide === 'left' ? -1.5 : 1.5, 1.5, 0]} intensity={1.5} color="#8CCFD4" />

          {/* Water Surface Plane */}
          <mesh position={[0, -0.6, 0]}>
            <boxGeometry args={[14, 0.3, 8]} />
            <meshStandardMaterial color="#0284C7" roughness={0.1} metalness={0.2} transparent opacity={0.8} />
          </mesh>

          {/* West Bank (Left) */}
          <mesh position={[-4.5, -0.1, 0]}>
            <boxGeometry args={[3.5, 1.4, 6]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>

          {/* East Bank (Right) */}
          <mesh position={[4.5, -0.1, 0]}>
            <boxGeometry args={[3.5, 1.4, 6]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>

          {/* The Boat / Wooden Raft */}
          <group position={[boatSide === 'left' ? -1.8 : 1.8, 0, 0]}>
            <mesh position={[0, -0.3, 0]}>
              <boxGeometry args={[2.2, 0.3, 1.4]} />
              <meshStandardMaterial color="#78350F" roughness={0.7} />
            </mesh>
            <Text position={[0, 0.4, 0]} fontSize={0.28} color="#FFFFFF" anchorX="center">
              {`Boat (${boatPassengers.length}/${config.boatCapacity})`}
            </Text>
          </group>

          {/* West Bank Items Display */}
          {leftBank.map((id, index) => {
            const item = getItem(id);
            const zPos = (index - leftBank.length / 2) * 1.0;
            return (
              <group key={id} position={[-4.5, 0.8, zPos]}>
                <mesh>
                  <sphereGeometry args={[0.3, 16, 16]} />
                  <meshStandardMaterial color={item.color} />
                </mesh>
                <Text position={[0, 0.5, 0]} fontSize={0.26} color="#FFFFFF" anchorX="center">
                  {item.symbol} {item.name}
                </Text>
              </group>
            );
          })}

          {/* East Bank Items Display */}
          {rightBank.map((id, index) => {
            const item = getItem(id);
            const zPos = (index - rightBank.length / 2) * 1.0;
            return (
              <group key={id} position={[4.5, 0.8, zPos]}>
                <mesh>
                  <sphereGeometry args={[0.3, 16, 16]} />
                  <meshStandardMaterial color={item.color} />
                </mesh>
                <Text position={[0, 0.5, 0]} fontSize={0.26} color="#FFFFFF" anchorX="center">
                  {item.symbol} {item.name}
                </Text>
              </group>
            );
          })}

          <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 2} />
        </Canvas>

        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-conceptText shadow-sm">
          Boat Position: {boatSide.toUpperCase()} BANK
        </div>
      </div>

      {/* Violation Alert or Solved Banner */}
      {violation && (
        <div className="p-3 rounded-xl mb-4 bg-conceptDanger-light text-conceptDanger text-xs font-semibold flex items-center space-x-2 border border-conceptDanger/20 animate-fade-in">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{violation}</span>
        </div>
      )}

      {solved && (
        <div className="p-3 rounded-xl mb-4 bg-conceptSuccess-light text-conceptSuccess text-xs font-bold flex items-center space-x-2 border border-conceptSuccess/20 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>Brilliant River Navigation! All passengers transported safely without incident.</span>
        </div>
      )}

      {/* Interactive Boarding & Disembarking Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        {/* West Bank Passengers */}
        <div className="p-3.5 bg-conceptBg rounded-2xl border border-gray-100">
          <h4 className="text-xs font-bold uppercase text-conceptText-muted mb-2">West Bank (Left)</h4>
          <div className="space-y-1.5">
            {leftBank.map((id) => {
              const item = getItem(id);
              return (
                <button
                  key={id}
                  onClick={() => handleBoardBoat(id)}
                  disabled={boatSide !== 'left' || boatPassengers.length >= config.boatCapacity || solved}
                  className="w-full p-2 bg-white hover:bg-conceptPrimary/10 hover:border-conceptPrimary text-left text-xs font-semibold rounded-xl border border-gray-200 transition-all flex items-center justify-between disabled:opacity-40"
                >
                  <span>{item.symbol} {item.name}</span>
                  <span className="text-[10px] text-conceptPrimary font-bold">Board Boat →</span>
                </button>
              );
            })}
            {leftBank.length === 0 && <span className="text-[11px] text-gray-400 italic">Empty</span>}
          </div>
        </div>

        {/* On The Boat */}
        <div className="p-3.5 bg-conceptPrimary/5 rounded-2xl border border-conceptPrimary/20 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase text-conceptPrimary mb-2">
              On Boat ({boatPassengers.length}/{config.boatCapacity})
            </h4>
            <div className="space-y-1.5">
              {boatPassengers.map((id) => {
                const item = getItem(id);
                return (
                  <button
                    key={id}
                    onClick={() => handleDisembark(id)}
                    disabled={solved}
                    className="w-full p-2 bg-white hover:bg-conceptDanger/10 hover:border-conceptDanger text-left text-xs font-semibold rounded-xl border border-conceptPrimary/30 transition-all flex items-center justify-between"
                  >
                    <span>{item.symbol} {item.name}</span>
                    <span className="text-[10px] text-conceptDanger font-bold">Step Off ✕</span>
                  </button>
                );
              })}
              {boatPassengers.length === 0 && <span className="text-[11px] text-gray-400 italic">Boat empty</span>}
            </div>
          </div>

          <button
            onClick={handleRowBoat}
            disabled={boatPassengers.length === 0 || solved}
            className="w-full mt-3 py-2.5 rounded-xl bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center space-x-1.5"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Row to {boatSide === 'left' ? 'East' : 'West'} Bank</span>
          </button>
        </div>

        {/* East Bank Passengers */}
        <div className="p-3.5 bg-conceptBg rounded-2xl border border-gray-100">
          <h4 className="text-xs font-bold uppercase text-conceptText-muted mb-2">East Bank (Right)</h4>
          <div className="space-y-1.5">
            {rightBank.map((id) => {
              const item = getItem(id);
              return (
                <button
                  key={id}
                  onClick={() => handleBoardBoat(id)}
                  disabled={boatSide !== 'right' || boatPassengers.length >= config.boatCapacity || solved}
                  className="w-full p-2 bg-white hover:bg-conceptPrimary/10 hover:border-conceptPrimary text-left text-xs font-semibold rounded-xl border border-gray-200 transition-all flex items-center justify-between disabled:opacity-40"
                >
                  <span>{item.symbol} {item.name}</span>
                  <span className="text-[10px] text-conceptPrimary font-bold">← Board Boat</span>
                </button>
              );
            })}
            {rightBank.length === 0 && <span className="text-[11px] text-gray-400 italic">Empty</span>}
          </div>
        </div>
      </div>

      {/* Footer Utility Actions */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={handleUndo}
          disabled={history.length === 0}
          className="px-4 py-2 rounded-full bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all disabled:opacity-40"
        >
          Undo Row
        </button>

        <button
          onClick={() => setShowHint(!showHint)}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-full bg-conceptAccent/20 hover:bg-conceptAccent/30 text-conceptText text-xs font-semibold transition-all"
        >
          <Lightbulb className="w-4 h-4 text-conceptPrimary" />
          <span>{showHint ? 'Hide Hint' : 'Show River Hint'}</span>
        </button>
      </div>

      {showHint && (
        <div className="mt-3 p-3 bg-conceptAccent/10 rounded-xl text-xs text-conceptText border border-conceptAccent/20 leading-relaxed">
          {config.solutionHint}
        </div>
      )}
    </div>
  );
};
