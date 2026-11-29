import React, { useState, useEffect } from 'react';
import { AIPuzzleQuestion, PuzzleCategory, DifficultyLevel } from '../../types/puzzles';
import { useProgress } from '../../context/ProgressContext';
import { generateQuizBatchAPI } from '../../services/apiClient';
import {
  Sparkles,
  Trophy,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  TrendingUp,
  Brain,
  Lightbulb,
  Loader2,
  HelpCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CategoryQuizStudioProps {
  category: PuzzleCategory;
}

export const CategoryQuizStudio: React.FC<CategoryQuizStudioProps> = ({ category }) => {
  const { recordAttempt, recordQuizCompletion, analytics } = useProgress();

  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [questions, setQuestions] = useState<AIPuzzleQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [totalTimeSpent, setTotalTimeSpent] = useState<number>(0);
  const [showHint, setShowHint] = useState(false);

  // Load fresh quiz batch
  const loadNewQuizBatch = async (diff = difficulty) => {
    setIsLoading(true);
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsCompleted(false);
    setShowHint(false);

    try {
      const batch = await generateQuizBatchAPI(
        category,
        diff,
        analytics.completedQuestionIds,
        4
      );
      setQuestions(batch);
      setStartTime(Date.now());
    } catch (err) {
      console.warn('Failed to fetch quiz batch:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNewQuizBatch(difficulty);
  }, [category, difficulty]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-card-lg p-10 shadow-soft border border-white/60 flex flex-col items-center justify-center text-center space-y-3">
        <Loader2 className="w-8 h-8 text-conceptPrimary animate-spin" />
        <h3 className="font-bold text-base text-conceptText">
          Synthesizing New {category.replace('_', ' ')} Challenges...
        </h3>
        <p className="text-xs text-conceptText-muted">
          Filtering completed question history to guarantee brand-new scenarios.
        </p>
      </div>
    );
  }

  if (questions.length === 0) {
    return null;
  }

  const currentQ = questions[currentIdx];

  const handleSelectOption = (opt: string) => {
    if (isAnswered) return;
    setSelectedOption(opt);
    setIsAnswered(true);

    const isCorrect = opt === currentQ.correctAnswer;
    if (isCorrect) setScore((prev) => prev + 1);

    recordAttempt({
      puzzleId: currentQ.id,
      category: currentQ.category,
      difficulty: currentQ.difficulty,
      isCorrect,
      solvingTimeSeconds: Math.round((Date.now() - startTime) / 1000),
      movesCount: 1,
      hintsUsed: showHint ? 1 : 0,
      mistakeDetails: isCorrect ? undefined : `Selected: ${opt}`,
    });
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowHint(false);
      setStartTime(Date.now());
    } else {
      const finalScore = score + (selectedOption === currentQ.correctAnswer ? 1 : 0);
      const elapsed = Math.round((Date.now() - startTime) / 1000);
      setTotalTimeSpent(elapsed);
      setIsCompleted(true);

      const percentage = Math.round((finalScore / questions.length) * 100);
      if (percentage >= 75) confetti({ particleCount: 90, spread: 70 });

      recordQuizCompletion({
        category,
        difficulty,
        score: finalScore,
        totalQuestions: questions.length,
        percentage,
      });
    }
  };

  return (
    <div className="bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-white/60 space-y-5 animate-fade-in">
      {/* Quiz Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-conceptPrimary/10 text-conceptPrimary">
              Continuous Dynamic Quiz
            </span>
            <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-conceptBg text-conceptText">
              {difficulty}
            </span>
          </div>
          <h3 className="text-lg font-bold text-conceptText mt-1 capitalize">
            {category.replace('_', ' ')} Challenge Set
          </h3>
        </div>

        {/* Difficulty Selector */}
        <div className="flex items-center space-x-1 p-1 bg-conceptBg rounded-full border border-gray-200">
          {(['easy', 'medium', 'hard'] as DifficultyLevel[]).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setDifficulty(lvl)}
              className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-all ${
                difficulty === lvl
                  ? 'bg-conceptPrimary text-white shadow-sm'
                  : 'text-conceptText-muted hover:text-conceptText'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {!isCompleted ? (
        /* Active Question Display */
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-conceptText-muted font-medium">
            <span>
              Question <span className="font-bold text-conceptPrimary">{currentIdx + 1}</span> of{' '}
              {questions.length}
            </span>
            <span>
              Current Score: <span className="font-bold text-conceptSuccess">{score}</span>
            </span>
          </div>

          <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-conceptPrimary h-full transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
            />
          </div>

          <h4 className="font-bold text-sm md:text-base text-conceptText leading-relaxed pt-2">
            {currentQ.question}
          </h4>

          {/* Options */}
          {currentQ.options && (
            <div className="space-y-2.5 pt-2">
              {currentQ.options.map((opt, i) => {
                const isSelected = selectedOption === opt;
                const isCorrect = opt === currentQ.correctAnswer;

                let style = 'bg-white border-gray-200 text-conceptText hover:border-conceptPrimary';
                if (isAnswered) {
                  if (isCorrect) style = 'bg-conceptSuccess-light border-conceptSuccess text-conceptSuccess font-bold shadow-xs';
                  else if (isSelected) style = 'bg-conceptDanger-light border-conceptDanger text-conceptDanger font-bold';
                  else style = 'bg-gray-50 border-gray-100 opacity-50';
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleSelectOption(opt)}
                    disabled={isAnswered}
                    className={`w-full p-3.5 rounded-card text-left text-xs md:text-sm transition-all border flex items-center justify-between ${style}`}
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
            <div className="p-4 bg-conceptBg rounded-card border border-gray-200 text-xs text-conceptText space-y-1.5 animate-fade-in leading-relaxed">
              <p>
                <span className="font-bold text-conceptPrimary">Explanation: </span>
                {currentQ.explanation}
              </p>
              <p className="text-[11px] text-conceptText-muted">
                <span className="font-bold text-conceptText">Expected Reasoning: </span>
                {currentQ.expectedReasoning}
              </p>
            </div>
          )}

          {/* Controls Footer */}
          <div className="flex items-center justify-between pt-3">
            <button
              onClick={() => setShowHint(!showHint)}
              className="flex items-center space-x-1.5 text-xs text-conceptPrimary font-bold hover:underline"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
            </button>

            <button
              onClick={handleNext}
              disabled={!isAnswered}
              className="flex items-center space-x-1.5 px-6 py-2.5 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all disabled:opacity-40"
            >
              <span>{currentIdx < questions.length - 1 ? 'Next Question' : 'Complete Quiz'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {showHint && currentQ.hints && (
            <div className="p-3 bg-conceptAccent/10 rounded-xl text-xs text-conceptText border border-conceptAccent/20">
              {currentQ.hints[0]}
            </div>
          )}
        </div>
      ) : (
        /* Completion & Performance Screen */
        <div className="text-center py-6 space-y-5 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-conceptSuccess/15 text-conceptSuccess flex items-center justify-center mx-auto shadow-xs">
            <Trophy className="w-8 h-8" />
          </div>

          <div>
            <h3 className="text-2xl font-black text-conceptText">Category Set Complete!</h3>
            <p className="text-xs md:text-sm text-conceptText-muted mt-1">
              Here is your verified performance breakdown for this {category.replace('_', ' ')} session:
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="p-3 bg-conceptBg rounded-2xl">
              <span className="text-[10px] uppercase font-bold text-conceptText-muted block">Score</span>
              <span className="text-xl font-bold font-mono text-conceptPrimary">
                {score} / {questions.length}
              </span>
            </div>
            <div className="p-3 bg-conceptBg rounded-2xl">
              <span className="text-[10px] uppercase font-bold text-conceptText-muted block">Accuracy</span>
              <span className="text-xl font-bold font-mono text-conceptSuccess">
                {Math.round((score / questions.length) * 100)}%
              </span>
            </div>
            <div className="p-3 bg-conceptBg rounded-2xl">
              <span className="text-[10px] uppercase font-bold text-conceptText-muted block">Difficulty</span>
              <span className="text-base font-bold capitalize text-conceptText mt-0.5 block">
                {difficulty}
              </span>
            </div>
          </div>

          {/* Unlimited Practice & Next Actions */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => loadNewQuizBatch(difficulty)}
              className="flex items-center space-x-2 px-6 py-2.5 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate New Quiz (Fresh Questions)</span>
            </button>

            <button
              onClick={() => {
                setDifficulty(difficulty === 'easy' ? 'medium' : 'hard');
                loadNewQuizBatch(difficulty === 'easy' ? 'medium' : 'hard');
              }}
              className="flex items-center space-x-1.5 px-5 py-2.5 rounded-full bg-conceptAccent/20 hover:bg-conceptAccent/30 text-conceptText text-xs font-semibold transition-all"
            >
              <TrendingUp className="w-4 h-4 text-conceptPrimary" />
              <span>Increase Difficulty</span>
            </button>

            <button
              onClick={() => {
                setCurrentIdx(0);
                setSelectedOption(null);
                setIsAnswered(false);
                setScore(0);
                setIsCompleted(false);
              }}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-full bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Practice Again</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
