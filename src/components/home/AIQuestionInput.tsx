import React, { useState } from 'react';
import { Sparkles, Search, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { validateQuestion, generateStoryboardAPI } from '../../services/apiClient';
import { useLearning } from '../../context/LearningContext';

interface AIQuestionInputProps {
  onStoryboardReady: () => void;
}

export const AIQuestionInput: React.FC<AIQuestionInputProps> = ({ onStoryboardReady }) => {
  const {
    visualStyle,
    explanationLevel,
    setPendingStoryboard,
    setShowConfirmModal,
    isGenerating,
    setIsGenerating,
  } = useLearning();

  const [question, setQuestion] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const sampleQuestions = [
    'How does recursion work?',
    'Why do we use binary search?',
    'How does a neural network learn?',
    'What happens when we enter a URL in a browser?',
    'Why does deadlock occur?',
    'How does a compiler work?',
    'How can I solve this number pattern?',
  ];

  const handleSubmit = async (e?: React.FormEvent, customQ?: string) => {
    if (e) e.preventDefault();
    const query = customQ || question;
    if (!query || query.trim().length === 0) return;

    setValidationError(null);
    setIsGenerating(true);

    try {
      // Step 1: Validate educational relevance
      const valResult = await validateQuestion(query);
      if (!valResult.valid) {
        setValidationError(
          valResult.message ||
            'ConceptAI only accepts educational, logical, mathematical, and computer science queries.'
        );
        setIsGenerating(false);
        return;
      }

      // Step 2: Request structured storyboard from backend
      const storyboard = await generateStoryboardAPI(query, visualStyle, explanationLevel);

      // Step 3: Present to user in Confirm Steps popup before final rendering
      setPendingStoryboard(storyboard);
      setShowConfirmModal(true);
      onStoryboardReady();
    } catch (err: any) {
      setValidationError(err.message || 'Failed to generate 3D storyboard. Please retry.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full bg-gradient-to-br from-white via-white to-conceptPrimary/5 rounded-card-lg p-6 md:p-10 shadow-soft border border-white/80 relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-conceptPrimary/10 rounded-full blur-2xl pointer-events-none" />

      <div className="max-w-3xl mx-auto text-center space-y-3 mb-6">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-conceptPrimary/10 text-conceptPrimary text-xs font-bold tracking-wide">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive 3D Generative Engine</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-conceptText tracking-tight">
          Welcome to <span className="text-conceptPrimary">ConceptAI</span>
        </h1>
        <p className="text-sm md:text-base text-conceptText-muted font-medium max-w-xl mx-auto">
          Train your brain. Understand complex concepts.
        </p>
      </div>

      {/* Main Search Input Form */}
      <form onSubmit={(e) => handleSubmit(e)} className="max-w-2xl mx-auto space-y-3">
        <div className="relative flex items-center bg-white rounded-2xl shadow-soft-lg border-2 border-conceptPrimary/30 focus-within:border-conceptPrimary transition-all p-2">
          <Search className="w-5 h-5 text-conceptText-muted ml-3 flex-shrink-0" />
          <input
            type="text"
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder="Ask a logical or technical question..."
            disabled={isGenerating}
            className="w-full px-3 py-2 text-xs md:text-sm text-conceptText placeholder-conceptText-muted outline-none bg-transparent"
          />
          <button
            type="submit"
            disabled={isGenerating || !question.trim()}
            className="flex items-center space-x-2 px-5 py-3 rounded-xl bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 flex-shrink-0"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">Generating...</span>
              </>
            ) : (
              <>
                <span>Generate 3D Explanation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {/* Validation Warning */}
        {validationError && (
          <div className="p-3 bg-conceptDanger-light text-conceptDanger text-xs rounded-xl flex items-center space-x-2 animate-fade-in border border-conceptDanger/20">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Curated Question Quick Pills */}
        <div className="pt-2">
          <span className="text-[11px] font-bold text-conceptText-muted uppercase tracking-wider block mb-2">
            Try Exploring:
          </span>
          <div className="flex flex-wrap gap-2">
            {sampleQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setQuestion(q);
                  handleSubmit(undefined, q);
                }}
                disabled={isGenerating}
                className="text-xs px-3 py-1.5 rounded-full bg-white hover:bg-conceptPrimary/10 hover:text-conceptPrimary hover:border-conceptPrimary/30 text-conceptText border border-gray-200/80 shadow-xs transition-all"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
};
