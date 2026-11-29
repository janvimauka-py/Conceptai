import React from 'react';
import { SmartCityState, CityWeather, TrafficSignalState } from '../../../types/digitalTwin';
import { CITY_SCENARIOS, INITIAL_CITY_STATE } from '../../../services/simulationEngines/citySimulationEngine';
import {
  Sun,
  CloudRain,
  Flame,
  Moon,
  RotateCcw,
  Sliders,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';

interface SmartCityControlsProps {
  state: SmartCityState;
  onChangeState: (updater: (prev: SmartCityState) => SmartCityState) => void;
}

export const SmartCityControls: React.FC<SmartCityControlsProps> = ({ state, onChangeState }) => {
  const weathers: Array<{ id: CityWeather; label: string; icon: React.ReactNode }> = [
    { id: 'sunny', label: 'Sunny', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'rainy', label: 'Rain', icon: <CloudRain className="w-3.5 h-3.5" /> },
    { id: 'heatwave', label: 'Heatwave', icon: <Flame className="w-3.5 h-3.5" /> },
    { id: 'night', label: 'Night', icon: <Moon className="w-3.5 h-3.5" /> },
  ];

  const signals: Array<{ id: TrafficSignalState; label: string; color: string }> = [
    { id: 'green', label: 'Green', color: 'bg-emerald-500 text-white' },
    { id: 'yellow', label: 'Yellow', color: 'bg-amber-400 text-black' },
    { id: 'red', label: 'Red', color: 'bg-red-500 text-white' },
  ];

  return (
    <div className="bg-white rounded-card p-5 shadow-soft border border-white/60 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center space-x-2">
          <Sliders className="w-4 h-4 text-cyan-600" />
          <h3 className="font-bold text-sm text-conceptText">Urban Infrastructure Controls</h3>
        </div>
        <button
          onClick={() => onChangeState(() => INITIAL_CITY_STATE)}
          className="flex items-center space-x-1 text-xs text-conceptText-muted hover:text-conceptText transition-colors"
          title="Reset Simulation"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset City</span>
        </button>
      </div>

      {/* Weather Selector */}
      <div>
        <label className="text-[11px] font-bold text-conceptText uppercase tracking-wider block mb-2">
          Simulated Weather Condition
        </label>
        <div className="grid grid-cols-4 gap-2">
          {weathers.map((w) => (
            <button
              key={w.id}
              onClick={() => onChangeState((prev) => ({ ...prev, weather: w.id, activeScenario: null }))}
              className={`p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 border ${
                state.weather === w.id
                  ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                  : 'bg-conceptBg text-conceptText border-gray-200 hover:border-gray-300'
              }`}
            >
              {w.icon}
              <span>{w.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Traffic Signal State */}
      <div>
        <label className="text-[11px] font-bold text-conceptText uppercase tracking-wider block mb-2">
          Arterial Traffic Signals
        </label>
        <div className="grid grid-cols-3 gap-2">
          {signals.map((s) => (
            <button
              key={s.id}
              onClick={() => onChangeState((prev) => ({ ...prev, trafficSignalState: s.id }))}
              className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                state.trafficSignalState === s.id
                  ? `${s.color} shadow-sm ring-2 ring-offset-1 ring-cyan-500`
                  : 'bg-conceptBg text-conceptText border-gray-200 hover:border-gray-300'
              }`}
            >
              {s.label} Light
            </button>
          ))}
        </div>
      </div>

      {/* Sliders: Traffic Density & Streetlights */}
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-conceptText">Vehicular Density</span>
            <span className="font-mono font-bold text-cyan-600">{state.trafficDensity}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={state.trafficDensity}
            onChange={(e) =>
              onChangeState((prev) => ({ ...prev, trafficDensity: parseInt(e.target.value) }))
            }
            className="w-full h-1.5 accent-cyan-600 bg-gray-200 rounded-lg cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-conceptText">Streetlight Grid Output</span>
            <span className="font-mono font-bold text-cyan-600">{state.streetlightBrightness}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={state.streetlightBrightness}
            onChange={(e) =>
              onChangeState((prev) => ({ ...prev, streetlightBrightness: parseInt(e.target.value) }))
            }
            className="w-full h-1.5 accent-cyan-600 bg-gray-200 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* 5 Scenario Presets */}
      <div>
        <label className="text-[11px] font-bold text-conceptText uppercase tracking-wider flex items-center space-x-1 mb-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
          <span>Stress Testing Scenarios</span>
        </label>
        <div className="space-y-1.5">
          {CITY_SCENARIOS.map((sc) => (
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
