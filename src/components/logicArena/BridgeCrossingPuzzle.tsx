import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { RotateCcw, Lightbulb, CheckCircle2, AlertCircle, ArrowRightLeft, Sparkles } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { generateBridgeVariation, BridgeConfig, BridgeCharacter } from '../../services/puzzleSolverEngine';
import confetti from 'canvas-confetti';

interface HistoryStep {
  characters: BridgeCharacter[];
  flashlightSide: 'left' | 'right';
  totalTime: number;
}

export const BridgeCrossingPuzzle: React.FC = () => {
  const { recordAttempt } = useProgress();
  const [config, setConfig] = useState<BridgeConfig>(() => generateBridgeVariation('medium'));
  const [characters, setCharacters] = useState<BridgeCharacter[]>(() => config.characters.map((c) => ({ ...c })));
  const [flashlightSide, setFlashlightSide] = useState<'left' | 'right'>('left');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [totalTime, setTotalTime] = useState<number>(0);
  const [history, setHistory] = useState<HistoryStep[]>([]);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [solved, setSolved] = useState<boolean>(false);
  const [message, setMessage] = useState<string>(
    `Select 1 or 2 characters on the flashlight side to cross. Target: ≤ ${config.optimalTime} min.`
  );

  const handleToggleSelect = (char: BridgeCharacter) => {
    if (char.side !== flashlightSide) {
      setMessage(`The flashlight is on the ${flashlightSide} side. You can only move people with the flashlight!`);
      return;
    }

    if (selectedIds.includes(char.id)) {
      setSelectedIds(selectedIds.filter((id) => id !== char.id));
    } else {
      if (selectedIds.length >= config.maxCrossers) {
        setMessage(`The bridge is narrow! At most ${config.maxCrossers} people can cross together.`);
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
      if (newTotalTime <= config.optimalTime) {
        setSolved(true);
        setMessage(`Masterful logic! All crossed in exactly ${newTotalTime} minutes (target was ≤ ${config.optimalTime} min).`);
        confetti({ particleCount: 80, spread: 60 });
        recordAttempt({
          puzzleId: config.id,
          category: 'logical_puzzles',
          difficulty: config.difficulty,
          isCorrect: true,
          solvingTimeSeconds: 45,
          movesCount: history.length + 1,
          hintsUsed: showHint ? 1 : 0,
        });
      } else {
        setMessage(`All crossed, but took ${newTotalTime}m! The optimal minimal time is ${config.optimalTime}m.`);
        recordAttempt({
          puzzleId: config.id,
          category: 'logical_puzzles',
          difficulty: config.difficulty,
          isCorrect: false,
          solvingTimeSeconds: 50,
          movesCount: history.length + 1,
          hintsUsed: showHint ? 1 : 0,
          mistakeDetails: `Crossed in ${newTotalTime}m instead of ${config.optimalTime}m.`,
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
    setCharacters(config.characters.map((c) => ({ ...c })));
    setFlashlightSide('left');
    setSelectedIds([]);
    setTotalTime(0);
    setHistory([]);
    setSolved(false);
    setMessage(`Puzzle reset. Target: Cross all people in ≤ ${config.optimalTime} minutes.`);
  };

  const handleNewVariation = () => {
    const nextDiff = config.difficulty === 'easy' ? 'medium' : config.difficulty === 'medium' ? 'hard' : 'easy';
    const next = generateBridgeVariation(nextDiff, [config.id]);
    setConfig(next);
    setCharacters(next.characters.map((c) => ({ ...c })));
    setFlashlightSide('left');
    setSelectedIds([]);
    setTotalTime(0);
    setHistory([]);
    setSolved(false);
    setShowHint(false);
    setMessage(`New scenario: ${next.scenarioTitle}. Target: ≤ ${next.optimalTime} minutes.`);
  };

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-conceptPrimary/10 text-conceptPrimary">
              3D Interactive Puzzle
            </span>
            <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-conceptBg text-conceptPrimary">
              {config.difficulty}
            </span>
          </div>
          <h3 className="text-lg font-bold text-conceptText mt-1">{config.scenarioTitle}</h3>
          <p className="text-xs text-conceptText-muted">
            Move all {characters.length} people across in ≤ {config.optimalTime} minutes using only 1 flashlight.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleNewVariation}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-conceptPrimary/10 hover:bg-conceptPrimary/20 text-conceptPrimary text-xs font-bold transition-all"
            title="Generate Next Bridge Crossing Scenario"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Scenario</span>
          </button>

          <div className="text-right">
            <span className="text-[11px] text-conceptText-muted uppercase">Elapsed Time</span>
            <div className={`text-xl font-bold font-mono ${totalTime > config.optimalTime ? 'text-conceptDanger' : 'text-conceptText'}`}>
              {totalTime} / {config.optimalTime} min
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

          {/* Lantern */}
          <mesh position={[flashlightSide === 'left' ? -2.2 : 2.2, 1.0, 0]}>
            <cylinderGeometry args={[0.2, 0.25, 0.4, 16]} />
            <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={1} />
          </mesh>

          {/* 3D Characters */}
          {characters.map((char, index) => {
            const isLeft = char.side === 'left';
            const xBase = isLeft ? -4.5 : 4.5;
            const zOffset = (index - characters.length / 2) * 0.9;
            const isSelected = selectedIds.includes(char.id);

            return (
              <group key={char.id} position={[xBase, 0.8, zOffset]}>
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

        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-blue-300 font-mono tracking-widest uppercase">
          Dangerous Chasm Gorge
        </div>
      </div>

      {/* Notification Banner */}
      <div
        className={`p-3 rounded-xl mb-4 flex items-center space-x-2 text-xs font-medium ${
          solved
            ? 'bg-conceptSuccess-light text-conceptSuccess'
            : totalTime > config.optimalTime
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

      {/* Characters Selector */}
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
          onClick={() => setShowHint(!showHint)}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-full bg-conceptAccent/20 hover:bg-conceptAccent/30 text-conceptText text-xs font-semibold transition-all"
        >
          <Lightbulb className="w-4 h-4 text-conceptPrimary" />
          <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
        </button>
      </div>

      {showHint && (
        <div className="mt-3 p-3 bg-conceptAccent/10 rounded-xl text-xs text-conceptText leading-relaxed border border-conceptAccent/20">
          <span className="font-bold text-conceptPrimary uppercase text-[10px] block mb-1">
            Deduction Strategy:
          </span>
          {config.explanation}
        </div>
      )}
    </div>
  );
};
