import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { RotateCcw, Lightbulb, CheckCircle2, AlertCircle } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import confetti from 'canvas-confetti';

export const CubeRotationPuzzle: React.FC = () => {
  const { recordAttempt } = useProgress();
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [solved, setSolved] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Puzzle: A standard die/numbered cube has faces 1 to 6.
  // Front: 1, Top: 2, Right: 3.
  // Standard rule or custom layout:
  // Face opposite to 1 is 6, opposite to 2 is 5, opposite to 3 is 4.
  // Question: What number lies on the face opposite to 2 (the bottom face)?
  const correctAnswer = '5';
  const options = ['4', '5', '6', '1'];

  const handleSelectOption = (opt: string) => {
    setSelectedAnswer(opt);
    if (opt === correctAnswer) {
      setSolved(true);
      confetti({ particleCount: 60, spread: 60 });
      recordAttempt({
        puzzleId: 'cube_rotation',
        category: 'spatial_reasoning',
        difficulty: 'medium',
        isCorrect: true,
        solvingTimeSeconds: 25,
        movesCount: 1,
        hintsUsed: showHint ? 1 : 0,
      });
    } else {
      recordAttempt({
        puzzleId: 'cube_rotation',
        category: 'spatial_reasoning',
        difficulty: 'medium',
        isCorrect: false,
        solvingTimeSeconds: 20,
        movesCount: 1,
        hintsUsed: showHint ? 1 : 0,
        mistakeDetails: `Selected ${opt} instead of opposite face 5.`,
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
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-conceptPrimary/10 text-conceptPrimary">
            3D Spatial Reasoning
          </span>
          <h3 className="text-lg font-bold text-conceptText mt-1">Spatial Cube Net & Face Rotation</h3>
          <p className="text-xs text-conceptText-muted">
            Drag to rotate and inspect the 3D cube. Predict which number is on the face opposite to 2.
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

      {/* 3D Manipulatable Cube */}
      <div className="w-full h-64 md:h-72 rounded-2xl overflow-hidden bg-gradient-to-b from-[#F0F2FA] to-[#E4E7F4] relative mb-4 shadow-inner">
        <Canvas camera={{ position: [3, 2.5, 4], fov: 45 }}>
          <ambientLight intensity={1.0} />
          <directionalLight position={[5, 10, 5]} intensity={1.5} />
          <directionalLight position={[-5, -5, -5]} intensity={0.5} color="#8CCFD4" />

          {/* 3D Cube with Distinct Faces */}
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.2, 2.2, 2.2]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.1} />
            </mesh>

            {/* Front: 1 */}
            <Text position={[0, 0, 1.12]} fontSize={0.8} color="#7479D8" anchorX="center" anchorY="middle">
              1
            </Text>
            {/* Top: 2 */}
            <Text position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.8} color="#36A879" anchorX="center" anchorY="middle">
              2
            </Text>
            {/* Right: 3 */}
            <Text position={[1.12, 0, 0]} rotation={[0, Math.PI / 2, 0]} fontSize={0.8} color="#E66C70" anchorX="center" anchorY="middle">
              3
            </Text>
            {/* Left: 4 */}
            <Text position={[-1.12, 0, 0]} rotation={[0, -Math.PI / 2, 0]} fontSize={0.8} color="#B5A4F3" anchorX="center" anchorY="middle">
              4
            </Text>
            {/* Bottom: 5 */}
            <Text position={[0, -1.12, 0]} rotation={[Math.PI / 2, 0, 0]} fontSize={0.8} color="#8CCFD4" anchorX="center" anchorY="middle">
              5
            </Text>
            {/* Back: 6 */}
            <Text position={[0, 0, -1.12]} rotation={[0, Math.PI, 0]} fontSize={0.8} color="#D97706" anchorX="center" anchorY="middle">
              6
            </Text>
          </group>

          <OrbitControls enableZoom={true} />
        </Canvas>

        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-medium text-conceptText shadow-sm">
          💡 Click & drag in any direction to rotate and inspect all 6 faces
        </div>
      </div>

      {/* Question & Options */}
      <div className="p-4 bg-conceptBg rounded-card mb-4">
        <h4 className="font-bold text-xs uppercase text-conceptText mb-2">
          Question: Which number lies on the face opposite to 2 (the bottom face)?
        </h4>
        <div className="grid grid-cols-4 gap-3">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => handleSelectOption(opt)}
              disabled={solved}
              className={`p-3 rounded-card text-center font-bold text-sm transition-all border ${
                selectedAnswer === opt
                  ? opt === correctAnswer
                    ? 'bg-conceptSuccess text-white border-conceptSuccess shadow-sm'
                    : 'bg-conceptDanger text-white border-conceptDanger shadow-sm'
                  : 'bg-white hover:border-conceptPrimary text-conceptText border-gray-200'
              }`}
            >
              Face {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Outcome notification */}
      {selectedAnswer && (
        <div
          className={`p-3 rounded-xl mb-3 flex items-center space-x-2 text-xs font-medium ${
            solved ? 'bg-conceptSuccess-light text-conceptSuccess' : 'bg-conceptDanger-light text-conceptDanger'
          }`}
        >
          {solved ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>
            {solved
              ? 'Correct! In standard die geometry and this 3D net, opposite faces sum to 7. Opposite 2 is 5!'
              : 'Not quite. Opposite faces on a standard cube sum to 7 (or rotate the bottom face into view to verify directly!).'}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowHint(!showHint)}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-conceptAccent/20 hover:bg-conceptAccent/30 text-conceptText text-xs font-semibold transition-all"
        >
          <Lightbulb className="w-3.5 h-3.5 text-conceptPrimary" />
          <span>{showHint ? 'Hide Hint' : 'Show Spatial Hint'}</span>
        </button>
      </div>

      {showHint && (
        <div className="mt-3 p-3 bg-conceptAccent/10 rounded-xl text-xs text-conceptText border border-conceptAccent/20 leading-relaxed">
          Rotate the cube vertically so the bottom face tilts toward you. Notice how Top (2) and Bottom (5) face directly away from one another.
        </div>
      )}
    </div>
  );
};
