import React, { useState, useEffect } from 'react';
import { QuizQuestion } from '../../types/storyboard';
import { X, CheckCircle2, XCircle, Trophy, ArrowRight, RotateCcw } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import confetti from 'canvas-confetti';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  conceptTitle: string;
  quizQuestions: QuizQuestion[];
}

export const QuizModal: React.FC<QuizModalProps> = ({
  isOpen,
  onClose,
  conceptTitle,
  quizQuestions,
}) => {
  const { recordAttempt } = useProgress();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Reset when opening
  useEffect(() => {
    if (isOpen) {
      setCurrentIdx(0);
      setSelectedOption(null);
      setIsAnswered(false);
      setScore(0);
      setIsFinished(false);
    }
  }, [isOpen]);

  if (!isOpen || !quizQuestions || quizQuestions.length === 0) return null;

  const currentQ = quizQuestions[currentIdx];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    const isCorrect = idx === currentQ.correctOptionIndex;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    recordAttempt({
      puzzleId: `quiz_${conceptTitle.slice(0, 15)}_${currentIdx}`,
      category: 'algorithmic_thinking',
      difficulty: 'medium',
      isCorrect,
      solvingTimeSeconds: 15,
      movesCount: 1,
      hintsUsed: 0,
      mistakeDetails: isCorrect ? undefined : `Selected option ${idx}: ${currentQ.options[idx]}`,
    });
  };

  const handleNext = () => {
    if (currentIdx < quizQuestions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
      if (score + (selectedOption === currentQ.correctOptionIndex ? 1 : 0) >= quizQuestions.length / 2) {
        confetti({ particleCount: 80, spread: 70 });
      }
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsFinished(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-conceptText/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-card-lg shadow-xl w-full max-w-lg overflow-hidden border border-white/60">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-conceptSuccess/15 text-conceptSuccess">
              Knowledge Check
            </span>
            <h3 className="text-base font-bold text-conceptText mt-1">
              Concept Quiz: {conceptTitle}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isFinished ? (
          <div className="p-5 space-y-4">
            {/* Progress indicator */}
            <div className="flex items-center justify-between text-xs text-conceptText-muted">
              <span>Question {currentIdx + 1} of {quizQuestions.length}</span>
              <span>Score: {score}</span>
            </div>

            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-conceptPrimary h-full transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / quizQuestions.length) * 100}%` }}
              />
            </div>

            {/* Question Text */}
            <h4 className="font-bold text-sm text-conceptText leading-relaxed">
              {currentQ.question}
            </h4>

            {/* Options */}
            <div className="space-y-2">
              {currentQ.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQ.correctOptionIndex;

                let btnStyle = 'border-gray-200 bg-white hover:border-conceptPrimary text-conceptText';
                if (isAnswered) {
                  if (isCorrect) {
                    btnStyle = 'border-conceptSuccess bg-conceptSuccess-light text-conceptSuccess font-bold';
                  } else if (isSelected) {
                    btnStyle = 'border-conceptDanger bg-conceptDanger-light text-conceptDanger font-bold';
                  } else {
                    btnStyle = 'border-gray-100 bg-gray-50 opacity-50 text-conceptText';
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleSelect(idx)}
                    disabled={isAnswered}
                    className={`w-full p-3 rounded-card text-left text-xs transition-all border flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{option}</span>
                    {isAnswered && isCorrect && <CheckCircle2 className="w-4 h-4 text-conceptSuccess" />}
                    {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-conceptDanger" />}
                  </button>
                );
              })}
            </div>

            {/* Explanation card after answered */}
            {isAnswered && (
              <div className="p-3 rounded-xl bg-conceptBg border border-gray-200 text-xs text-conceptText animate-fade-in leading-relaxed">
                <span className="font-bold text-conceptPrimary block mb-0.5">Explanation:</span>
                {currentQ.explanation}
              </div>
            )}
          </div>
        ) : (
          /* Finished Screen */
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-conceptSuccess/15 text-conceptSuccess flex items-center justify-center mx-auto">
              <Trophy className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-conceptText">Quiz Completed!</h3>
            <p className="text-sm text-conceptText-muted">
              You scored <span className="font-bold text-conceptPrimary">{score}</span> out of{' '}
              <span className="font-bold">{quizQuestions.length}</span> questions correctly.
            </p>
          </div>
        )}

        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          {!isFinished ? (
            <>
              <div />
              <button
                onClick={handleNext}
                disabled={!isAnswered}
                className="flex items-center space-x-1 px-5 py-2 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all disabled:opacity-40"
              >
                <span>{currentIdx < quizQuestions.length - 1 ? 'Next Question' : 'View Results'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleRestart}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-full bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Quiz</span>
              </button>
              <button
                onClick={onClose}
                className="px-5 py-2 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all"
              >
                Done
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
