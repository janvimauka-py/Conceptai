import React, { useState } from 'react';
import { PuzzleCategory, AIPuzzleQuestion } from '../types/puzzles';
import { BridgeCrossingPuzzle } from '../components/logicArena/BridgeCrossingPuzzle';
import { WaterJugPuzzle } from '../components/logicArena/WaterJugPuzzle';
import { SwitchBulbPuzzle } from '../components/logicArena/SwitchBulbPuzzle';
import { CubeRotationPuzzle } from '../components/logicArena/CubeRotationPuzzle';
import { NumberPatternPuzzle } from '../components/logicArena/NumberPatternPuzzle';
import { generateQuestionAPI } from '../services/apiClient';
import { useProgress } from '../context/ProgressContext';
import {
  Brain,
  Hash,
  Boxes,
  HelpCircle,
  Code2,
  Calculator,
  Sparkles,
  Loader2,
  CheckCircle2,
  XCircle,
  Lightbulb,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const LogicArenaPage: React.FC = () => {
  const { recordAttempt, analytics } = useProgress();
  const [selectedCategory, setSelectedCategory] = useState<PuzzleCategory>('logical_puzzles');
  const [active3DPuzzle, setActive3DPuzzle] = useState<'bridge' | 'water' | 'switch' | 'cube' | 'pattern'>('bridge');

  // AI Generated Question State
  const [generatedQuestion, setGeneratedQuestion] = useState<AIPuzzleQuestion | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState<boolean>(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [historyIds, setHistoryIds] = useState<string[]>([]);
  const [showAIHint, setShowAIHint] = useState<boolean>(false);

  const categories: Array<{ id: PuzzleCategory; label: string; icon: React.ReactNode; desc: string }> = [
    { id: 'logical_puzzles', label: 'Logical Puzzles', icon: <Boxes className="w-4 h-4" />, desc: 'River crossings, thermal switches, state machines' },
    { id: 'number_patterns', label: 'Number Patterns', icon: <Hash className="w-4 h-4" />, desc: 'Sequences, missing numbers, mathematical logic' },
    { id: 'spatial_reasoning', label: 'Spatial Reasoning', icon: <Boxes className="w-4 h-4" />, desc: '3D cube rotation, net folding, mirror symmetries' },
    { id: 'algorithmic_thinking', label: 'Algorithmic Thinking', icon: <Code2 className="w-4 h-4" />, desc: 'Recursion trees, state complexity, loop invariants' },
    { id: 'mathematical_logic', label: 'Mathematical Logic', icon: <Calculator className="w-4 h-4" />, desc: 'Probability, clocks, quantitative deduction' },
    { id: 'verbal_reasoning', label: 'Verbal Reasoning', icon: <Brain className="w-4 h-4" />, desc: 'Syllogisms, blood relations, deductive conclusions' },
  ];

  const handleGenerateAIQuestion = async () => {
    setIsLoadingAI(true);
    setSelectedOption(null);
    setIsAnswered(false);
    setShowAIHint(false);

    // Adaptive difficulty based on user's category accuracy
    const catStats = analytics.categoryStats[selectedCategory];
    let diff: 'easy' | 'medium' | 'hard' = 'medium';
    if (catStats && catStats.attempted > 2) {
      const acc = catStats.correct / catStats.attempted;
      if (acc > 0.8) diff = 'hard';
      else if (acc < 0.4) diff = 'easy';
    }

    try {
      const q = await generateQuestionAPI(selectedCategory, diff, historyIds);
      setGeneratedQuestion(q);
      setHistoryIds((prev) => [...prev, q.id]);
    } catch (err) {
      console.warn('AI question generation error:', err);
    } finally {
      setIsLoadingAI(false);
    }
  };

  const handleSelectAIOption = (opt: string) => {
    if (isAnswered || !generatedQuestion) return;
    setSelectedOption(opt);
    setIsAnswered(true);

    const isCorrect = opt === generatedQuestion.correctAnswer;
    if (isCorrect) confetti({ particleCount: 60, spread: 60 });

    recordAttempt({
      puzzleId: generatedQuestion.id,
      category: generatedQuestion.category,
      difficulty: generatedQuestion.difficulty,
      isCorrect,
      solvingTimeSeconds: 25,
      movesCount: 1,
      hintsUsed: showAIHint ? 1 : 0,
      mistakeDetails: isCorrect ? undefined : `Selected: ${opt}`,
    });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Page Header */}
      <div className="bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-white/60">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-conceptPrimary/10 text-conceptPrimary text-xs font-bold tracking-wide mb-2">
              <Brain className="w-3.5 h-3.5" />
              <span>Logic Arena</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-conceptText">
              Interactive Reasoning Playground
            </h1>
            <p className="text-xs md:text-sm text-conceptText-muted mt-1 max-w-2xl">
              Solve dynamic physical simulations, 3D spatial rotations, and AI-generated aptitude puzzles.
              Every puzzle uses deterministic mechanics — no static guessing.
            </p>
          </div>

          <button
            onClick={handleGenerateAIQuestion}
            disabled={isLoadingAI}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all active:scale-95 disabled:opacity-50"
          >
            {isLoadingAI ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>Generate Original AI Puzzle</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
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

      {/* AI Generated Question Section (if triggered) */}
      {generatedQuestion && (
        <div className="bg-white rounded-card-lg p-6 shadow-soft border-2 border-conceptPrimary/30 animate-fade-in space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-conceptPrimary" />
              <h3 className="font-bold text-sm text-conceptText">Grok Generated Reasoning Challenge</h3>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-conceptBg text-conceptPrimary">
                {generatedQuestion.category.replace('_', ' ')}
              </span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-conceptSecondary/20 text-conceptText">
                {generatedQuestion.difficulty}
              </span>
            </div>
          </div>

          <p className="font-bold text-sm text-conceptText leading-relaxed">
            {generatedQuestion.question}
          </p>

          {/* Options */}
          {generatedQuestion.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {generatedQuestion.options.map((opt, i) => {
                const isSelected = selectedOption === opt;
                const isCorrect = opt === generatedQuestion.correctAnswer;

                let style = 'bg-white border-gray-200 text-conceptText hover:border-conceptPrimary';
                if (isAnswered) {
                  if (isCorrect) style = 'bg-conceptSuccess-light border-conceptSuccess text-conceptSuccess font-bold';
                  else if (isSelected) style = 'bg-conceptDanger-light border-conceptDanger text-conceptDanger font-bold';
                  else style = 'bg-gray-50 border-gray-100 opacity-50';
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleSelectAIOption(opt)}
                    disabled={isAnswered}
                    className={`p-3 rounded-card text-left text-xs transition-all border flex items-center justify-between ${style}`}
                  >
                    <span>{opt}</span>
                    {isAnswered && isCorrect && <CheckCircle2 className="w-4 h-4 text-conceptSuccess" />}
                    {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-conceptDanger" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Explanation Post-Answer */}
          {isAnswered && (
            <div className="p-4 bg-conceptBg rounded-card border border-gray-200 text-xs text-conceptText space-y-2 animate-fade-in leading-relaxed">
              <p>
                <span className="font-bold text-conceptPrimary">Detailed Explanation: </span>
                {generatedQuestion.explanation}
              </p>
              <p className="text-[11px] text-conceptText-muted">
                <span className="font-bold text-conceptText">Expected Reasoning: </span>
                {generatedQuestion.expectedReasoning}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setShowAIHint(!showAIHint)}
              className="flex items-center space-x-1.5 text-xs text-conceptPrimary font-bold hover:underline"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{showAIHint ? 'Hide Hint' : 'Show Hint'}</span>
            </button>

            <button
              onClick={handleGenerateAIQuestion}
              className="px-4 py-1.5 rounded-full bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all"
            >
              Next AI Question
            </button>
          </div>

          {showAIHint && generatedQuestion.hints && (
            <div className="p-3 bg-conceptAccent/10 rounded-xl text-xs text-conceptText border border-conceptAccent/20">
              {generatedQuestion.hints[0]}
            </div>
          )}
        </div>
      )}

      {/* Featured 3D Interactive Puzzles Switcher */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-conceptText">Featured 3D Interactive Puzzles</h2>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'bridge', label: 'Bridge Crossing' },
              { id: 'water', label: 'Water Jug' },
              { id: 'switch', label: 'Switch & Bulb' },
              { id: 'cube', label: 'Cube Rotation' },
              { id: 'pattern', label: 'Number Pattern' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setActive3DPuzzle(p.id as any)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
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

        {/* Render Selected 3D Puzzle */}
        {active3DPuzzle === 'bridge' && <BridgeCrossingPuzzle />}
        {active3DPuzzle === 'water' && <WaterJugPuzzle />}
        {active3DPuzzle === 'switch' && <SwitchBulbPuzzle />}
        {active3DPuzzle === 'cube' && <CubeRotationPuzzle />}
        {active3DPuzzle === 'pattern' && <NumberPatternPuzzle />}
      </div>
    </div>
  );
};
