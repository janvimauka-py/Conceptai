import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { RotateCcw, Lightbulb, CheckCircle2, AlertCircle } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import confetti from 'canvas-confetti';

export const NumberPatternPuzzle: React.FC = () => {
  const { recordAttempt } = useProgress();
  // Sequence: 3, 7, 15, 31, ? (formula: 2*x + 1 or 2^(n+2) - 1)
  // 3 * 2 + 1 = 7
  // 7 * 2 + 1 = 15
  // 15 * 2 + 1 = 31
  // 31 * 2 + 1 = 63
  const numbers = [3, 7, 15, 31, '?'];
  const correctAnswer = 63;
  const options = [55, 60, 63, 67];

  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [solved, setSolved] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  const handleSelectOption = (num: number) => {
    setSelectedAnswer(num);
    if (num === correctAnswer) {
      setSolved(true);
      confetti({ particleCount: 65, spread: 60 });
      recordAttempt({
        puzzleId: 'number_pattern_01',
        category: 'number_patterns',
        difficulty: 'medium',
        isCorrect: true,
        solvingTimeSeconds: 20,
        movesCount: 1,
        hintsUsed: showHint ? 1 : 0,
      });
    } else {
      recordAttempt({
        puzzleId: 'number_pattern_01',
        category: 'number_patterns',
        difficulty: 'medium',
        isCorrect: false,
        solvingTimeSeconds: 20,
        movesCount: 1,
        hintsUsed: showHint ? 1 : 0,
        mistakeDetails: `Selected ${num} instead of 63.`,
      });
    }
  };

  const handleReset = () => {
    setSelectedAnswer(null);
    setSolved(false);
  };

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-100">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-conceptSuccess/15 text-conceptSuccess">
            3D Numerical Relationships
          </span>
          <h3 className="text-lg font-bold text-conceptText mt-1">Ascending 3D Number Blocks</h3>
          <p className="text-xs text-conceptText-muted">
            Inspect the spatial escalation. What number completes the sequence?
          </p>
        </div>

        <button
          onClick={handleReset}
          className="p-2 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* 3D Visual Tower / Sequence Stage */}
      <div className="w-full h-64 md:h-72 rounded-2xl overflow-hidden bg-gradient-to-b from-[#FAF5FF] to-[#EBE4F6] relative mb-4 shadow-inner">
        <Canvas camera={{ position: [0, 3, 9], fov: 42 }}>
          <ambientLight intensity={1.2} />
          <directionalLight position={[6, 12, 6]} intensity={1.5} />

          {/* Sequential 3D Blocks with Height Proportional to Value */}
          <group position={[-4.5, -1, 0]}>
            {numbers.map((val, idx) => {
              const xPos = idx * 2.2;
              const height = idx * 0.5 + 1.2;
              const isTarget = val === '?';
              const displayVal = isTarget && solved ? '63' : val.toString();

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
                  {/* Step diff tag */}
                  {idx > 0 && (
                    <Text
                      position={[-1.1, 0.4, 0.8]}
                      fontSize={0.22}
                      color="#6B6E8C"
                      anchorX="center"
                    >
                      {idx === 1 ? '+4' : idx === 2 ? '+8' : idx === 3 ? '+16' : '+32?'}
                    </Text>
                  )}
                </group>
              );
            })}
          </group>

          <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 2} />
        </Canvas>

        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-medium text-conceptText shadow-sm">
          Sequence: 3, 7, 15, 31, [ ? ]
        </div>
      </div>

      {/* Options Panel */}
      <div className="p-4 bg-conceptBg rounded-card mb-4">
        <h4 className="font-bold text-xs uppercase text-conceptText mb-2">
          Select the correct missing number:
        </h4>
        <div className="grid grid-cols-4 gap-3">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => handleSelectOption(opt)}
              disabled={solved}
              className={`p-3 rounded-card text-center font-bold text-base transition-all border ${
                selectedAnswer === opt
                  ? opt === correctAnswer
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
              ? 'Correct! Each term is double the previous plus 1: 31 * 2 + 1 = 63. Alternatively, the differences double each step: +4, +8, +16, +32!'
              : 'Not quite. Analyze how the difference between consecutive terms expands: (7-3=4), (15-7=8), (31-15=16)...'}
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
          Differences: 7 - 3 = 4 (2^2), 15 - 7 = 8 (2^3), 31 - 15 = 16 (2^4). What is 31 + (2^5)?
        </div>
      )}
    </div>
  );
};
