import React from 'react';
import { SmartFactoryState } from '../../../types/digitalTwin';
import { FACTORY_SCENARIOS, INITIAL_FACTORY_STATE } from '../../../services/simulationEngines/factorySimulationEngine';
import {
  Play,
  Pause,
  RotateCcw,
  Sliders,
  AlertTriangle,
  Flame,
  Gauge,
} from 'lucide-react';

interface SmartFactoryControlsProps {
  state: SmartFactoryState;
  onChangeState: (updater: (prev: SmartFactoryState) => SmartFactoryState) => void;
}

export const SmartFactoryControls: React.FC<SmartFactoryControlsProps> = ({ state, onChangeState }) => {
  return (
    <div className="bg-white rounded-card p-5 shadow-soft border border-white/60 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center space-x-2">
          <Sliders className="w-4 h-4 text-cyan-600" />
          <h3 className="font-bold text-sm text-conceptText">Production Line Controls</h3>
        </div>
        <button
          onClick={() => onChangeState(() => INITIAL_FACTORY_STATE)}
          className="flex items-center space-x-1 text-xs text-conceptText-muted hover:text-conceptText transition-colors"
          title="Reset Simulation"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Factory</span>
        </button>
      </div>

      {/* Start / Stop Master Switch */}
      <button
        onClick={() => onChangeState((prev) => ({ ...prev, isRunning: !prev.isRunning }))}
        className={`w-full py-3 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center space-x-2 active:scale-95 ${
          state.isRunning
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : 'bg-emerald-500 hover:bg-emerald-600 text-white'
        }`}
      >
        {state.isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        <span>{state.isRunning ? 'Emergency Stop Production Line' : 'Start Automated Production Line'}</span>
      </button>

      {/* Sliders: Conveyor & Robotic Arm Frequency */}
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-conceptText">Conveyor Line Velocity</span>
            <span className="font-mono font-bold text-cyan-600">{state.conveyorSpeedMps} m/s</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="2.8"
            step="0.1"
            value={state.conveyorSpeedMps}
            onChange={(e) =>
              onChangeState((prev) => ({ ...prev, conveyorSpeedMps: parseFloat(e.target.value) }))
            }
            className="w-full h-1.5 accent-cyan-600 bg-gray-200 rounded-lg cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-conceptText">Robotic Arm Cadence</span>
            <span className="font-mono font-bold text-cyan-600">{state.robotArmCycleHz} Hz</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="2.5"
            step="0.1"
            value={state.robotArmCycleHz}
            onChange={(e) =>
              onChangeState((prev) => ({ ...prev, robotArmCycleHz: parseFloat(e.target.value) }))
            }
            className="w-full h-1.5 accent-cyan-600 bg-gray-200 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* 5 Factory Scenarios */}
      <div>
        <label className="text-[11px] font-bold text-conceptText uppercase tracking-wider flex items-center space-x-1 mb-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
          <span>Industrial Incident Scenarios</span>
        </label>
        <div className="space-y-1.5">
          {FACTORY_SCENARIOS.map((sc) => (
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
