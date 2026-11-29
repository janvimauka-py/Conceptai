import React, { useState } from 'react';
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
} from 'lucide-react';
import {
  RealWorldProblemSpec,
  getProblemsForEnvironment,
} from '../../../services/simulationEngines/universalProblemSolutionRegistry';
import { TwinEnvironmentId } from '../../../types/digitalTwin';

interface UniversalProblemSolutionPanelProps {
  environmentId: TwinEnvironmentId;
  currentEventId: string;
  onSelectEvent: (eventId: string) => void;
  appliedSolutions: string[];
  onApplySolution: (solutionId: string) => void;
  onOpenHumanImpact?: () => void;
}

export const UniversalProblemSolutionPanel: React.FC<UniversalProblemSolutionPanelProps> = ({
  environmentId,
  currentEventId,
  onSelectEvent,
  appliedSolutions,
  onApplySolution,
  onOpenHumanImpact,
}) => {
  const problems = getProblemsForEnvironment(environmentId);
  const [activeProblem, setActiveProblem] = useState<RealWorldProblemSpec | null>(null);
  const [isSolutionSimulated, setIsSolutionSimulated] = useState(false);

  const handleOpenProblem = (problem: RealWorldProblemSpec) => {
    setActiveProblem(problem);
    setIsSolutionSimulated(appliedSolutions.includes(problem.solutionId));
    // Automatically select the event in 3D scene if not already selected
    if (problem.eventId && problem.eventId !== currentEventId) {
      onSelectEvent(problem.eventId);
    }
  };

  const handleSimulateSolution = (problem: RealWorldProblemSpec) => {
    onApplySolution(problem.solutionId);
    setIsSolutionSimulated(true);
  };

  return (
    <div className="bg-white rounded-card border border-slate-200/90 shadow-soft p-3.5 space-y-3">
      {/* Compact Problem Selector Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
              Real-World Problems
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              Click any scenario to inspect causes, human impact, and simulate solutions in 3D
            </p>
          </div>
        </div>

        {/* Clickable Problem Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {problems.map((prob) => {
            const isActive = currentEventId === prob.eventId || activeProblem?.id === prob.id;
            const isSolved = appliedSolutions.includes(prob.solutionId);
            return (
              <button
                key={prob.id}
                onClick={() => handleOpenProblem(prob)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 border shadow-2xs ${
                  isActive
                    ? 'bg-rose-600 text-white border-rose-700 ring-2 ring-rose-500/30'
                    : isSolved
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span>{prob.icon}</span>
                <span className="truncate max-w-[180px]">{prob.title}</span>
                {isSolved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Expanded Interactive 7-Part Explanation Modal / Drawer */}
      {activeProblem && (
        <div className="mt-4 pt-4 border-t border-slate-200 animate-fade-in space-y-5 bg-gradient-to-b from-slate-50/50 to-white p-4 rounded-2xl border">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center space-x-3">
              <span className="text-2xl p-2 rounded-xl bg-white shadow-soft border border-slate-200">
                {activeProblem.icon}
              </span>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-700">
                    {activeProblem.category}
                  </span>
                  {appliedSolutions.includes(activeProblem.solutionId) && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 flex items-center space-x-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Solution Active in 3D</span>
                    </span>
                  )}
                </div>
                <h2 className="text-base md:text-lg font-extrabold text-slate-900 mt-1">
                  {activeProblem.title}
                </h2>
              </div>
            </div>

            <button
              onClick={() => setActiveProblem(null)}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 7-Part Core Explanation Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. WHAT IS THE PROBLEM? */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
              <div className="flex items-center space-x-2 text-rose-600 font-bold text-xs uppercase tracking-wider">
                <Info className="w-4 h-4" />
                <span>1. What is the Problem?</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                {activeProblem.whatIsTheProblem}
              </p>
            </div>

            {/* 2. WHY DOES IT HAPPEN? */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
              <div className="flex items-center space-x-2 text-amber-600 font-bold text-xs uppercase tracking-wider">
                <HelpCircle className="w-4 h-4" />
                <span>2. Why Does It Happen?</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {activeProblem.whyDoesItHappen}
              </p>
            </div>

            {/* 3. WHAT HAPPENS IN REAL LIFE? */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
              <div className="flex items-center space-x-2 text-indigo-600 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>3. What Happens in Real Life?</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {activeProblem.whatHappensInRealLife}
              </p>
            </div>

            {/* 4. WHO IS AFFECTED? (Relevant Human Characters) */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-blue-600 font-bold text-xs uppercase tracking-wider">
                  <Users className="w-4 h-4" />
                  <span>4. Who is Affected?</span>
                </div>
                {onOpenHumanImpact && (
                  <button
                    onClick={onOpenHumanImpact}
                    className="text-[10px] font-bold text-blue-600 hover:underline"
                  >
                    Open 3D Human View →
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {activeProblem.whoIsAffected.map((char, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] space-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{char.name}</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-blue-100 text-blue-700 uppercase">
                        {char.role}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{char.impactDescription}</p>
                    <p className="text-emerald-700 text-[10px] font-medium italic">
                      Response: {char.staffResponse}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. HOW CAN WE SOLVE IT? */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
              <div className="flex items-center space-x-2 text-emerald-600 font-bold text-xs uppercase tracking-wider">
                <Wrench className="w-4 h-4" />
                <span>5. How Can We Solve It?</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {activeProblem.howCanWeSolveIt}
              </p>
            </div>

            {/* 6. PREVENTION */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
              <div className="flex items-center space-x-2 text-sky-600 font-bold text-xs uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>6. Prevention for the Future</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {activeProblem.prevention}
              </p>
            </div>
          </div>

          {/* 7. SIMULATE SOLUTION & BEFORE / AFTER DIFFERENCE */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white space-y-3 shadow-soft-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500 text-white">
                    7. Interactive Simulation Action
                  </span>
                </div>
                <h4 className="text-sm md:text-base font-extrabold mt-1">
                  {appliedSolutions.includes(activeProblem.solutionId)
                    ? 'Solution Successfully Active in 3D Environment'
                    : 'Ready to Simulate Engineering Solution'}
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  {activeProblem.simulationAction}
                </p>
              </div>

              <button
                onClick={() => handleSimulateSolution(activeProblem)}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm flex items-center space-x-2 transition-all shadow-md self-start sm:self-auto ${
                  appliedSolutions.includes(activeProblem.solutionId)
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-white ring-2 ring-emerald-300/40'
                }`}
              >
                {appliedSolutions.includes(activeProblem.solutionId) ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Solution Applied (Re-Simulate)</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Simulate Solution in 3D</span>
                  </>
                )}
              </button>
            </div>

            {/* Before vs After Telemetry Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-700/80">
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-rose-500/30 text-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-rose-400 block">
                  Before Solution (During Failure)
                </span>
                <p className="text-slate-300 text-xs font-mono">{activeProblem.beforeVsAfter.before}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-emerald-500/30 text-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-400 block">
                  After Solution (Mitigated In 3D)
                </span>
                <p className="text-slate-200 text-xs font-mono">{activeProblem.beforeVsAfter.after}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
