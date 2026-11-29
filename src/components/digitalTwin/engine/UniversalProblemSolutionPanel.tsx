import React, { useState, useMemo } from 'react';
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
  Eye,
  EyeOff,
  Cpu,
  TrendingUp,
} from 'lucide-react';
import {
  RealWorldProblemSpec,
  getProblemsForEnvironment,
  getSixPartSolution,
  searchProblemsInEnvironment,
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
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProblem, setActiveProblem] = useState<RealWorldProblemSpec | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  const allProblems = useMemo(() => getProblemsForEnvironment(environmentId), [environmentId]);

  const filteredProblems = useMemo(() => {
    return searchProblemsInEnvironment(environmentId, searchQuery);
  }, [environmentId, searchQuery]);

  // Sync active problem if currentEventId matches
  React.useEffect(() => {
    if (currentEventId && currentEventId !== 'normal') {
      const match = allProblems.find((p) => p.eventId === currentEventId);
      if (match) {
        setActiveProblem(match);
        // Keep solution hidden by default unless solution is already applied
        setShowSolution(appliedSolutions.includes(match.solutionId));
      }
    }
  }, [currentEventId, allProblems, appliedSolutions]);

  const handleOpenProblem = (problem: RealWorldProblemSpec) => {
    setActiveProblem(problem);
    // Solutions strictly hidden by default when a problem opens, unless already applied in 3D
    setShowSolution(appliedSolutions.includes(problem.solutionId));
    if (problem.eventId && problem.eventId !== currentEventId) {
      onSelectEvent(problem.eventId);
    }
  };

  const handleSimulateSolution = (problem: RealWorldProblemSpec) => {
    onApplySolution(problem.solutionId);
    setShowSolution(true);
  };

  const sixPart = activeProblem ? getSixPartSolution(activeProblem) : null;

  return (
    <div className="bg-white rounded-card border border-slate-200/90 shadow-soft p-4 space-y-4">
      {/* 1. Header with One Contextual Problem Search Bar */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                Contextual Problem Search
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Search real-world failures, human impact, and simulate engineering solutions in 3D
              </p>
            </div>
          </div>

          {/* ONE Contextual Problem Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problem: e.g. electricity failure, flooding, overheating, machine breakdown..."
              className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-rose-500 focus:bg-white outline-none font-medium text-slate-800 transition-all placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Clean Contextual Scenario Matching Pills (Filtered by Search Query) */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            {searchQuery ? `Matching Scenarios (${filteredProblems.length}):` : 'Infrastructure Scenarios:'}
          </span>
          {filteredProblems.length === 0 ? (
            <span className="text-xs text-slate-400 italic">
              No matching scenarios found for "{searchQuery}". Try "rain", "power", "grid", or "failure".
            </span>
          ) : (
            filteredProblems.map((prob) => {
              const isActive = activeProblem?.id === prob.id || currentEventId === prob.eventId;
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
                  <span className="truncate max-w-[200px]">{prob.title}</span>
                  {isSolved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Expanded Interactive Problem Inspection with HIDDEN Solutions by default */}
      {activeProblem && sixPart && (
        <div className="pt-4 border-t border-slate-200 animate-fade-in space-y-5 bg-gradient-to-b from-slate-50/50 to-white p-4 md:p-5 rounded-2xl border border-slate-200/80">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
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
                      <span>Mitigated in 3D</span>
                    </span>
                  )}
                </div>
                <h2 className="text-base md:text-lg font-extrabold text-slate-900 mt-0.5">
                  {activeProblem.title}
                </h2>
              </div>
            </div>

            <button
              onClick={() => setActiveProblem(null)}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
              title="Close inspection"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Problem Breakdown (Visible by default) */}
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
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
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

            {/* 4. WHO IS AFFECTED? (Interactive Human Characters) */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-blue-600 font-bold text-xs uppercase tracking-wider">
                  <Users className="w-4 h-4" />
                  <span>4. Who is Affected?</span>
                </div>
                {onOpenHumanImpact && (
                  <button
                    onClick={onOpenHumanImpact}
                    className="text-[10px] font-bold text-blue-600 hover:underline flex items-center space-x-1"
                  >
                    <span>Inspect 3D Characters</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {activeProblem.whoIsAffected.map((char, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] space-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{char.name}</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-blue-100 text-blue-700 uppercase">
                        {char.role}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{char.impactDescription}</p>
                    <p className="text-emerald-700 text-[10px] font-medium italic">
                      Action Response: {char.staffResponse}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Solutions Section (STRICTLY HIDDEN BY DEFAULT UNTIL USER CLICKS 'SHOW SOLUTION') */}
          {!showSolution ? (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-emerald-50 to-blue-50 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div className="space-y-0.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Engineering Solution & Scientific Mitigation</span>
                </h4>
                <p className="text-[11px] text-slate-600 font-medium">
                  Solutions are hidden by default to encourage active reasoning. Click below to reveal the 6-point engineering analysis.
                </p>
              </div>

              <button
                onClick={() => setShowSolution(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md transition-all self-start sm:self-auto shrink-0"
              >
                <Eye className="w-4 h-4" />
                <span>Show Solution</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                <div className="flex items-center space-x-2 text-emerald-700">
                  <Wrench className="w-4 h-4" />
                  <h3 className="text-xs font-black uppercase tracking-wider">
                    Full 6-Point Engineering Solution Analysis
                  </h3>
                </div>
                <button
                  onClick={() => setShowSolution(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-700 flex items-center space-x-1"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Hide Solution</span>
                </button>
              </div>

              {/* 6-Part Structured Solution Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {/* 1. Recommended Solution */}
                <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 shadow-2xs space-y-1">
                  <span className="text-[10px] uppercase font-black tracking-wider text-emerald-800 block">
                    1. Recommended Solution
                  </span>
                  <p className="text-xs text-slate-800 font-medium leading-relaxed">
                    {sixPart.recommendedSolution}
                  </p>
                </div>

                {/* 2. Why It Works */}
                <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 shadow-2xs space-y-1">
                  <span className="text-[10px] uppercase font-black tracking-wider text-blue-800 block">
                    2. Why It Works (Underlying Physics)
                  </span>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {sixPart.whyItWorks}
                  </p>
                </div>

                {/* 3. Equipment Needed */}
                <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-200 shadow-2xs space-y-1">
                  <span className="text-[10px] uppercase font-black tracking-wider text-purple-800 block">
                    3. Equipment Needed
                  </span>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {sixPart.equipmentNeeded}
                  </p>
                </div>

                {/* 4. Expected Improvement */}
                <div className="p-3.5 rounded-xl bg-cyan-50/60 border border-cyan-200 shadow-2xs space-y-1">
                  <span className="text-[10px] uppercase font-black tracking-wider text-cyan-800 block">
                    4. Expected Improvement
                  </span>
                  <p className="text-xs text-slate-800 leading-relaxed font-mono">
                    {sixPart.expectedImprovement}
                  </p>
                </div>

                {/* 5. Limitations & Risks */}
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 shadow-2xs space-y-1">
                  <span className="text-[10px] uppercase font-black tracking-wider text-amber-800 block">
                    5. Limitations & Risks
                  </span>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {sixPart.limitationsAndRisks}
                  </p>
                </div>

                {/* 6. Prevention for the Future */}
                <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-200 shadow-2xs space-y-1">
                  <span className="text-[10px] uppercase font-black tracking-wider text-teal-800 block">
                    6. Prevention for the Future
                  </span>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {sixPart.prevention}
                  </p>
                </div>
              </div>

              {/* 4. Interactive Simulation Action & Before/After Telemetry */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white space-y-3 shadow-soft-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500 text-white">
                        Interactive 3D Mitigation Action
                      </span>
                    </div>
                    <h4 className="text-sm md:text-base font-extrabold mt-1">
                      {appliedSolutions.includes(activeProblem.solutionId)
                        ? 'Solution Successfully Applied & Simulating in 3D'
                        : 'Simulate Solution in 3D Environment'}
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {activeProblem.simulationAction}
                    </p>
                  </div>

                  <button
                    onClick={() => handleSimulateSolution(activeProblem)}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm flex items-center space-x-2 transition-all shadow-md self-start sm:self-auto shrink-0 ${
                      appliedSolutions.includes(activeProblem.solutionId)
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-white ring-2 ring-emerald-300/40'
                    }`}
                  >
                    {appliedSolutions.includes(activeProblem.solutionId) ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Solution Active (Re-Trigger)</span>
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
                      Before Solution (Failure State)
                    </span>
                    <p className="text-slate-300 text-xs font-mono">{activeProblem.beforeVsAfter.before}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-800/80 border border-emerald-500/30 text-xs space-y-1">
                    <span className="text-[10px] uppercase font-bold text-emerald-400 block">
                      After Solution (Mitigated in 3D)
                    </span>
                    <p className="text-slate-200 text-xs font-mono">{activeProblem.beforeVsAfter.after}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
