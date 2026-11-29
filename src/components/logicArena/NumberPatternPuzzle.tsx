import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { RotateCcw, Lightbulb, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { generateNumberPatternVariation, NumberPatternConfig } from '../../services/puzzleSolverEngine';
import confetti from 'canvas-confetti';

export const NumberPatternPuzzle: React.FC = () => {
  const { recordAttempt } = useProgress();
  const [config, setConfig] = useState<NumberPatternConfig>(() => generateNumberPatternVariation('medium'));
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [solved, setSolved] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  const handleSelectOption = (num: number) => {
    setSelectedAnswer(num);
    if (num === config.correctAnswer) {
      setSolved(true);
      confetti({ particleCount: 65, spread: 60 });
      recordAttempt({
        puzzleId: config.id,
        category: 'number_patterns',
        difficulty: config.difficulty,
        isCorrect: true,
        solvingTimeSeconds: 20,
        movesCount: 1,
        hintsUsed: showHint ? 1 : 0,
      });
    } else {
      recordAttempt({
        puzzleId: config.id,
        category: 'number_patterns',
        difficulty: config.difficulty,
        isCorrect: false,
        solvingTimeSeconds: 20,
        movesCount: 1,
        hintsUsed: showHint ? 1 : 0,
        mistakeDetails: `Selected ${num} instead of ${config.correctAnswer}.`,
      });
    }
  };

  const handleReset = () => {
    setSelectedAnswer(null);
    setSolved(false);
  };

  const handleNewPattern = () => {
    const nextDiff = config.difficulty === 'easy' ? 'medium' : config.difficulty === 'medium' ? 'hard' : 'easy';
    const next = generateNumberPatternVariation(nextDiff, [config.id]);
    setConfig(next);
    setSelectedAnswer(null);
    setSolved(false);
    setShowHint(false);
  };

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-conceptSuccess/15 text-conceptSuccess">
              3D Numerical Relationships
            </span>
            <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-conceptBg text-conceptPrimary">
              {config.difficulty}
            </span>
          </div>
          <h3 className="text-lg font-bold text-conceptText mt-1">Ascending 3D Number Blocks</h3>
          <p className="text-xs text-conceptText-muted">
            Inspect the spatial escalation. What number completes the sequence?
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleNewPattern}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-conceptPrimary/10 hover:bg-conceptPrimary/20 text-conceptPrimary text-xs font-bold transition-all"
            title="Generate Next Number Pattern Variation"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Pattern</span>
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

      {/* 3D Visual Tower / Sequence Stage */}
      <div className="w-full h-64 md:h-72 rounded-2xl overflow-hidden bg-gradient-to-b from-[#FAF5FF] to-[#EBE4F6] relative mb-4 shadow-inner">
        <Canvas camera={{ position: [0, 3, 9], fov: 42 }}>
          <ambientLight intensity={1.2} />
          <directionalLight position={[6, 12, 6]} intensity={1.5} />

          <group position={[- (config.sequence.length * 2.2) / 2 + 1, -1, 0]}>
            {config.sequence.map((val, idx) => {
              const xPos = idx * 2.2;
              const isTarget = idx === config.missingIndex;
              const height = (idx + 1) * 0.45 + 0.8;
              const displayVal = isTarget ? (solved ? config.correctAnswer.toString() : '?') : val.toString();

              return (
                <group key={idx} position={[xPos, height / 2, 0]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[1.5, height, 1.4]} />
                    <meshStandardMaterial
                      color={isTarget ? (solved ? '#36A879' : '#B5A4F3') : '#7479D8'}
                      roughness={0.3}
                    />
                  </mesh>
                  <Text
                    position={[0, height / 2 + 0.4, 0]}
                    fontSize={0.35}
                    color="#25263A"
                    anchorX="center"
                    anchorY="middle"
                  >
                    {displayVal}
                  </Text>
                </group>
              );
            })}
          </group>

          <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 2} />
        </Canvas>

        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-medium text-conceptText shadow-sm">
          Sequence: {config.sequence.slice(0, -1).join(', ')}, [ ? ]
        </div>
      </div>

      {/* Options Panel */}
      <div className="p-4 bg-conceptBg rounded-card mb-4">
        <h4 className="font-bold text-xs uppercase text-conceptText mb-2">
          Select the correct missing number:
        </h4>
        <div className="grid grid-cols-4 gap-3">
          {config.options.map((opt) => (
            <button
              key={opt}
              onClick={() => handleSelectOption(opt)}
              disabled={solved}
              className={`p-3 rounded-card text-center font-bold text-base transition-all border ${
                selectedAnswer === opt
                  ? opt === config.correctAnswer
                    ? 'bg-conceptSuccess text-white border-conceptSuccess shadow-sm'
                    : 'bg-conceptDanger text-white border-conceptDanger shadow-sm'
                  : 'bg-white hover:border-conceptPrimary text-conceptText border-gray-200'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Result feedback */}
      {selectedAnswer && (
        <div
          className={`p-3 rounded-xl mb-3 flex items-center space-x-2 text-xs font-medium ${
            solved ? 'bg-conceptSuccess-light text-conceptSuccess' : 'bg-conceptDanger-light text-conceptDanger'
          }`}
        >
          {solved ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>
            {solved
              ? `Correct! Formula: ${config.formula}. ${config.explanation}`
              : 'Not quite. Check the difference or multiplication ratio between consecutive blocks!'}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowHint(!showHint)}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-conceptAccent/20 hover:bg-conceptAccent/30 text-conceptText text-xs font-semibold transition-all"
        >
          <Lightbulb className="w-3.5 h-3.5 text-conceptPrimary" />
          <span>{showHint ? 'Hide Hint' : 'Show Mathematical Hint'}</span>
        </button>
      </div>

      {showHint && (
        <div className="mt-3 p-3 bg-conceptAccent/10 rounded-xl text-xs text-conceptText border border-conceptAccent/20 leading-relaxed">
          {config.hint}
        </div>
      )}
    </div>
  );
};
