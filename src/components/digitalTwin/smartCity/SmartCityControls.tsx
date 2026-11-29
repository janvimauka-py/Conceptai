import React from 'react';
import { SmartCityState, CityWeather, TrafficSignalState } from '../../../types/digitalTwin';
import {
  CITY_SCENARIOS,
  INITIAL_CITY_STATE,
  ENGINEERING_SOLUTIONS,
} from '../../../services/simulationEngines/citySimulationEngine';
import {
  Sun,
  CloudRain,
  Flame,
  Moon,
  RotateCcw,
  Sliders,
  AlertTriangle,
  Wrench,
  CheckCircle2,
  ShieldAlert,
  Layers,
  Wind,
  Droplets,
  Thermometer,
} from 'lucide-react';

interface SmartCityControlsProps {
  state: SmartCityState;
  onChangeState: (updater: (prev: SmartCityState) => SmartCityState) => void;
}

export const SmartCityControls: React.FC<SmartCityControlsProps> = ({ state, onChangeState }) => {
  const weathers: Array<{ id: CityWeather; label: string; icon: React.ReactNode }> = [
    { id: 'sunny', label: 'Sunny', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'rainy', label: 'Storm / Rain', icon: <CloudRain className="w-3.5 h-3.5" /> },
    { id: 'heatwave', label: 'Heatwave', icon: <Flame className="w-3.5 h-3.5" /> },
    { id: 'night', label: 'Night', icon: <Moon className="w-3.5 h-3.5" /> },
  ];

  const signals: Array<{ id: TrafficSignalState; label: string; color: string }> = [
    { id: 'green', label: 'Green', color: 'bg-emerald-500 text-white' },
    { id: 'yellow', label: 'Yellow', color: 'bg-amber-400 text-black' },
    { id: 'red', label: 'Red', color: 'bg-red-500 text-white' },
  ];

  const toggleSolution = (solutionId: string) => {
    onChangeState((prev) => {
      const current = prev.deployedSolutions || [];
      const next = current.includes(solutionId)
        ? current.filter((id) => id !== solutionId)
        : [...current, solutionId];
      return { ...prev, deployedSolutions: next };
    });
  };

  return (
    <div className="space-y-5">
      {/* Top Row: Environmental Simulator Controls & Physical Event Triggers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 Cols: Physical Environment Sliders & Infrastructure Controls */}
        <div className="lg:col-span-7 glass-panel rounded-card-lg p-5 shadow-soft border border-white/80 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-electricBlue" />
              <div>
                <h3 className="font-bold text-sm text-conceptText">
                  Environmental & Infrastructure Controls
                </h3>
                <p className="text-[11px] text-conceptText-muted">
                  Adjust climate intensity, hydrological capacity, and urban transit flow
                </p>
              </div>
            </div>
            <button
              onClick={() => onChangeState(() => INITIAL_CITY_STATE)}
              className="flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-conceptBg hover:bg-gray-200 text-xs font-bold text-conceptText transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All</span>
            </button>
          </div>

          {/* Weather & Time of Day + Subsurface Toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-8">
              <label className="text-[10px] font-bold text-conceptText-muted uppercase tracking-wider block mb-1.5">
                Atmospheric Condition
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {weathers.map((w) => (
                  <button
                    key={w.id}
                    onClick={() =>
                      onChangeState((prev) => ({
                        ...prev,
                        weather: w.id,
                        rainfallMMHr: w.id === 'rainy' ? Math.max(45, prev.rainfallMMHr) : 0,
                        ambientTempC:
                          w.id === 'heatwave' ? 42 : w.id === 'night' ? 16 : w.id === 'rainy' ? 19 : 24,
                        activeScenario: null,
                      }))
                    }
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center space-x-1 border ${
                      state.weather === w.id
                        ? 'bg-electricBlue text-white border-electricBlue shadow-sm'
                        : 'bg-white text-conceptText border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {w.icon}
                    <span>{w.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-4">
              <button
                onClick={() =>
                  onChangeState((prev) => ({
                    ...prev,
                    showUndergroundXRay: !prev.showUndergroundXRay,
                  }))
                }
                className={`w-full py-2 px-3 rounded-xl text-[11px] font-bold flex items-center justify-center space-x-1.5 border transition-all ${
                  state.showUndergroundXRay
                    ? 'bg-aquaCyan text-deepNavy border-aquaCyan shadow-glow-cyan'
                    : 'bg-white text-conceptText border-gray-200 hover:border-aquaCyan'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{state.showUndergroundXRay ? 'X-Ray Pipes ON' : 'Inspect Underground'}</span>
              </button>
            </div>
          </div>

          {/* 4 Key Physical Environmental Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Rainfall Intensity */}
            <div className="p-3 rounded-2xl bg-white border border-gray-100 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-conceptText flex items-center space-x-1">
                  <Droplets className="w-3.5 h-3.5 text-sky-500" />
                  <span>Rainfall Intensity</span>
                </span>
                <span className="font-mono font-bold text-sky-600">{state.rainfallMMHr} mm/hr</span>
              </div>
              <input
                type="range"
                min="0"
                max="150"
                value={state.rainfallMMHr}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  onChangeState((prev) => ({
                    ...prev,
                    rainfallMMHr: val,
                    weather: val > 20 ? 'rainy' : prev.weather === 'rainy' ? 'sunny' : prev.weather,
                  }));
                }}
                className="w-full h-1.5 accent-sky-600 bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>

            {/* Ambient Temperature */}
            <div className="p-3 rounded-2xl bg-white border border-gray-100 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-conceptText flex items-center space-x-1">
                  <Thermometer className="w-3.5 h-3.5 text-coralOrange" />
                  <span>Ambient Temperature</span>
                </span>
                <span className="font-mono font-bold text-coralOrange">{state.ambientTempC} °C</span>
              </div>
              <input
                type="range"
                min="0"
                max="48"
                value={state.ambientTempC}
                onChange={(e) =>
                  onChangeState((prev) => ({ ...prev, ambientTempC: parseInt(e.target.value) }))
                }
                className="w-full h-1.5 accent-coralOrange bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>

            {/* Wind Velocity */}
            <div className="p-3 rounded-2xl bg-white border border-gray-100 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-conceptText flex items-center space-x-1">
                  <Wind className="w-3.5 h-3.5 text-vibrantViolet" />
                  <span>Wind Velocity</span>
                </span>
                <span className="font-mono font-bold text-vibrantViolet">{state.windSpeedKmh} km/h</span>
              </div>
              <input
                type="range"
                min="5"
                max="130"
                value={state.windSpeedKmh}
                onChange={(e) =>
                  onChangeState((prev) => ({ ...prev, windSpeedKmh: parseInt(e.target.value) }))
                }
                className="w-full h-1.5 accent-vibrantViolet bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>

            {/* Drainage Channel Capacity */}
            <div className="p-3 rounded-2xl bg-white border border-gray-100 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-conceptText">Drainage Channel Efficiency</span>
                <span className="font-mono font-bold text-mintGreen-hover">
                  {state.drainageCapacityPercent}%
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={state.drainageCapacityPercent}
                onChange={(e) =>
                  onChangeState((prev) => ({
                    ...prev,
                    drainageCapacityPercent: parseInt(e.target.value),
                  }))
                }
                className="w-full h-1.5 accent-mintGreen bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Traffic Signals & Density */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="text-[10px] font-bold text-conceptText-muted uppercase tracking-wider block mb-1.5">
                Arterial Traffic Signals
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {signals.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onChangeState((prev) => ({ ...prev, trafficSignalState: s.id }))}
                    className={`py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      state.trafficSignalState === s.id
                        ? `${s.color} shadow-sm`
                        : 'bg-white text-conceptText border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-conceptText">Vehicular Density</span>
                <span className="font-mono font-bold text-electricBlue">{state.trafficDensity}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={state.trafficDensity}
                onChange={(e) =>
                  onChangeState((prev) => ({ ...prev, trafficDensity: parseInt(e.target.value) }))
                }
                className="w-full h-1.5 accent-electricBlue bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Environmental & Infrastructure Event Presets */}
        <div className="lg:col-span-5 glass-panel rounded-card-lg p-5 shadow-soft border border-white/80 space-y-3">
          <div className="flex items-center space-x-2 pb-2 border-b border-gray-100">
            <AlertTriangle className="w-4 h-4 text-coralOrange" />
            <div>
              <h3 className="font-bold text-sm text-conceptText">
                Simulate Real-World Environmental Events
              </h3>
              <p className="text-[11px] text-conceptText-muted">
                Trigger extreme physical disasters and watch cascade impacts in 3D
              </p>
            </div>
          </div>

          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {CITY_SCENARIOS.map((sc) => {
              const active = state.activeScenario === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => onChangeState((prev) => sc.apply(prev))}
                  className={`w-full p-3 rounded-2xl text-left transition-all border ${
                    active
                      ? 'bg-coralOrange/10 border-coralOrange shadow-sm'
                      : 'bg-white border-gray-200/80 hover:border-coralOrange/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-conceptText">{sc.name}</span>
                    {active && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-coralOrange text-white">
                        Simulating
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-conceptText-muted mt-1 leading-snug">
                    {sc.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Infrastructure Failure Identification & Engineering Solutions Lab */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 6 Cols: Identified Infrastructure Failures */}
        <div className="lg:col-span-6 glass-panel rounded-card-lg p-5 shadow-soft border border-white/80 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-red-500" />
              <div>
                <h3 className="font-bold text-sm text-conceptText">
                  Identified Infrastructure Failures & Physical Diagnosis
                </h3>
                <p className="text-[11px] text-conceptText-muted">
                  Real-time root-cause analysis from deterministic physics telemetry
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                state.detectedFailures.length > 0
                  ? 'bg-red-100 text-red-700'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {state.detectedFailures.length} Detected
            </span>
          </div>

          {state.detectedFailures.length === 0 ? (
            <div className="p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center space-x-3">
              <CheckCircle2 className="w-7 h-7 text-emerald-600 flex-shrink-0" />
              <div>
                <h4 className="text-xs font-extrabold text-emerald-900">
                  All City Infrastructure Operating Safely
                </h4>
                <p className="text-[11px] text-emerald-800/80 mt-0.5">
                  Trigger an environmental event (e.g. Cloudburst Flash Flood, Extreme Heatwave, or Pipe Burst) above to inspect physical failures and deploy engineering mitigations.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {state.detectedFailures.map((fail) => {
                const alreadyFixed = (state.deployedSolutions || []).includes(
                  fail.recommendedSolutionId
                );
                return (
                  <div
                    key={fail.id}
                    className={`p-3.5 rounded-2xl border space-y-2 ${
                      fail.severity === 'critical'
                        ? 'bg-red-50/80 border-red-200'
                        : 'bg-amber-50/80 border-amber-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-conceptText">
                        {fail.componentName}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          fail.severity === 'critical'
                            ? 'bg-red-600 text-white'
                            : 'bg-amber-500 text-white'
                        }`}
                      >
                        {fail.severity}
                      </span>
                    </div>
                    <div className="text-[11px] space-y-1 text-conceptText">
                      <p>
                        <strong>Physical Cause:</strong> {fail.physicalCause}
                      </p>
                      <p>
                        <strong>Cascade Effect:</strong> {fail.physicalEffect}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleSolution(fail.recommendedSolutionId)}
                      disabled={alreadyFixed}
                      className="w-full py-2 rounded-xl bg-electricBlue hover:bg-electricBlue-hover disabled:opacity-50 text-white text-xs font-bold transition-all shadow-xs"
                    >
                      {alreadyFixed
                        ? 'Solution Deployed'
                        : `Deploy Solution: ${fail.recommendedSolutionTitle}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 6 Cols: Engineering Solutions Toolkit */}
        <div className="lg:col-span-6 glass-panel rounded-card-lg p-5 shadow-soft border border-white/80 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Wrench className="w-5 h-5 text-mintGreen-hover" />
              <div>
                <h3 className="font-bold text-sm text-conceptText">
                  Recommended Engineering Solutions
                </h3>
                <p className="text-[11px] text-conceptText-muted">
                  Activate structural, hydrological, and electrical upgrades directly in 3D
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-electricBlue">
              {(state.deployedSolutions || []).length} / {ENGINEERING_SOLUTIONS.length} Active
            </span>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {ENGINEERING_SOLUTIONS.map((sol) => {
              const isDeployed = (state.deployedSolutions || []).includes(sol.id);
              return (
                <div
                  key={sol.id}
                  className={`p-3 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                    isDeployed
                      ? 'bg-emerald-50/70 border-emerald-300 shadow-xs'
                      : 'bg-white border-gray-200/80'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-conceptBg text-conceptText-muted">
                        {sol.category}
                      </span>
                      <span className="text-xs font-extrabold text-conceptText">{sol.title}</span>
                    </div>
                    <p className="text-[11px] text-conceptText-muted">{sol.description}</p>
                    <p className="text-[10px] font-semibold text-mintGreen-hover">
                      Impact: {sol.physicalImpact}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleSolution(sol.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex-shrink-0 transition-all ${
                      isDeployed
                        ? 'bg-mintGreen text-deepNavy shadow-xs'
                        : 'bg-electricBlue text-white hover:bg-electricBlue-hover'
                    }`}
                  >
                    {isDeployed ? '✓ Active' : 'Deploy'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
