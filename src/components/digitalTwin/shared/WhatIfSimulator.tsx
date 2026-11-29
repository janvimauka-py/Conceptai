import React, { useState } from 'react';
import { WhatIfScenarioOption, TwinEnvironmentId } from '../../../types/digitalTwin';
import {
  CITY_WHAT_IF_SCENARIOS,
  FACTORY_WHAT_IF_SCENARIOS,
  DATACENTER_WHAT_IF_SCENARIOS,
} from '../../../services/simulationEngines/whatIfAndMissions';
import { HelpCircle, ArrowRight, CheckCircle2, RotateCcw, AlertTriangle, Layers } from 'lucide-react';

interface WhatIfSimulatorProps {
  environment: TwinEnvironmentId;
  onApplyChanges: (changes: Record<string, any>) => void;
  onReset: () => void;
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({
  environment,
  onApplyChanges,
  onReset,
}) => {
  const scenarios: WhatIfScenarioOption[] =
    environment === 'smart_city'
      ? CITY_WHAT_IF_SCENARIOS
      : environment === 'smart_factory'
      ? FACTORY_WHAT_IF_SCENARIOS
      : DATACENTER_WHAT_IF_SCENARIOS;

  const [selectedScenario, setSelectedScenario] = useState<WhatIfScenarioOption>(scenarios[0]);
  const [isSimulated, setIsSimulated] = useState(false);

  const handleRunWhatIf = () => {
    onApplyChanges(selectedScenario.parameterChanges);
    setIsSimulated(true);
  };

  const handleResetWhatIf = () => {
    onReset();
    setIsSimulated(false);
  };

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
        <div>
          <div className="flex items-center space-x-2">
            <HelpCircle className="w-5 h-5 text-cyan-600" />
            <h3 className="font-bold text-base text-conceptText">What-If Experimental Sandbox</h3>
          </div>
          <p className="text-xs text-conceptText-muted mt-0.5">
            Test engineering hypotheses, trigger cascade perturbations, and analyze multi-system responses.
          </p>
        </div>

        {isSimulated && (
          <button
            onClick={handleResetWhatIf}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-conceptText transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Baseline</span>
          </button>
        )}
      </div>

      {/* Scenario Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {scenarios.map((sc) => {
          const isSelected = selectedScenario.id === sc.id;
          return (
            <button
              key={sc.id}
              onClick={() => {
                setSelectedScenario(sc);
                setIsSimulated(false);
              }}
              className={`p-4 rounded-2xl text-left transition-all border ${
                isSelected
                  ? 'bg-cyan-50/60 border-cyan-500 shadow-xs ring-1 ring-cyan-500'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <h4 className="font-bold text-xs text-conceptText mb-1">{sc.title}</h4>
              <p className="text-[11px] text-conceptText-muted line-clamp-2 leading-relaxed">
                {sc.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Step-by-Step System Cascade Analysis */}
      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
            Cascade Impact Breakdown
          </span>
          <button
            onClick={handleRunWhatIf}
            className="flex items-center space-x-2 px-5 py-2 rounded-full bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow-md transition-all active:scale-95"
          >
            <span>Simulate Hypothesis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* 1. Student's Selected Change */}
          <div className="p-3.5 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
              1. Perturbation Input
            </span>
            <h5 className="font-bold text-xs text-conceptText">{selectedScenario.title}</h5>
            <p className="text-[11px] text-conceptText-muted mt-1 leading-relaxed">
              {selectedScenario.description}
            </p>
          </div>

          {/* 2. Visual 3D System Response */}
          <div className="p-3.5 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
              2. 3D Visual Response
            </span>
            <p className="text-xs text-conceptText leading-relaxed">
              {selectedScenario.expectedVisualImpact}
            </p>
          </div>

          {/* 3. Affected Connected Components */}
          <div className="p-3.5 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
              3. Connected Subsystems
            </span>
            <div className="flex flex-wrap gap-1 mt-1">
              {selectedScenario.affectedComponents.map((comp, i) => (
                <span
                  key={i}
                  className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                >
                  {comp}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Engineering Solution Recommendation */}
        {isSimulated && (
          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 animate-fade-in space-y-1">
            <span className="text-xs font-bold uppercase text-emerald-800 flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Recommended Engineering Mitigation</span>
            </span>
            <p className="text-xs text-emerald-900 leading-relaxed pt-1">
              {selectedScenario.recommendedSolution}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
