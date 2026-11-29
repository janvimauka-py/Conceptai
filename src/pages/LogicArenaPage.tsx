import React, { useState } from 'react';
import { PuzzleCategory } from '../types/puzzles';
import { BridgeCrossingPuzzle } from '../components/logicArena/BridgeCrossingPuzzle';
import { WaterJugPuzzle } from '../components/logicArena/WaterJugPuzzle';
import { RiverCrossingPuzzle } from '../components/logicArena/RiverCrossingPuzzle';
import { SwitchBulbPuzzle } from '../components/logicArena/SwitchBulbPuzzle';
import { CubeRotationPuzzle } from '../components/logicArena/CubeRotationPuzzle';
import { NumberPatternPuzzle } from '../components/logicArena/NumberPatternPuzzle';
import { CategoryQuizStudio } from '../components/logicArena/CategoryQuizStudio';
import {
  Brain,
  Hash,
  Boxes,
  Code2,
  Calculator,
  Sparkles,
  Ship,
  Layers,
  HelpCircle,
} from 'lucide-react';

export const LogicArenaPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<PuzzleCategory>('logical_puzzles');
  const [activeTabMode, setActiveTabMode] = useState<'3d_simulations' | 'dynamic_quiz'>('3d_simulations');
  const [active3DPuzzle, setActive3DPuzzle] = useState<'water' | 'river' | 'bridge' | 'switch' | 'cube' | 'pattern'>('water');

  const categories: Array<{ id: PuzzleCategory; label: string; icon: React.ReactNode; desc: string }> = [
    { id: 'logical_puzzles', label: 'Logical Puzzles', icon: <Boxes className="w-4 h-4" />, desc: 'River crossings, thermal switches, state machines' },
    { id: 'number_patterns', label: 'Number Patterns', icon: <Hash className="w-4 h-4" />, desc: 'Sequences, missing numbers, mathematical logic' },
    { id: 'spatial_reasoning', label: 'Spatial Reasoning', icon: <Boxes className="w-4 h-4" />, desc: '3D cube rotation, net folding, mirror symmetries' },
    { id: 'algorithmic_thinking', label: 'Algorithmic Thinking', icon: <Code2 className="w-4 h-4" />, desc: 'Recursion trees, state complexity, loop invariants' },
    { id: 'mathematical_logic', label: 'Mathematical Logic', icon: <Calculator className="w-4 h-4" />, desc: 'Probability, clocks, quantitative deduction' },
    { id: 'verbal_reasoning', label: 'Verbal Reasoning', icon: <Brain className="w-4 h-4" />, desc: 'Syllogisms, blood relations, deductive conclusions' },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-white/60">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-conceptPrimary/10 text-conceptPrimary text-xs font-bold tracking-wide mb-2">
              <Brain className="w-3.5 h-3.5" />
              <span>Logic Arena & Infinite Practice</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-conceptText">
              Dynamic Reasoning & Puzzle Studio
            </h1>
            <p className="text-xs md:text-sm text-conceptText-muted mt-1 max-w-2xl">
              Solve verified 3D physics puzzles or test your skills with an infinite stream of
              non-repeating questions powered by Grok AI.
            </p>
          </div>

          {/* Mode Switcher: 3D Interactive vs Continuous Dynamic Quiz */}
          <div className="flex items-center space-x-1 p-1 bg-conceptBg rounded-full border border-gray-200">
            <button
              onClick={() => setActiveTabMode('3d_simulations')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTabMode === '3d_simulations'
                  ? 'bg-conceptPrimary text-white shadow-sm'
                  : 'text-conceptText-muted hover:text-conceptText'
              }`}
            >
              <Boxes className="w-3.5 h-3.5" />
              <span>3D Simulations</span>
            </button>
            <button
              onClick={() => setActiveTabMode('dynamic_quiz')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTabMode === 'dynamic_quiz'
                  ? 'bg-conceptPrimary text-white shadow-sm'
                  : 'text-conceptText-muted hover:text-conceptText'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Continuous Quiz</span>
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mt-6">
          {categories.map((c) => {
            const isSelected = selectedCategory === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`p-3 rounded-2xl text-left transition-all border ${
                  isSelected
                    ? 'border-conceptPrimary bg-conceptPrimary/10 shadow-xs ring-1 ring-conceptPrimary'
                    : 'border-gray-200 bg-conceptBg hover:border-gray-300'
                }`}
              >
                <div className="text-conceptPrimary mb-1">{c.icon}</div>
                <h4 className="text-xs font-bold text-conceptText truncate">{c.label}</h4>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode 1: 3D Interactive Simulations */}
      {activeTabMode === '3d_simulations' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-conceptText">Interactive 3D Puzzle Variations</h2>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'water', label: 'Water Jug Riddle' },
                { id: 'river', label: 'River Crossing' },
                { id: 'bridge', label: 'Bridge Crossing' },
                { id: 'switch', label: 'Switch & Bulb' },
                { id: 'cube', label: 'Cube Net Rotation' },
                { id: 'pattern', label: 'Ascending Numbers' },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActive3DPuzzle(p.id as any)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    active3DPuzzle === p.id
                      ? 'bg-conceptPrimary text-white shadow-sm'
                      : 'bg-white text-conceptText hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Render Active Puzzle */}
          {active3DPuzzle === 'water' && <WaterJugPuzzle />}
          {active3DPuzzle === 'river' && <RiverCrossingPuzzle />}
          {active3DPuzzle === 'bridge' && <BridgeCrossingPuzzle />}
          {active3DPuzzle === 'switch' && <SwitchBulbPuzzle />}
          {active3DPuzzle === 'cube' && <CubeRotationPuzzle />}
          {active3DPuzzle === 'pattern' && <NumberPatternPuzzle />}
        </div>
      ) : (
        /* Mode 2: Dynamic Category Quiz Studio with Unlimited Practice */
        <CategoryQuizStudio category={selectedCategory} />
      )}
    </div>
  );
};
