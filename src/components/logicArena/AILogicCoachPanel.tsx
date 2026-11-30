import React, { useState } from 'react';
import { Sparkles, HelpCircle, Lightbulb, AlertTriangle, Loader2, ExternalLink } from 'lucide-react';
import { exploreConceptAPI, ConceptExplanation } from '../../services/apiClient';
import { ArenaDifficulty } from '../../services/logicArena/logicArenaCatalog';
import { useProgress } from '../../context/ProgressContext';

interface AILogicCoachPanelProps {
  gameTitle: string;
  activePrompt: string;
  coachTopic: string;
  difficulty: ArenaDifficulty;
  localHints?: string[];
  onHintUsed?: () => void;
}

export const AILogicCoachPanel: React.FC<AILogicCoachPanelProps> = ({
  gameTitle,
  activePrompt,
  coachTopic,
  difficulty,
  localHints = [],
  onHintUsed,
}) => {
  const { recordAIChatEntry } = useProgress();
  const [hintStep, setHintStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [coachData, setCoachData] = useState<{
    concept: ConceptExplanation;
    provider: string;
    model?: string;
    grounded?: boolean;
    groundingSources?: Array<{ title: string; url: string }>;
  } | null>(null);

  const handleRevealHint = () => {
    setHintStep((s) => Math.min(localHints.length, s + 1));
    onHintUsed?.();
  };

  const handleAskAICoach = async () => {
    setLoading(true);
    setAiError(null);
    onHintUsed?.();
    const mappedLevel =
      difficulty === 'advanced' ? 'beginner' : difficulty === 'expert' ? 'intermediate' : 'advanced';
    try {
      const res = await exploreConceptAPI(
        `Logic Coach guidance for "${gameTitle}": ${coachTopic}. Current challenge context (provide strategic method & formula without spoiling the final numeric/letter answer): ${activePrompt}`,
        mappedLevel
      );
      setCoachData(res);
      void recordAIChatEntry({
        contextEnv: 'logic_coach',
        question: `[${gameTitle}] ${coachTopic}`,
        answerSummary: res.concept.simpleExplanation || res.concept.answer || res.concept.summary || 'Coach advice',
        conceptTitle: res.concept.topic || res.concept.title || coachTopic,
        difficultyLevel: mappedLevel,
      });
    } catch (err: any) {
      setAiError(err?.message || 'Unable to reach AI Logic Coach endpoint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-indigo-200/80 shadow-soft p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
              AI Logic Coach • Groq Live
            </h4>
            <p className="text-[11px] text-slate-500 font-medium">
              Non-spoilers deduction method, trap alerts & core principle for {gameTitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {localHints.length > 0 && hintStep < localHints.length && (
            <button
              type="button"
              onClick={handleRevealHint}
              className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Step Hint ({hintStep}/{localHints.length})
            </button>
          )}
          <button
            type="button"
            onClick={handleAskAICoach}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <HelpCircle className="w-3.5 h-3.5" />}
            {loading ? 'Analyzing Puzzle...' : 'Ask AI Coach'}
          </button>
        </div>
      </div>

      {hintStep > 0 && localHints.length > 0 && (
        <div className="space-y-1.5">
          {localHints.slice(0, hintStep).map((h, i) => (
            <div
              key={i}
              className="text-xs bg-amber-50/90 border border-amber-200 text-amber-900 rounded-xl px-3 py-2 flex items-start gap-2"
            >
              <span className="font-black text-amber-700">Hint {i + 1}:</span>
              <span>{h}</span>
            </div>
          ))}
        </div>
      )}

      {aiError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <div>
            <p className="font-bold">AI Logic Coach Error</p>
            <p>{aiError}</p>
          </div>
        </div>
      )}

      {coachData && (
        <div className="rounded-xl bg-gradient-to-br from-slate-50 to-indigo-50/50 border border-indigo-200 p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-indigo-900">
              Strategy Method: {coachData.concept.topic || coachData.concept.title}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[10px]">
              {coachData.model || coachData.provider}
              {coachData.grounded ? ' • Web Grounded' : ''}
            </span>
          </div>

          <p className="text-slate-700 leading-relaxed">{coachData.concept.simpleExplanation}</p>

          {coachData.concept.equations && coachData.concept.equations.length > 0 && (
            <div className="bg-white rounded-lg border border-indigo-100 px-3 py-2">
              <p className="text-[10px] font-bold text-indigo-600 uppercase">Key Reasoning Formula</p>
              <p className="font-mono font-bold text-slate-900 mt-0.5">
                {coachData.concept.equations[0].formula}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                {coachData.concept.equations[0].plainEnglish}
              </p>
            </div>
          )}

          {coachData.concept.importantConcepts && coachData.concept.importantConcepts.length > 0 && (
            <div className="bg-amber-50/70 rounded-lg border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
              <span className="font-bold">{coachData.concept.importantConcepts[0].title}: </span>
              {coachData.concept.importantConcepts[0].explanation}
            </div>
          )}

          {coachData.groundingSources && coachData.groundingSources.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {coachData.groundingSources.slice(0, 3).map((src, idx) => (
                <a
                  key={idx}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] text-blue-700 hover:underline"
                >
                  {src.title}
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
