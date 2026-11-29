import React from 'react';
import { DataCenterState } from '../../../types/digitalTwin';
import { DATACENTER_SCENARIOS, INITIAL_DATACENTER_STATE } from '../../../services/simulationEngines/dataCenterSimulationEngine';
import {
  RotateCcw,
  Sliders,
  AlertTriangle,
  Server,
  Snowflake,
  Zap,
} from 'lucide-react';

interface DataCenterControlsProps {
  state: DataCenterState;
  onChangeState: (updater: (prev: DataCenterState) => DataCenterState) => void;
}

export const DataCenterControls: React.FC<DataCenterControlsProps> = ({ state, onChangeState }) => {
  return (
    <div className="bg-white rounded-card p-5 shadow-soft border border-white/60 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center space-x-2">
          <Sliders className="w-4 h-4 text-cyan-600" />
          <h3 className="font-bold text-sm text-conceptText">Compute & Thermal Controls</h3>
        </div>
        <button
          onClick={() => onChangeState(() => INITIAL_DATACENTER_STATE)}
          className="flex items-center space-x-1 text-xs text-conceptText-muted hover:text-conceptText transition-colors"
          title="Reset Simulation"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Center</span>
        </button>
      </div>

      {/* Sliders: Workload & CRAC Cooling Capacity */}
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-conceptText flex items-center space-x-1.5">
              <Server className="w-3.5 h-3.5 text-cyan-600" />
              <span>Compute Workload (CPU / GPU)</span>
            </span>
            <span className="font-mono font-bold text-cyan-600">{state.serverWorkloadPercent}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={state.serverWorkloadPercent}
            onChange={(e) =>
              onChangeState((prev) => ({ ...prev, serverWorkloadPercent: parseInt(e.target.value) }))
            }
            className="w-full h-1.5 accent-cyan-600 bg-gray-200 rounded-lg cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-conceptText flex items-center space-x-1.5">
              <Snowflake className="w-3.5 h-3.5 text-cyan-600" />
              <span>CRAC Chiller Cooling Capacity</span>
            </span>
            <span className="font-mono font-bold text-cyan-600">{state.cracCoolingCapacityKW} kW</span>
          </div>
          <input
            type="range"
            min="20"
            max="150"
            value={state.cracCoolingCapacityKW}
            onChange={(e) =>
              onChangeState((prev) => ({ ...prev, cracCoolingCapacityKW: parseInt(e.target.value) }))
            }
            className="w-full h-1.5 accent-cyan-600 bg-gray-200 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* 5 Data Center Scenarios */}
      <div>
        <label className="text-[11px] font-bold text-conceptText uppercase tracking-wider flex items-center space-x-1 mb-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
          <span>Hyperscale Failure Scenarios</span>
        </label>
        <div className="space-y-1.5">
          {DATACENTER_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              onClick={() => onChangeState((prev) => sc.apply(prev))}
              className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold transition-all border flex items-center justify-between ${
                state.activeScenario === sc.id
                  ? 'bg-amber-50 border-amber-300 text-amber-800 ring-1 ring-amber-400'
                  : 'bg-conceptBg text-conceptText border-gray-200 hover:border-gray-300'
              }`}
            >
              <span>{sc.name}</span>
              {state.activeScenario === sc.id && (
                <span className="text-[10px] font-bold uppercase text-amber-700">Active</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
