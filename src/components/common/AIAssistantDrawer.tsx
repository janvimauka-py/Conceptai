import React, { useState, useMemo } from 'react';
import { X, Send, Sparkles, Bot, Loader2, AlertCircle, ShieldCheck, ArrowRight } from 'lucide-react';
import { TwinEnvironmentId } from '../../types/digitalTwin';
import { getEnvironmentMetadata } from '../../services/simulationEngines/environmentsCatalog';
import { exploreConceptAPI, ConceptExplanation } from '../../services/apiClient';
import { useProgress } from '../../context/ProgressContext';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeEnvironment: TwinEnvironmentId | null;
}

const CONTEXTUAL_QUESTIONS: Record<string, string[]> = {
  space_mission: [
    'How does a black hole gravitational lensing work?',
    'What happens when a solar storm hits satellites?',
    'How do astronauts stay safe from space debris?',
  ],
  disaster_management: [
    'What happens during a coastal cyclone?',
    'How do early warning systems and flood barriers protect a city?',
    'How do base-isolated buildings resist earthquakes?',
  ],
  infrastructure_bridge: [
    'Why is a suspension bridge constructed with cables and towers?',
    'How do expansion joints and tuned mass dampers protect bridges?',
    'How do engineers inspect bridge foundations for scour?',
  ],
  earth_climate: [
    'How does the Antarctic ozone hole form?',
    'What is the difference between ozone depletion and climate change?',
    'How do the 5 atmospheric layers protect Earth?',
  ],
  water_management: [
    'What happens if this dam water level rises rapidly?',
    'How does a 9-stage water treatment plant clean water?',
    'How does rooftop rainwater harvesting recharge groundwater?',
  ],
  smart_agriculture: [
    'How do soil moisture and pH sensors improve village crop yield?',
    'How does drip irrigation prevent drought water waste?',
    'How do agricultural drones detect crop stress early?',
  ],
  ocean_port: [
    'How do ship-to-shore gantry cranes and container yards coordinate?',
    'What happens to seaport operations during rough seas?',
    'How do harbour radar and navigation buoys prevent collisions?',
  ],
  railway_network: [
    'How do interlocking signals prevent railway collisions?',
    'How does an overhead catenary pantograph power electric trains?',
    'What happens when a track circuit or signal fails?',
  ],
  airport_hub: [
    'How does Air Traffic Control manage runway spacing in fog?',
    'How do automated baggage handling carousels route luggage?',
    'What causes runway aquaplaning during heavy rainfall?',
  ],
  automotive_ev: [
    'How does regenerative braking recover kinetic energy in an EV?',
    'Why does an EV battery pack need liquid cooling and a BMS?',
    'How do an inverter and traction motor convert DC to AC drive?',
  ],
  data_center: [
    'Why does a hyperscale server hall need hot/cold aisle cooling?',
    'How does data flow from User Request to Database and back?',
    'How do UPS flywheels and backup generators prevent outages?',
  ],
  smart_factory: [
    'How do 6-axis robotic arms and CNC machines coordinate on an assembly line?',
    'What happens during CNC spindle overheating?',
    'How do optical inspection sensors catch manufacturing defects?',
  ],
  default: [
    'How do Digital Twins help engineers prevent infrastructure failures?',
    'Why does a server room need cold-aisle containment?',
    'How does a water treatment plant clean water step by step?',
    'How does an ozone hole form in the stratosphere?',
  ],
};

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  activeEnvironment,
}) => {
  const { aiChatHistory, recordAIChatEntry } = useProgress();
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<ConceptExplanation | null>(null);

  const envMetadata = useMemo(
    () => (activeEnvironment ? getEnvironmentMetadata(activeEnvironment) : null),
    [activeEnvironment]
  );

  const suggestions = useMemo(() => {
    if (activeEnvironment && CONTEXTUAL_QUESTIONS[activeEnvironment]) {
      return CONTEXTUAL_QUESTIONS[activeEnvironment];
    }
    return CONTEXTUAL_QUESTIONS.default;
  }, [activeEnvironment]);

  if (!isOpen) return null;

  const handleAsk = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed) return;

    setQuestion(trimmed);
    setIsLoading(true);
    setError(null);

    try {
      const contextualTopic = envMetadata
        ? `[Context: ${envMetadata.name} (${envMetadata.keyComponents.join(', ')})] ${trimmed}`
        : trimmed;
      const res = await exploreConceptAPI(contextualTopic, 'intermediate');
      setAnswer(res.concept);
      await recordAIChatEntry({
        contextEnv: activeEnvironment || 'general',
        question: trimmed,
        answerSummary: res.concept.simpleExplanation || res.concept.answer || res.concept.summary || 'Concept guidance',
        conceptTitle: res.concept.topic || res.concept.title || trimmed,
        difficultyLevel: 'intermediate',
      });
    } catch (err: any) {
      setError(err?.message || 'Unable to reach ConceptAI service right now. Please retry.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl h-full shadow-2xl border-l border-white flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-200/80 bg-gradient-to-r from-[#EEF3FF] to-[#F3EEFF] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#2563EB] to-[#7C3AED] text-white flex items-center justify-center shadow-md">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                AI Digital Twin Guide
                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                  Groq Live
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                {envMetadata
                  ? `Exploring: ${envMetadata.name}`
                  : 'ConceptAI Context-Aware Engineering Assistant'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close AI Assistant"
            className="p-1.5 rounded-full hover:bg-white/80 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Simulation Provenance Notice */}
          <div className="p-2.5 rounded-xl bg-blue-50/80 border border-blue-200/70 flex items-start space-x-2 text-[11px] text-slate-600">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>
              Answers are tailored to{' '}
              <strong className="text-slate-800">
                {envMetadata ? envMetadata.name : 'your active workspace'}
              </strong>
              . All digital twin measurements and scenarios are educational simulations, not real-time live sensor feeds.
            </span>
          </div>

          {/* Suggested Contextual Prompts */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Suggested Questions {envMetadata ? `for ${envMetadata.name}` : ''}
            </p>
            <div className="flex flex-col gap-1.5">
              {suggestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAsk(q)}
                  disabled={isLoading}
                  className="text-left px-3 py-2 rounded-xl bg-slate-50 hover:bg-blue-50/80 border border-slate-200/80 hover:border-blue-300 text-xs font-semibold text-slate-700 flex items-center justify-between gap-2 transition-all"
                >
                  <span>{q}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center justify-center space-y-2 text-center">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              <p className="text-xs font-bold text-slate-700">
                Analyzing {envMetadata ? envMetadata.name : 'concept'} with ConceptAI...
              </p>
            </div>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start space-x-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold">AI Service Notice</p>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* Answer Card */}
          {answer && !isLoading && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/70 border border-blue-200/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-600 text-white">
                    {answer.subject || 'Engineering Guide'}
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> ConceptAI Explanation
                  </span>
                </div>
                <h4 className="text-sm font-extrabold text-slate-900">{answer.topic || answer.title}</h4>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {answer.simpleExplanation || answer.answer || answer.summary}
                </p>
              </div>

              {answer.detailedExplanation && (
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed space-y-1">
                  <p className="font-bold text-slate-900 text-[11px] uppercase tracking-wider">
                    Scientific &amp; Engineering Mechanism
                  </p>
                  <p className="whitespace-pre-line">{answer.detailedExplanation}</p>
                </div>
              )}

              {answer.equations && answer.equations.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-slate-900 text-white space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                    Key Governing Equation: {answer.equations[0].name}
                  </p>
                  <p className="font-mono text-sm font-bold text-white">
                    {answer.equations[0].formula}
                  </p>
                  <p className="text-[11px] text-slate-300">{answer.equations[0].plainEnglish}</p>
                </div>
              )}

              {answer.importantConcepts && answer.importantConcepts.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Key Infrastructure Principles
                  </p>
                  {answer.importantConcepts.slice(0, 3).map((c, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
                    >
                      <p className="font-bold text-slate-800">{c.title}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">{c.explanation}</p>
                    </div>
                  ))}
                </div>
              )}

              {answer.followUpQuestions && answer.followUpQuestions.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Follow-Up Questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {answer.followUpQuestions.slice(0, 3).map((fq, i) => (
                      <button
                        key={i}
                        onClick={() => handleAsk(fq)}
                        className="text-left px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[11px] font-semibold text-indigo-700 transition-colors"
                      >
                        {fq}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Persistent User Chat History */}
          {aiChatHistory.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-slate-200">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Saved Conversation History ({aiChatHistory.length})
              </p>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {aiChatHistory.slice(0, 8).map((chat) => (
                  <button
                    key={chat.id}
                    type="button"
                    onClick={() => handleAsk(chat.question)}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50/60 border border-slate-200 text-xs space-y-1 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 line-clamp-1">{chat.question}</span>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        {chat.createdAt.split('T')[0]}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 line-clamp-2">{chat.answerSummary}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(question);
          }}
          className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              envMetadata ? `Ask about ${envMetadata.name}...` : 'Ask any science or 3D twin question...'
            }
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 focus:bg-white border border-transparent focus:border-blue-500 outline-none text-xs font-medium text-slate-800"
          />
          <button
            type="submit"
            disabled={isLoading || !question.trim()}
            className="p-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6366F1] text-white shadow-sm hover:opacity-95 disabled:opacity-50 transition-opacity"
            aria-label="Send question"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
