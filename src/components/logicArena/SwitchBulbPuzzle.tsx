import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { RotateCcw, Lightbulb, CheckCircle2, AlertCircle, DoorOpen } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import confetti from 'canvas-confetti';

export const SwitchBulbPuzzle: React.FC = () => {
  const { recordAttempt } = useProgress();
  const [switches, setSwitches] = useState<{ 1: boolean; 2: boolean; 3: boolean }>({
    1: false,
    2: false,
    3: false,
  });
  const [switch1HeatSeconds, setSwitch1HeatSeconds] = useState<number>(0);
  const [inRoom, setInRoom] = useState<boolean>(false);
  const [userGuess, setUserGuess] = useState<number | null>(null);
  const [solved, setSolved] = useState<boolean>(false);
  const [message, setMessage] = useState<string>(
    '3 switches outside. 1 bulb inside. You may only enter the room ONCE to inspect the bulb.'
  );

  // Heat accumulator when switch 1 is active
  useEffect(() => {
    let interval: any = null;
    if (switches[1] && !inRoom) {
      interval = setInterval(() => {
        setSwitch1HeatSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [switches, inRoom]);

  const toggleSwitch = (num: 1 | 2 | 3) => {
    if (inRoom) return;
    setSwitches((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const handleEnterRoom = () => {
    setInRoom(true);
    // Real bulb physical state:
    // Bulb is wired to Switch 1 (or say Switch 1 heated it, Switch 2 turns it on, Switch 3 is dummy)
    // Let's wire the bulb to Switch 1!
    // If Switch 1 was left ON for at least 5s, it is hot. If currently ON, it is LIT.
    setMessage('You have entered the closed room! Touch and observe the bulb to deduce which switch controls it.');
  };

  const isLit = switches[1];
  const isHot = switch1HeatSeconds >= 4;

  const handleDeduce = (switchNum: number) => {
    setUserGuess(switchNum);
    if (switchNum === 1) {
      setSolved(true);
      setMessage('Correct! Switch 1 controls the bulb. Thermal accumulation proved it was active!');
      confetti({ particleCount: 70, spread: 60 });
      recordAttempt({
        puzzleId: 'switch_bulb',
        category: 'logical_puzzles',
        difficulty: 'medium',
        isCorrect: true,
        solvingTimeSeconds: 30,
        movesCount: 3,
        hintsUsed: 0,
      });
    } else {
      setMessage(`Incorrect. Switch ${switchNum} does not control the bulb. Think about heat transfer!`);
      recordAttempt({
        puzzleId: 'switch_bulb',
        category: 'logical_puzzles',
        difficulty: 'medium',
        isCorrect: false,
        solvingTimeSeconds: 35,
        movesCount: 2,
        hintsUsed: 0,
        mistakeDetails: `Selected switch ${switchNum} instead of switch 1.`,
      });
    }
  };

  const handleReset = () => {
    setSwitches({ 1: false, 2: false, 3: false });
    setSwitch1HeatSeconds(0);
    setInRoom(false);
    setUserGuess(null);
    setSolved(false);
    setMessage('Reset. Toggle switches outside before entering the room.');
  };

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-100">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-conceptAccent/20 text-conceptText">
            Lateral Thinking
          </span>
          <h3 className="text-lg font-bold text-conceptText mt-1">The Three Switches & One Bulb</h3>
          <p className="text-xs text-conceptText-muted">
            Deduce which switch connects to the bulb with only one inspection trip.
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

      {/* 3D Scene: Outside Wall with Switches OR Inside Room with Bulb */}
      <div className="w-full h-64 md:h-72 rounded-2xl overflow-hidden bg-gradient-to-b from-[#1C202B] to-[#0F131D] relative mb-4 shadow-inner">
        <Canvas camera={{ position: [0, 2, 7], fov: 45 }}>
          <ambientLight intensity={inRoom && isLit ? 1.5 : 0.3} />
          {inRoom && isLit && (
            <pointLight position={[0, 1.2, 0]} intensity={3.5} color="#FBBF24" distance={15} />
          )}

          {/* Wall / Room Mesh */}
          <mesh position={[0, 0, -2]}>
            <boxGeometry args={[12, 8, 0.4]} />
            <meshStandardMaterial color={inRoom ? '#2D3748' : '#374151'} />
          </mesh>

          {!inRoom ? (
            /* Outside Wall: 3 Realistic Toggle Switch Panels */
            <group position={[0, 0, 0]}>
              {[1, 2, 3].map((num, i) => {
                const sActive = switches[num as 1 | 2 | 3];
                const xPos = (i - 1) * 2.2;
                return (
                  <group key={num} position={[xPos, 0, 0]}>
                    <mesh position={[0, 0, 0]}>
                      <boxGeometry args={[1.4, 2.0, 0.2]} />
                      <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
                    </mesh>
                    <mesh position={[0, sActive ? 0.3 : -0.3, 0.2]}>
                      <boxGeometry args={[0.4, 0.6, 0.3]} />
                      <meshStandardMaterial color={sActive ? '#36A879' : '#E66C70'} />
                    </mesh>
                    <Text position={[0, -1.3, 0]} fontSize={0.32} color="#FFFFFF" anchorX="center">
                      {`Switch ${num} (${sActive ? 'ON' : 'OFF'})`}
                    </Text>
                  </group>
                );
              })}
            </group>
          ) : (
            /* Inside Room: The Suspended Light Bulb */
            <group position={[0, 0.5, 0]}>
              {/* Cord */}
              <mesh position={[0, 1.8, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 2.0, 16]} />
                <meshStandardMaterial color="#111827" />
              </mesh>
              {/* Socket */}
              <mesh position={[0, 0.8, 0]}>
                <cylinderGeometry args={[0.3, 0.3, 0.4, 16]} />
                <meshStandardMaterial color="#D97706" />
              </mesh>
              {/* Glass Bulb Sphere */}
              <mesh position={[0, 0.3, 0]}>
                <sphereGeometry args={[0.65, 32, 32]} />
                <meshStandardMaterial
                  color={isLit ? '#FBBF24' : isHot ? '#EF4444' : '#E2E8F0'}
                  emissive={isLit ? '#F59E0B' : isHot ? '#DC2626' : '#000000'}
                  emissiveIntensity={isLit ? 1.5 : isHot ? 0.4 : 0}
                  transparent
                  opacity={0.85}
                />
              </mesh>
              <Text position={[0, -0.8, 0]} fontSize={0.32} color="#FFFFFF" anchorX="center">
                {isLit ? 'State: LIT & HOT' : isHot ? 'State: OFF but HOT TO TOUCH' : 'State: OFF & COLD'}
              </Text>
            </group>
          )}

          <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 2} />
        </Canvas>

        {/* Location pill */}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-conceptText shadow-sm">
          Location: {inRoom ? 'INSIDE ROOM (Inspecting Bulb)' : 'OUTSIDE ROOM (At Switches)'}
        </div>
      </div>

      <div
        className={`p-3 rounded-xl mb-4 flex items-center space-x-2 text-xs font-medium ${
          solved ? 'bg-conceptSuccess-light text-conceptSuccess' : 'bg-conceptBg text-conceptText'
        }`}
      >
        {solved ? <CheckCircle2 className="w-4 h-4 text-conceptSuccess" /> : <AlertCircle className="w-4 h-4 text-conceptPrimary" />}
        <span>{message}</span>
      </div>

      {/* Mode Controls */}
      {!inRoom ? (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((num) => {
              const active = switches[num as 1 | 2 | 3];
              return (
                <button
                  key={num}
                  onClick={() => toggleSwitch(num as 1 | 2 | 3)}
                  className={`p-3 rounded-card text-center font-bold text-xs transition-all border ${
                    active
                      ? 'bg-conceptSuccess/10 border-conceptSuccess text-conceptSuccess shadow-sm'
                      : 'bg-conceptBg border-gray-200 text-conceptText hover:border-gray-300'
                  }`}
                >
                  Flip Switch {num} ({active ? 'ON' : 'OFF'})
                  {num === 1 && active && (
                    <span className="block text-[10px] text-conceptText-muted font-normal mt-0.5">
                      Heating: {switch1HeatSeconds}s
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleEnterRoom}
            className="w-full flex items-center justify-center space-x-2 p-3 rounded-card bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold transition-all shadow-md"
          >
            <DoorOpen className="w-4 h-4" />
            <span>Open Door & Enter Room (One-Way Trip)</span>
          </button>
        </div>
      ) : (
        /* Inside Room Deduction Panel */
        <div className="p-4 bg-conceptBg rounded-card">
          <h4 className="text-xs font-bold text-conceptText mb-2 uppercase">
            Which switch is connected to the bulb?
          </h4>
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((num) => (
              <button
                key={num}
                onClick={() => handleDeduce(num)}
                disabled={solved}
                className={`p-3 rounded-card text-xs font-bold transition-all border ${
                  userGuess === num
                    ? num === 1
                      ? 'bg-conceptSuccess text-white border-conceptSuccess'
                      : 'bg-conceptDanger text-white border-conceptDanger'
                    : 'bg-white hover:border-conceptPrimary text-conceptText border-gray-200'
                }`}
              >
                Switch {num}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
