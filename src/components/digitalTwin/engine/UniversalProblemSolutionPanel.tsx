import React, { useState, useMemo, useEffect } from 'react';
import {
  AlertTriangle,
  HelpCircle,
  Users,
  Wrench,
  ShieldCheck,
  Play,
  CheckCircle2,
  X,
  ArrowRight,
  Info,
  Sparkles,
  Search,
  Compass,
  Cpu,
  BookOpen,
  Layers,
  TrendingUp,
  RotateCcw,
} from 'lucide-react';
import {
  RealWorldProblemSpec,
  getProblemsForEnvironment,
  getSixPartSolution,
  searchProblemsInEnvironment,
} from '../../../services/simulationEngines/universalProblemSolutionRegistry';
import {
  TWIN_KNOWLEDGE_BUNDLES,
  TwinComponentSpec,
} from '../../../services/simulationEngines/domainComponentsRegistry';
import { InspectableTwinObject, TwinEnvironmentId } from '../../../types/digitalTwin';

type UnderstandTab = 'explore' | 'components' | 'problems' | 'simulate' | 'solution' | 'learn';

interface UniversalProblemSolutionPanelProps {
  environmentId: TwinEnvironmentId;
  currentEventId: string;
  onSelectEvent: (eventId: string) => void;
  appliedSolutions: string[];
  onApplySolution: (solutionId: string) => void;
  onOpenHumanImpact?: () => void;
  onInspectObject?: (obj: InspectableTwinObject) => void;
}

export const UniversalProblemSolutionPanel: React.FC<UniversalProblemSolutionPanelProps> = ({
  environmentId,
  currentEventId,
  onSelectEvent,
  appliedSolutions,
  onApplySolution,
  onOpenHumanImpact,
  onInspectObject,
}) => {
  const [activeTab, setActiveTab] = useState<UnderstandTab>('problems');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProblem, setActiveProblem] = useState<RealWorldProblemSpec | null>(null);
  const [selectedComp, setSelectedComp] = useState<TwinComponentSpec | null>(null);
  const [learnLevel, setLearnLevel] = useState<'beginner' | 'advanced'>('beginner');

  const allProblems = useMemo(() => getProblemsForEnvironment(environmentId), [environmentId]);
  const bundle = useMemo(() => TWIN_KNOWLEDGE_BUNDLES[environmentId], [environmentId]);

  const filteredProblems = useMemo(() => {
    return searchProblemsInEnvironment(environmentId, searchQuery);
  }, [environmentId, searchQuery]);

  // Reset selected items cleanly when switching environments
  useEffect(() => {
    setSearchQuery('');
    setActiveProblem(allProblems[0] || null);
    setSelectedComp(bundle?.components[0] || null);
  }, [environmentId, allProblems, bundle]);

  // Sync active problem when user changes event dropdown or scenario
  useEffect(() => {
    if (currentEventId && currentEventId !== 'normal') {
      const match = allProblems.find((p) => p.eventId === currentEventId);
      if (match) {
        setActiveProblem(match);
      }
    }
  }, [currentEventId, allProblems]);

  const handleChooseProblem = (problem: RealWorldProblemSpec, jumpToSimulate = false) => {
    setActiveProblem(problem);
    if (problem.eventId && problem.eventId !== currentEventId) {
      onSelectEvent(problem.eventId);
    }
    if (jumpToSimulate) {
      setActiveTab('simulate');
    }
  };

  const handleInspectComponent = (comp: TwinComponentSpec) => {
    setSelectedComp(comp);
    if (onInspectObject) {
      onInspectObject({
        id: comp.id,
        name: comp.name,
        category: comp.category,
        status: 'operational',
        description: `${comp.purpose} ${comp.engineeringFunction}`,
        specifications: {
          Purpose: comp.purpose,
          Material: comp.material,
          'Engineering Function': comp.engineeringFunction,
        },
      });
    }
  };

  const sixPart = activeProblem ? getSixPartSolution(activeProblem) : null;
  const isEventTriggered = Boolean(activeProblem && currentEventId === activeProblem.eventId);
  const isSolved = Boolean(activeProblem && appliedSolutions.includes(activeProblem.solutionId));

  const tabs: Array<{ id: UnderstandTab; num: string; label: string; icon: React.ReactNode }> = [
    { id: 'explore', num: '1', label: 'EXPLORE', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'components', num: '2', label: 'COMPONENTS', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'problems', num: '3', label: 'PROBLEMS', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
    { id: 'simulate', num: '4', label: 'SIMULATE', icon: <Play className="w-3.5 h-3.5" /> },
    { id: 'solution', num: '5', label: 'SOLUTION', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'learn', num: '6', label: 'LEARN', icon: <BookOpen className="w-3.5 h-3.5" /> },
  ];

  const defaultSteps = activeProblem
    ? activeProblem.stepByStep && activeProblem.stepByStep.length > 0
      ? activeProblem.stepByStep
      : [
          `Detect anomaly via live telemetry sensors on the affected subsystem.`,
          `Isolate faulted component safely to stop cascade propagation.`,
          `Deploy engineering mitigation: ${activeProblem.howCanWeSolveIt}`,
          `Verify improved equilibrium and system recovery in 3D.`,
        ]
    : [];

  return (
    <section
      aria-label="Understand The Problem"
      className="bg-white/95 backdrop-blur-md rounded-card-lg border border-slate-200/90 shadow-soft p-4 md:p-5 space-y-4"
    >
      {/* Panel Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white flex items-center justify-center shadow-md shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm md:text-base font-black tracking-wide uppercase text-slate-900">
              UNDERSTAND THE PROBLEM
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Explore components, trigger real-world failures in 3D, apply engineering solutions, and master the science.
            </p>
          </div>
        </div>

        {/* 6 Interactive Sections Pill Bar */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/90 p-1 rounded-2xl border border-slate-200/70">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all inline-flex items-center space-x-1.5 ${
                  active
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                }`}
              >
                {tab.icon}
                <span>
                  {tab.num}. {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: EXPLORE */}
      {activeTab === 'explore' && (
        <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/70 to-indigo-50/50 border border-blue-200/70 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Compass className="w-4 h-4 text-blue-600" />
              <span>Free 3D World Exploration Mode</span>
            </h3>
            {currentEventId !== 'normal' && (
              <button
                onClick={() => onSelectEvent('normal')}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Normal Condition</span>
              </button>
            )}
          </div>
          <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
            {bundle?.exploreOverview ||
              'Drag to orbit 360°, scroll to zoom smoothly, and click any 3D infrastructure object or human character inside the scene to inspect real-time physical mechanics.'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-1">
            <div className="p-3 rounded-xl bg-white border border-blue-100">
              <p className="font-bold text-blue-700">Orbit &amp; Smooth Zoom</p>
              <p className="text-slate-600 mt-0.5">Drag to rotate around the scene, scroll wheel or pinch to zoom into machinery and characters.</p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-blue-100">
              <p className="font-bold text-indigo-700">Clickable Hotspots</p>
              <p className="text-slate-600 mt-0.5">Click any 3D structure or jump to Tab 2 (COMPONENTS) to read materials and purpose.</p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-blue-100">
              <p className="font-bold text-emerald-700">Interior &amp; Underground</p>
              <p className="text-slate-600 mt-0.5">Use the control bar above the canvas to toggle Interior Cutaways and Underground utilities.</p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: COMPONENTS */}
      {activeTab === 'components' && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {(bundle?.components || []).map((comp) => {
              const isSelected = selectedComp?.id === comp.id;
              return (
                <button
                  key={comp.id}
                  onClick={() => handleInspectComponent(comp)}
                  className={`text-left p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-500/20'
                      : 'bg-slate-50/70 hover:bg-white border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        {comp.category}
                      </span>
                      <h4 className="text-xs font-extrabold text-slate-900 mt-0.5">{comp.name}</h4>
                    </div>
                    <Cpu className="w-4 h-4 text-blue-500 shrink-0" />
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-2">{comp.purpose}</p>
                </button>
              );
            })}
          </div>

          {selectedComp && (
            <div className="p-4 rounded-2xl bg-slate-900 text-white grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  Selected Component &amp; Purpose
                </p>
                <p className="font-extrabold text-sm mt-1">{selectedComp.name}</p>
                <p className="text-slate-300 mt-1 leading-relaxed">{selectedComp.purpose}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                  Materials &amp; Construction
                </p>
                <p className="text-slate-200 mt-1.5 leading-relaxed">{selectedComp.material}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Engineering Function
                </p>
                <p className="text-slate-200 mt-1.5 leading-relaxed">
                  {selectedComp.engineeringFunction}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 3: PROBLEMS (With Search + Full 7-Part Standard Format) */}
      {activeTab === 'problems' && (
        <div className="space-y-4 animate-fade-in">
          {/* Problem Selector + Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {filteredProblems.map((prob) => {
                const isActive = activeProblem?.id === prob.id;
                const probSolved = appliedSolutions.includes(prob.solutionId);
                return (
                  <button
                    key={prob.id}
                    onClick={() => handleChooseProblem(prob)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 border ${
                      isActive
                        ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                        : probSolved
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span>{prob.icon}</span>
                    <span>{prob.title}</span>
                    {probSolved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter scenarios..."
                className="w-full pl-8 pr-7 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 7-Part Standard Explanation Format */}
          {activeProblem && sixPart && (
            <div className="p-4 md:p-5 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl p-2 rounded-xl bg-white border border-slate-200 shadow-2xs">
                    {activeProblem.icon}
                  </span>
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-700">
                      {activeProblem.category}
                    </span>
                    <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                      {activeProblem.title}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleChooseProblem(activeProblem, true)}
                    className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm inline-flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Simulate Problem in 3D</span>
                  </button>
                  <button
                    onClick={() => {
                      if (!isSolved) onApplySolution(activeProblem.solutionId);
                      setActiveTab('solution');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm inline-flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isSolved ? 'View Active Solution' : 'Apply Visual Solution'}</span>
                  </button>
                </div>
              </div>

              {/* PROBLEM / CAUSE / WHAT HAPPENS NEXT */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-rose-200/70 space-y-1">
                  <p className="text-[11px] font-black uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" /> PROBLEM
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {activeProblem.whatIsTheProblem}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-amber-200/70 space-y-1">
                  <p className="text-[11px] font-black uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5" /> CAUSE
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {activeProblem.whyDoesItHappen}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-indigo-200/70 space-y-1">
                  <p className="text-[11px] font-black uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> WHAT HAPPENS NEXT
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {activeProblem.whatHappensInRealLife}
                  </p>
                </div>
              </div>

              {/* SOLUTION / STEP-BY-STEP / RESULT / REAL-LIFE EXAMPLE */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <p className="text-[11px] font-black uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" /> SOLUTION
                  </p>
                  <p className="text-xs text-slate-800 font-semibold leading-relaxed">
                    {sixPart.recommendedSolution}
                  </p>
                  <p className="text-[11px] font-black uppercase tracking-wider text-emerald-700 pt-1">
                    STEP-BY-STEP RESPONSE
                  </p>
                  <ol className="space-y-1 text-xs text-slate-700 list-decimal list-inside">
                    {defaultSteps.map((step, idx) => (
                      <li key={idx} className="leading-snug">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5">
                    <p className="text-[11px] font-black uppercase tracking-wider text-cyan-700 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5" /> RESULT (BEFORE VS AFTER)
                    </p>
                    <p className="text-xs text-rose-700 font-mono bg-rose-50 px-2.5 py-1.5 rounded-lg">
                      <strong>Before:</strong> {activeProblem.beforeVsAfter.before}
                    </p>
                    <p className="text-xs text-emerald-700 font-mono bg-emerald-50 px-2.5 py-1.5 rounded-lg">
                      <strong>After Solution:</strong> {activeProblem.beforeVsAfter.after}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1">
                    <p className="text-[11px] font-black uppercase tracking-wider text-blue-700">
                      REAL-LIFE EXAMPLE
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {activeProblem.realLifeExample ||
                        `Municipal and industrial operators apply this exact engineering architecture worldwide to protect public safety and continuity.`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Affected Human Characters Strip */}
              {activeProblem.whoIsAffected.length > 0 && (
                <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <Users className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>
                      <strong>Affected People:</strong>{' '}
                      {activeProblem.whoIsAffected.map((c) => `${c.name} (${c.role})`).join(', ')}
                    </span>
                  </div>
                  {onOpenHumanImpact && (
                    <button
                      onClick={onOpenHumanImpact}
                      className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Inspect 3D Characters</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: SIMULATE */}
      {activeTab === 'simulate' && activeProblem && (
        <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-700">
                Live 3D Failure Simulation
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                {activeProblem.icon} {activeProblem.title}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSelectEvent(activeProblem.eventId)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm ${
                  isEventTriggered
                    ? 'bg-rose-700 text-white'
                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isEventTriggered ? 'Failure Active in 3D Scene' : 'Trigger Failure in 3D'}</span>
              </button>
              <button
                onClick={() => {
                  if (!isSolved) onApplySolution(activeProblem.solutionId);
                  setActiveTab('solution');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm"
              >
                <span>Proceed to Solution</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-white border border-rose-200">
              <p className="font-bold text-rose-700 uppercase tracking-wider text-[10px]">
                What Is Happening Visually in 3D
              </p>
              <p className="text-slate-700 mt-1 leading-relaxed">{activeProblem.whatHappensInRealLife}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-amber-200">
              <p className="font-bold text-amber-700 uppercase tracking-wider text-[10px]">
                Affected Subsystem &amp; Sensor Telemetry
              </p>
              <p className="text-slate-700 mt-1 font-mono">{activeProblem.beforeVsAfter.before}</p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: SOLUTION */}
      {activeTab === 'solution' && activeProblem && sixPart && (
        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                Visual Problem Resolution
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                Solution for: {activeProblem.title}
              </h3>
            </div>
            <button
              onClick={() => onApplySolution(activeProblem.solutionId)}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md transition-all ${
                isSolved
                  ? 'bg-slate-800 hover:bg-slate-900 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSolved ? 'Solution Active in 3D (Click to Toggle)' : 'Apply & Animate Solution in 3D'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-white border border-emerald-200 space-y-2">
              <p className="font-bold text-emerald-700 uppercase tracking-wider text-[10px]">
                Engineering Upgrade &amp; What Changes in 3D
              </p>
              <p className="text-slate-800 font-semibold leading-relaxed">
                {sixPart.recommendedSolution}
              </p>
              <p className="text-slate-600 italic">{activeProblem.simulationAction}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-emerald-200 space-y-1.5">
              <p className="font-bold text-emerald-700 uppercase tracking-wider text-[10px]">
                Step-by-Step Resolution &amp; Result
              </p>
              <ol className="space-y-1 text-slate-700 list-decimal list-inside">
                {defaultSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              <p className="font-mono text-emerald-700 bg-emerald-50 p-2 rounded-lg mt-2">
                <strong>Improved Result:</strong> {activeProblem.beforeVsAfter.after}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 6: LEARN */}
      {activeTab === 'learn' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span>Science &amp; Engineering Behind the World</span>
            </h3>
            <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                onClick={() => setLearnLevel('beginner')}
                className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                  learnLevel === 'beginner' ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                Beginner Friendly
              </button>
              <button
                onClick={() => setLearnLevel('advanced')}
                className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                  learnLevel === 'advanced' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                }`}
              >
                Advanced Engineering
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(bundle?.learnTopics || []).map((topic, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/40 border border-slate-200 space-y-2.5"
              >
                <h4 className="text-sm font-extrabold text-slate-900">{topic.title}</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {learnLevel === 'beginner' ? topic.beginnerExplanation : topic.advancedEngineering}
                </p>
                <div className="p-3 rounded-xl bg-slate-900 text-white space-y-1">
                  <p className="font-mono text-xs font-bold text-cyan-300">{topic.equation}</p>
                  <p className="text-[11px] text-slate-300">{topic.equationMeaning}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
