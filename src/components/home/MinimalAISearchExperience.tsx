import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  Atom,
  Cpu,
  Zap,
  Shield,
  Droplets,
  Gauge,
  Heart,
  Layers,
  ArrowRight,
  ExternalLink,
  HelpCircle,
  AlertCircle,
  Activity,
  Bot,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import { exploreConceptAPI, ConceptExplanation } from '../../services/apiClient';
import { InteractiveConcept3DViewer } from './InteractiveConcept3DViewer';
import { NavTab } from '../common/Navbar';
import { TwinEnvironmentId } from '../../types/digitalTwin';

interface MinimalAISearchExperienceProps {
  onNavigate: (tab: NavTab) => void;
  onSelectConceptPrompt: (prompt: string, envId?: TwinEnvironmentId) => void;
}

const SAMPLE_CONCEPTS = [
  'How does a nuclear power plant work?',
  'Explain quantum computing.',
  'How does rainfall affect a city?',
  'How does an electric vehicle work?',
  'Explain black holes.',
  'How does the human heart function?',
];

function getConceptIcon(iconName?: string) {
  switch (iconName?.toLowerCase()) {
    case 'atom':
      return <Atom className="w-5 h-5 text-sky-500" />;
    case 'cpu':
      return <Cpu className="w-5 h-5 text-indigo-500" />;
    case 'zap':
      return <Zap className="w-5 h-5 text-amber-500" />;
    case 'shield':
      return <Shield className="w-5 h-5 text-emerald-500" />;
    case 'droplets':
      return <Droplets className="w-5 h-5 text-blue-500" />;
    case 'gauge':
      return <Gauge className="w-5 h-5 text-violet-500" />;
    case 'heart':
      return <Heart className="w-5 h-5 text-rose-500" />;
    case 'activity':
      return <Activity className="w-5 h-5 text-rose-500" />;
    default:
      return <Layers className="w-5 h-5 text-blue-500" />;
  }
}

export const MinimalAISearchExperience: React.FC<MinimalAISearchExperienceProps> = ({
  onNavigate,
  onSelectConceptPrompt,
}) => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<ConceptExplanation | null>(null);
  const [provider, setProvider] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (searchTerm: string) => {
    const term = searchTerm.trim();
    if (!term) return;

    setQuery(term);
    setIsLoading(true);
    setError(null);
    setLoadingStep(1);

    const stepInterval = setInterval(() => {
      setLoadingStep((s) => (s < 3 ? s + 1 : 1));
    }, 900);

    try {
      const response = await exploreConceptAPI(term);
      clearInterval(stepInterval);
      if (response && response.concept) {
        setResult(response.concept);
        setProvider(response.provider || 'gemini');
      } else {
        throw new Error('Unable to generate explanation. Please try again.');
      }
    } catch (err: any) {
      clearInterval(stepInterval);
      setError(err?.message || 'Error communicating with AI service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 space-y-10 animate-fade-in">
      {/* 1. Header & AI Search Hero */}
      <div className="text-center space-y-4">
        {/* Animated AI Icon with Pulsing Halo */}
        <div className="inline-flex items-center justify-center p-3 rounded-full bg-gradient-to-tr from-blue-500/20 via-sky-400/20 to-indigo-500/20 ring-1 ring-blue-400/40 shadow-glow-primary animate-pulse">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 via-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
            <Sparkles className="w-6 h-6 animate-spin-slow" />
          </div>
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900">
          Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">ConceptAI</span>
        </h1>
        <p className="text-sm md:text-base text-slate-600 max-w-xl mx-auto font-medium">
          Ask anything or explore any concept in physics, engineering, computer science, and urban infrastructure.
        </p>

        {/* The One Minimal Search Bar */}
        <form onSubmit={handleSubmit} className="pt-2 max-w-2xl mx-auto">
          <div className="relative flex items-center shadow-soft-xl rounded-2xl bg-white border border-slate-200/90 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all p-1.5">
            <div className="pl-3.5 pr-2 text-slate-400">
              <Search className="w-5 h-5 text-blue-500" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything or explore any concept..."
              className="w-full py-2.5 px-2 bg-transparent text-slate-900 placeholder:text-slate-400 text-sm md:text-base font-medium outline-none"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-xs md:text-sm flex items-center space-x-1.5 transition-all shadow-sm"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Thinking...</span>
                </>
              ) : (
                <>
                  <span>Explore</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Suggestion Pills */}
        <div className="pt-2 flex flex-wrap justify-center items-center gap-2 max-w-2xl mx-auto">
          <span className="text-xs font-semibold text-slate-400">Try:</span>
          {SAMPLE_CONCEPTS.map((concept, i) => (
            <button
              key={i}
              onClick={() => handleSearch(concept)}
              disabled={isLoading}
              className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200/80 transition-colors"
            >
              {concept}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Loading Animation Panel */}
      {isLoading && (
        <div className="bg-white rounded-3xl p-8 shadow-soft border border-slate-200/90 text-center space-y-4 animate-fade-in max-w-2xl mx-auto">
          <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
            <Bot className="w-7 h-7 text-blue-600 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {loadingStep === 1 && 'Consulting Gemini Neural Reasoning Engine...'}
              {loadingStep === 2 && 'Deconstructing physical invariants & engineering systems...'}
              {loadingStep >= 3 && 'Synthesizing interactive diagrams & 3D visualization...'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Generating rigorous scientific explanation</p>
          </div>
          <div className="w-48 h-1.5 bg-slate-100 rounded-full mx-auto overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full animate-pulse w-3/4" />
          </div>
        </div>
      )}

      {/* 3. Error Alert */}
      {error && !isLoading && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start space-x-3 text-rose-800 max-w-2xl mx-auto">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <p className="font-bold">Generation Notice</p>
            <p className="mt-0.5">{error}</p>
          </div>
          <button
            onClick={() => handleSearch(query)}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs flex items-center space-x-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* 4. AI-Generated Explanation Panel */}
      {result && !isLoading && (
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-soft-xl border border-slate-200/90 space-y-8 animate-fade-in">
          {/* Header */}
          <div className="border-b border-slate-100 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-blue-100 text-blue-700">
                  Concept Breakdown
                </span>
                <span className="text-[11px] font-mono text-slate-400 uppercase">
                  Engine: {provider}
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1.5">
                {result.topic}
              </h2>
            </div>
          </div>

          {/* 1. Simple Explanation */}
          <div className="bg-gradient-to-r from-blue-50/70 via-sky-50/40 to-slate-50 p-5 rounded-2xl border border-blue-100/80">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Simple Explanation</span>
            </h3>
            <p className="text-sm md:text-base text-slate-800 leading-relaxed font-medium">
              {result.simpleExplanation}
            </p>
          </div>

          {/* 2. Important Concepts */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Important Concepts & Mechanics
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {result.importantConcepts.map((concept, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-blue-200 transition-colors space-y-1.5"
                >
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 rounded-lg bg-white shadow-xs">
                      {getConceptIcon(concept.icon)}
                    </div>
                    <h4 className="text-xs md:text-sm font-bold text-slate-900">{concept.title}</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pl-8">
                    {concept.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Real-World Applications */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Real-World Applications
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {result.realWorldApplications.map((app, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-slate-50/50 border border-slate-200/60 space-y-1"
                >
                  <h4 className="text-xs font-bold text-blue-900 flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                    <span>{app.title}</span>
                  </h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{app.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Relevant Diagrams or Visual Explanations */}
          {result.diagram && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Visual Architecture & Energy Flow
              </h3>
              <div className="p-4 rounded-2xl bg-slate-950 text-slate-200 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800 pb-2">
                  <span className="text-sky-400 font-bold">{result.diagram.title}</span>
                  <span className="text-[10px] uppercase">{result.diagram.type}</span>
                </div>
                {/* Structured Diagram View */}
                <div className="py-2 overflow-x-auto">
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                    {result.diagram.content
                      .split(/-->|-.->|\n/)
                      .map((step, idx) => {
                        const cleanStep = step.replace(/graph (LR|TD)|subgraph.*|end|\[|\]|\(|\)|\|.*\|/g, '').trim();
                        if (!cleanStep || cleanStep.length < 2) return null;
                        return (
                          <div key={idx} className="flex items-center space-x-2 my-1">
                            <span className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[11px] shadow-xs">
                              {cleanStep}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                          </div>
                        );
                      })}
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 italic pt-1 border-t border-slate-800/80">
                  {result.diagram.caption}
                </p>
              </div>
            </div>
          )}

          {/* 5. Interactive 3D Visualization */}
          {result.interactive3DConcept && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  <span>Interactive 3D Simulation</span>
                </h3>
                <span className="text-[11px] text-slate-400 font-medium">
                  {result.interactive3DConcept.title}
                </span>
              </div>

              {/* 3D Canvas */}
              <InteractiveConcept3DViewer
                modelType={result.interactive3DConcept.modelType}
                title={result.interactive3DConcept.title}
              />

              <p className="text-xs text-slate-600 italic">
                {result.interactive3DConcept.description}
              </p>

              {/* Matched Digital Twin CTA */}
              {result.matchedEnvironment && (
                <div className="mt-3 p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-blue-900 flex items-center space-x-1.5">
                      <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                      <span>Explore in Simulation Universe: {result.matchedEnvironment.name}</span>
                    </h4>
                    <p className="text-xs text-blue-800/80 mt-0.5">
                      {result.matchedEnvironment.relevance}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onSelectConceptPrompt(
                        result.topic,
                        result.matchedEnvironment?.id as TwinEnvironmentId
                      );
                      onNavigate('digital_twin_lab');
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-sm whitespace-nowrap self-start sm:self-auto"
                  >
                    <span>Launch 3D Twin</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 6. Follow-up Questions */}
          {result.followUpQuestions && result.followUpQuestions.length > 0 && (
            <div className="border-t border-slate-100 pt-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                <span>Conversational Follow-Up Questions</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.followUpQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleSearch(q)}
                    className="text-left px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 border border-slate-200 transition-colors flex items-center space-x-1.5"
                  >
                    <span>{q}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-blue-600" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};