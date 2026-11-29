import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  Brain,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Truck,
  TrendingUp,
} from 'lucide-react';

interface DecisionScenario {
  id: string;
  title: string;
  scenarioType: 'resource_allocation' | 'delivery_route';
  description: string;
  constraintLabel: string;
  maxConstraint: number;
  options: Array<{
    id: string;
    label: string;
    cost: number;
    benefit: number;
    description: string;
  }>;
  optimalChoiceIds: string[];
  explanation: string;
}

const DECISION_SCENARIOS_POOL: DecisionScenario[] = [
  {
    id: 'emergency_shelter_dispatch',
    title: 'Disaster Relief Emergency Supply Allocation',
    scenarioType: 'resource_allocation',
    description:
      'A storm has disrupted city power and drinking water. You have 100 kW of mobile emergency generator capacity. Select the optimal combination of facilities to maximize human lives supported without overloading the 100 kW capacity limit.',
    constraintLabel: 'Power Budget',
    maxConstraint: 100,
    options: [
      { id: 'icu', label: 'Hospital ICU & Ventilators', cost: 45, benefit: 50, description: 'Supports 50 critical trauma & surgery patients.' },
      { id: 'water', label: 'Municipal Pumping Station', cost: 35, benefit: 40, description: 'Provides drinking water for 12,000 residents.' },
      { id: 'shelter', label: 'Community Evacuation Shelter', cost: 20, benefit: 25, description: 'Heats and lights 250 sheltered citizens.' },
      { id: 'mall', label: 'Shopping Plaza Cold Storage', cost: 40, benefit: 10, description: 'Saves commercial perishables.' },
    ],
    optimalChoiceIds: ['icu', 'water', 'shelter'], // 45 + 35 + 20 = 100 kW, benefit 115
    explanation:
      'The optimal knapsack allocation is ICU (45 kW) + Water Pumping (35 kW) + Community Shelter (20 kW) = Exactly 100 kW, yielding the highest human benefit score of 115 points.',
  },
  {
    id: 'green_delivery_route',
    title: 'Autonomous Clean Transit Fleet Routing',
    scenarioType: 'delivery_route',
    description:
      'An electric delivery van has 120 kWh battery capacity. Select the sequence of essential urban delivery hubs to serve maximum customer cargo orders while keeping battery consumption ≤ 120 kWh.',
    constraintLabel: 'Battery Reserve',
    maxConstraint: 120,
    options: [
      { id: 'north', label: 'North Medical Hub (Route A)', cost: 40, benefit: 45, description: 'Urgent pharmaceuticals & lab test kits.' },
      { id: 'east', label: 'East Industrial Depot (Route B)', cost: 50, benefit: 55, description: 'Critical factory repair components.' },
      { id: 'central', label: 'Central University Campus (Route C)', cost: 30, benefit: 35, description: 'Research equipment and books.' },
      { id: 'south', label: 'South Luxury Resort (Route D)', cost: 60, benefit: 20, description: 'Non-urgent consumer goods.' },
    ],
    optimalChoiceIds: ['north', 'east', 'central'], // 40 + 50 + 30 = 120 kWh, benefit 135
    explanation:
      'Combining North (40 kWh) + East (50 kWh) + Central (30 kWh) uses exactly 120 kWh battery storage, maximizing logistics throughput to 135 score points.',
  },
];

// 3D Interactive Map Network Scene
const DecisionNetwork3D: React.FC<{
  selectedIds: string[];
}> = ({ selectedIds }) => {
  const truckRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (truckRef.current) {
      truckRef.current.position.x = Math.sin(t * 1.5) * 2.5;
      truckRef.current.position.z = Math.cos(t * 1.5) * 1.8;
      truckRef.current.rotation.y = -t * 1.5 + Math.PI / 2;
    }
  });

  return (
    <group position={[0, -0.4, 0]}>
      {/* 3D Map Base Plate */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[9, 0.1, 7]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>

      {/* Central Dispatch Hub */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.7, 0.8, 16]} />
        <meshStandardMaterial color="#3B82F6" roughness={0.3} />
      </mesh>
      <Text position={[0, 1.1, 0]} fontSize={0.25} color="#FFFFFF" anchorX="center">
        Central Hub
      </Text>

      {/* 4 Regional Target Node Towers */}
      {[
        { id: 'icu', pos: [-2.8, 0.5, -1.8], name: 'Hospital' },
        { id: 'water', pos: [2.8, 0.5, -1.8], name: 'Water Pumping' },
        { id: 'shelter', pos: [-2.8, 0.5, 1.8], name: 'Shelter' },
        { id: 'mall', pos: [2.8, 0.5, 1.8], name: 'Plaza' },
      ].map((node) => {
        const isSelected = selectedIds.includes(node.id);
        return (
          <group key={node.id} position={node.pos as [number, number, number]}>
            <mesh castShadow>
              <boxGeometry args={[0.9, 1.2, 0.9]} />
              <meshStandardMaterial
                color={isSelected ? '#10B981' : '#64748B'}
                emissive={isSelected ? '#059669' : '#000000'}
                emissiveIntensity={0.6}
              />
            </mesh>
            <Text position={[0, 0.9, 0]} fontSize={0.2} color="#FFFFFF" anchorX="center">
              {node.name}
            </Text>
          </group>
        );
      })}

      {/* Animated Electric Delivery Transit Vehicle */}
      <group ref={truckRef} position={[0, 0.3, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.8, 0.45, 0.4]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.6} />
        </mesh>
      </group>
    </group>
  );
};

export const RealLifeDecisionPuzzle: React.FC<{
  difficulty?: 'easy' | 'medium' | 'hard';
  onPuzzleComplete?: (correct: boolean) => void;
}> = ({ onPuzzleComplete }) => {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const scenario = DECISION_SCENARIOS_POOL[scenarioIndex % DECISION_SCENARIOS_POOL.length];

  const totalCost = selectedOptionIds.reduce((sum, id) => {
    const opt = scenario.options.find((o) => o.id === id);
    return sum + (opt?.cost || 0);
  }, 0);

  const totalBenefit = selectedOptionIds.reduce((sum, id) => {
    const opt = scenario.options.find((o) => o.id === id);
    return sum + (opt?.benefit || 0);
  }, 0);

  const isOverBudget = totalCost > scenario.maxConstraint;

  const handleToggleOption = (id: string) => {
    setSelectedOptionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setSubmitted(false);
  };

  const handleSubmit = () => {
    // Check if user's combination matches optimal solution
    const isOptimal =
      !isOverBudget &&
      scenario.optimalChoiceIds.length === selectedOptionIds.length &&
      scenario.optimalChoiceIds.every((id) => selectedOptionIds.includes(id));

    setIsCorrect(isOptimal);
    setSubmitted(true);
    if (onPuzzleComplete) {
      onPuzzleComplete(isOptimal);
    }
  };

  const handleNextScenario = () => {
    setScenarioIndex((prev) => prev + 1);
    setSelectedOptionIds([]);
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
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 flex items-center space-x-1">
              <Brain className="w-3 h-3" />
              <span>Operations Research &amp; Decision Science</span>
            </span>
          </div>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">
            {scenario.title}
          </h2>
        </div>

        <button
          onClick={handleNextScenario}
          className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center space-x-1 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Fresh Scenario</span>
        </button>
      </div>

      {/* Problem Scenario Narrative */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border border-rose-200/80 space-y-1.5">
        <p className="text-xs uppercase font-bold text-rose-800">Operational Mission</p>
        <p className="text-xs md:text-sm text-slate-800 leading-relaxed font-medium">
          {scenario.description}
        </p>
      </div>

      {/* 3D Dispatch Network Viewport */}
      <div className="relative w-full h-56 md:h-64 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
        <Canvas camera={{ position: [0, 4.2, 5.5], fov: 45 }}>
          <ambientLight intensity={1.1} />
          <pointLight position={[6, 8, 6]} intensity={1.8} />
          <directionalLight position={[-4, 6, 3]} intensity={1.2} />

          <DecisionNetwork3D selectedIds={selectedOptionIds} />

          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>

        {/* Live Budget & Impact Meter HUD */}
        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-white flex items-center space-x-3">
          <div>
            <span className="text-slate-400 text-[10px] uppercase block">
              {scenario.constraintLabel}
            </span>
            <span
              className={`font-mono font-bold ${
                isOverBudget ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {totalCost} / {scenario.maxConstraint} kW
            </span>
          </div>
          <div className="border-l border-slate-700 pl-3">
            <span className="text-slate-400 text-[10px] uppercase block">Impact Score</span>
            <span className="font-mono font-bold text-amber-300">{totalBenefit} pts</span>
          </div>
        </div>
      </div>

      {/* Interactive Decision Checkbox Options */}
      <div className="space-y-3">
        <label className="block text-xs font-bold text-slate-700">
          Select Facilities / Routes to Power &amp; Dispatch:
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {scenario.options.map((opt) => {
            const isChecked = selectedOptionIds.includes(opt.id);
            return (
              <div
                key={opt.id}
                onClick={() => handleToggleOption(opt.id)}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start space-x-3 ${
                  isChecked
                    ? 'bg-blue-50/80 border-blue-400 shadow-xs ring-1 ring-blue-400'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => {}}
                  className="mt-1 h-4 w-4 rounded text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{opt.label}</span>
                    <span className="text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200">
                      {opt.cost} kW
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">{opt.description}</p>
                  <p className="text-[10px] font-semibold text-emerald-700">
                    Human Benefit: +{opt.benefit} pts
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Submit / Verification */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => setShowHint((h) => !h)}
          className="text-xs font-bold text-slate-500 hover:text-blue-600 flex items-center space-x-1"
        >
          <HelpCircle className="w-4 h-4" />
          <span>{showHint ? 'Hide Hint' : 'Need Strategy Hint?'}</span>
        </button>

        <button
          onClick={handleSubmit}
          disabled={selectedOptionIds.length === 0}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5"
        >
          <span>Confirm Strategic Allocation</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Hint Box */}
      {showHint && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1 animate-fade-in">
          <p className="font-bold flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Knapsack Strategy Tip</span>
          </p>
          <p>
            Evaluate the efficiency ratio (Benefit / Cost) for each choice. Prioritize highest efficiency options until capacity is saturated!
          </p>
        </div>
      )}

      {/* Verification Feedback */}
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
                <span>Optimal Decision! You achieved the maximum human benefit without budget overload!</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <span>
                  {isOverBudget
                    ? `Capacity Overload! Total ${totalCost} kW exceeds maximum ${scenario.maxConstraint} kW limit.`
                    : 'Suboptimal combination. You can achieve higher benefit without exceeding capacity.'}
                </span>
              </>
            )}
          </div>

          <div className="text-xs space-y-1 bg-white/70 p-3 rounded-xl border border-slate-200">
            <p className="font-bold text-slate-900">Optimal Strategy Breakdown:</p>
            <p className="text-slate-700">{scenario.explanation}</p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleNextScenario}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-sm"
            >
              <span>Next Fresh Scenario</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
