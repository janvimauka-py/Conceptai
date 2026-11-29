import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { RotateCcw, Lightbulb, CheckCircle2, AlertCircle, ArrowRightLeft } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import confetti from 'canvas-confetti';

interface Character {
  id: string;
  name: string;
  time: number;
  color: string;
  side: 'left' | 'right';
}

const INITIAL_CHARACTERS: Character[] = [
  { id: 'c1', name: 'Alfie', time: 1, color: '#36A879', side: 'left' },
  { id: 'c2', name: 'Bea', time: 2, color: '#7479D8', side: 'left' },
  { id: 'c3', name: 'Cal', time: 5, color: '#8CCFD4', side: 'left' },
  { id: 'c4', name: 'Dan', time: 10, color: '#E66C70', side: 'left' },
];

interface HistoryStep {
  characters: Character[];
  flashlightSide: 'left' | 'right';
  totalTime: number;
}

export const BridgeCrossingPuzzle: React.FC = () => {
  const { recordAttempt } = useProgress();
  const [characters, setCharacters] = useState<Character[]>(INITIAL_CHARACTERS);
  const [flashlightSide, setFlashlightSide] = useState<'left' | 'right'>('left');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [totalTime, setTotalTime] = useState<number>(0);
  const [history, setHistory] = useState<HistoryStep[]>([]);
  const [hintIndex, setHintIndex] = useState<number>(0);
  const [solved, setSolved] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('Select 1 or 2 characters on the flashlight side to cross.');

  const hints = [
    'Sending the fastest person back every single time is not optimal because 5 and 10 will cross separately (taking 5 + 10 = 15 min).',
    'Pair the two slowest characters (Cal: 5m and Dan: 10m) so their crossing times overlap in a single 10-minute trip!',
    'Optimal sequence: Alfie & Bea cross (2m), Alfie returns (1m = 3m). Cal & Dan cross (10m = 13m). Bea returns (2m = 15m). Alfie & Bea cross (2m = 17m). Total: 17 minutes.',
  ];

  const handleToggleSelect = (char: Character) => {
    if (char.side !== flashlightSide) {
      setMessage(`The flashlight is on the ${flashlightSide} side. You can only move people with the flashlight!`);
      return;
    }

    if (selectedIds.includes(char.id)) {
      setSelectedIds(selectedIds.filter((id) => id !== char.id));
    } else {
      if (selectedIds.length >= 2) {
        setMessage('The bridge is narrow and fragile! At most two people can cross together.');
        return;
      }
      setSelectedIds([...selectedIds, char.id]);
    }
  };

  const handleCross = () => {
    if (selectedIds.length === 0) {
      setMessage('Select at least one character to carry the flashlight across.');
      return;
    }

    const crossers = characters.filter((c) => selectedIds.includes(c.id));
    const tripTime = Math.max(...crossers.map((c) => c.time));
    const newSide: 'left' | 'right' = flashlightSide === 'left' ? 'right' : 'left';

    // Save history for Undo
    setHistory((prev) => [
      ...prev,
      {
        characters: characters.map((c) => ({ ...c })),
        flashlightSide,
        totalTime,
      },
    ]);

    const updatedCharacters = characters.map((c) => {
      if (selectedIds.includes(c.id)) {
        return { ...c, side: newSide };
      }
      return c;
    });

    const newTotalTime = totalTime + tripTime;
    setCharacters(updatedCharacters);
    setFlashlightSide(newSide);
    setSelectedIds([]);
    setTotalTime(newTotalTime);

    // Check win condition
    const allRight = updatedCharacters.every((c) => c.side === 'right');
    if (allRight) {
      if (newTotalTime <= 17) {
        setSolved(true);
        setMessage(`Masterful logic! All 4 crossed in exactly ${newTotalTime} minutes (target was ≤ 17 min).`);
        confetti({ particleCount: 80, spread: 60 });
        recordAttempt({
          puzzleId: 'bridge_crossing',
          category: 'logical_puzzles',
          difficulty: 'medium',
          isCorrect: true,
          solvingTimeSeconds: 45,
          movesCount: history.length + 1,
          hintsUsed: hintIndex,
        });
      } else {
        setMessage(`All crossed, but took ${newTotalTime} minutes! Target is 17 minutes. Reset and try pairing the two slowest!`);
        recordAttempt({
          puzzleId: 'bridge_crossing',
          category: 'logical_puzzles',
          difficulty: 'medium',
          isCorrect: false,
          solvingTimeSeconds: 50,
          movesCount: history.length + 1,
          hintsUsed: hintIndex,
          mistakeDetails: `Crossed in ${newTotalTime}m instead of optimal 17m.`,
        });
      }
    } else {
      setMessage(`Moved across in ${tripTime} min. Flashlight is now on the ${newSide} side.`);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setCharacters(last.characters);
    setFlashlightSide(last.flashlightSide);
    setTotalTime(last.totalTime);
    setHistory(history.slice(0, -1));
    setSelectedIds([]);
    setSolved(false);
    setMessage('Undid previous move.');
  };

  const handleReset = () => {
    setCharacters(INITIAL_CHARACTERS);
    setFlashlightSide('left');
    setSelectedIds([]);
    setTotalTime(0);
    setHistory([]);
    setSolved(false);
    setMessage('Puzzle reset. Target: Cross all 4 people in 17 minutes or less.');
  };

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60">
      {/* Header & Stats */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-100">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-conceptPrimary/10 text-conceptPrimary">
            3D Interactive Puzzle
          </span>
          <h3 className="text-lg font-bold text-conceptText mt-1">The Night Bridge Crossing</h3>
          <p className="text-xs text-conceptText-muted">
            Move all 4 people across the dark gorge in ≤ 17 minutes using only 1 flashlight.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="text-right">
            <span className="text-[11px] text-conceptText-muted uppercase">Elapsed Time</span>
            <div className={`text-xl font-bold font-mono ${totalTime > 17 ? 'text-conceptDanger' : 'text-conceptText'}`}>
              {totalTime} / 17 min
            </div>
          </div>
          <button
            onClick={handleReset}
            className="p-2 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
            title="Reset Puzzle"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3D Visual Bridge Scene */}
      <div className="w-full h-64 md:h-72 rounded-2xl overflow-hidden bg-gradient-to-b from-[#1E2333] to-[#111420] relative mb-4 shadow-inner">
        <Canvas camera={{ position: [0, 4, 10], fov: 42 }}>
          <ambientLight intensity={0.4} />
          <pointLight position={[flashlightSide === 'left' ? -3 : 3, 2, 0]} intensity={2.5} color="#FBBF24" />
          <directionalLight position={[0, 10, 5]} intensity={0.6} />

          {/* River Chasm Ground */}
          <mesh position={[0, -2, 0]}>
            <boxGeometry args={[14, 0.4, 6]} />
            <meshStandardMaterial color="#0B132B" />
          </mesh>

          {/* Left Bank */}
          <mesh position={[-4.5, -0.6, 0]}>
            <boxGeometry args={[4, 2.4, 5]} />
            <meshStandardMaterial color="#2D3748" />
          </mesh>

          {/* Right Bank */}
          <mesh position={[4.5, -0.6, 0]}>
            <boxGeometry args={[4, 2.4, 5]} />
            <meshStandardMaterial color="#2D3748" />
          </mesh>

          {/* Wooden Suspension Bridge */}
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[5, 0.15, 1.4]} />
            <meshStandardMaterial color="#8B5A2B" roughness={0.8} />
          </mesh>
          {/* Bridge Ropes */}
          <mesh position={[0, 1.1, 0.7]} rotation={[0, 0, 0]}>
            <boxGeometry args={[5, 0.05, 0.05]} />
            <meshStandardMaterial color="#D97706" />
          </mesh>
          <mesh position={[0, 1.1, -0.7]} rotation={[0, 0, 0]}>
            <boxGeometry args={[5, 0.05, 0.05]} />
            <meshStandardMaterial color="#D97706" />
          </mesh>

          {/* Flashlight Lantern Model */}
          <mesh position={[flashlightSide === 'left' ? -2.2 : 2.2, 1.0, 0]}>
            <cylinderGeometry args={[0.2, 0.25, 0.4, 16]} />
            <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={1} />
          </mesh>

          {/* 3D Character Avatars */}
          {characters.map((char, index) => {
            const isLeft = char.side === 'left';
            const xBase = isLeft ? -4.5 : 4.5;
            const zOffset = (index - 1.5) * 0.9;
            const isSelected = selectedIds.includes(char.id);

            return (
              <group key={char.id} position={[xBase, 0.8, zOffset]}>
                {/* Character Body Capsule */}
                <mesh position={[0, 0, 0]}>
                  <capsuleGeometry args={[0.25, 0.5, 16, 16]} />
                  <meshStandardMaterial
                    color={char.color}
                    emissive={isSelected ? '#FBBF24' : '#000000'}
                    emissiveIntensity={isSelected ? 0.6 : 0}
                  />
                </mesh>
                <Text
                  position={[0, 0.7, 0]}
                  fontSize={0.28}
                  color="#FFFFFF"
                  anchorX="center"
                  anchorY="middle"
                >
                  {`${char.name} (${char.time}m)`}
                </Text>
              </group>
            );
          })}

          <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 2} />
        </Canvas>

        {/* River Label */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-blue-300 font-mono tracking-widest uppercase">
          Dangerous Chasm River
        </div>
      </div>

      {/* Status & Notification Bar */}
      <div
        className={`p-3 rounded-xl mb-4 flex items-center space-x-2 text-xs font-medium ${
          solved
            ? 'bg-conceptSuccess-light text-conceptSuccess'
            : totalTime > 17
            ? 'bg-conceptDanger-light text-conceptDanger'
            : 'bg-conceptBg text-conceptText'
        }`}
      >
        {solved ? (
          <CheckCircle2 className="w-4 h-4 text-conceptSuccess flex-shrink-0" />
        ) : (
          <AlertCircle className="w-4 h-4 text-conceptPrimary flex-shrink-0" />
        )}
        <span>{message}</span>
      </div>

      {/* Interactive Character Selectors */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {characters.map((char) => {
          const isSelected = selectedIds.includes(char.id);
          const isWithFlashlight = char.side === flashlightSide;

          return (
            <button
              key={char.id}
              onClick={() => handleToggleSelect(char)}
              disabled={!isWithFlashlight}
              className={`p-3 rounded-card text-left transition-all border ${
                isSelected
                  ? 'border-conceptPrimary bg-conceptPrimary/10 shadow-sm ring-2 ring-conceptPrimary/30'
                  : isWithFlashlight
                  ? 'border-gray-200 bg-white hover:border-conceptPrimary/40'
                  : 'border-gray-100 bg-gray-50 opacity-40 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm text-conceptText">{char.name}</span>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-conceptBg text-conceptPrimary">
                  {char.time} min
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-conceptText-muted">
                <span>Side: {char.side.toUpperCase()}</span>
                {isSelected && <span className="text-conceptPrimary font-bold">Ready</span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCross}
            disabled={selectedIds.length === 0 || solved}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold transition-all shadow-md disabled:opacity-40"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Cross Bridge ({selectedIds.length} Selected)</span>
          </button>

          <button
            onClick={handleUndo}
            disabled={history.length === 0}
            className="px-4 py-2.5 rounded-full bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all disabled:opacity-40"
          >
            Undo
          </button>
        </div>

        <button
          onClick={() => setHintIndex((prev) => (prev + 1) % hints.length)}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-full bg-conceptAccent/20 hover:bg-conceptAccent/30 text-conceptText text-xs font-semibold transition-all"
        >
          <Lightbulb className="w-4 h-4 text-conceptPrimary" />
          <span>Hint ({hintIndex + 1}/{hints.length})</span>
        </button>
      </div>

      {/* Hint Accordion */}
      <div className="mt-3 p-3 bg-conceptAccent/10 rounded-xl text-xs text-conceptText leading-relaxed border border-conceptAccent/20">
        <span className="font-bold text-conceptPrimary uppercase text-[10px] block mb-1">
          Deduction Hint #{hintIndex + 1}
        </span>
        {hints[hintIndex]}
      </div>
    </div>
  );
};
