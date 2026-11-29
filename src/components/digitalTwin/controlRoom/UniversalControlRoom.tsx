import React, { useState } from 'react';
import {
  TwinEnvironmentId,
  ControlRoomMode,
  EnvironmentMetadata,
  InspectableTwinObject,
} from '../../../types/digitalTwin';
import {
  getFailureScenariosForEnv,
  getWhatIfScenariosForEnv,
  getPredictiveHorizonsForEnv,
  getMissionsForEnv,
  calculateSimulatedTelemetry,
} from '../../../services/simulationEngines/environmentsCatalog';
import {
  Compass,
  Sliders,
  HelpCircle,
  AlertTriangle,
  TrendingUp,
  GitCompare,
  Target,
  Sparkles,
  Play,
  RotateCcw,
  CheckCircle2,
  Activity,
  Layers,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { WhatIfSimulator } from '../shared/WhatIfSimulator';
import { TwinMissionSystem } from '../shared/TwinMissionSystem';
import { TwinAIAssistant } from '../shared/TwinAIAssistant';
import { SensorTelemetryDashboard } from '../shared/SensorTelemetryDashboard';

interface UniversalControlRoomProps {
  environment: EnvironmentMetadata;
  state: Record<string, any>;
  onUpdateState: (key: string, value: any) => void;
  selectedObject: InspectableTwinObject | null;
  onClearSelectedObject: () => void;
}

export const UniversalControlRoom: React.FC<UniversalControlRoomProps> = ({
  environment,
  state,
  onUpdateState,
  selectedObject,
  onClearSelectedObject,
}) => {
  const [activeMode, setActiveMode] = useState<ControlRoomMode>('control');

  // Load environment specific scenarios & missions
  const failures = getFailureScenariosForEnv(environment.id);
  const whatifs = getWhatIfScenariosForEnv(environment.id);
  const horizons = getPredictiveHorizonsForEnv(environment.id, state);
  const missions = getMissionsForEnv(environment.id);
  const telemetry = calculateSimulatedTelemetry(environment.id, state);

  const [activeFailure, setActiveFailure] = useState<string | null>(null);

  const modes: Array<{ id: ControlRoomMode; label: string; icon: React.ReactNode; desc: string }> = [
    { id: 'explore', label: 'Explore', icon: <Compass className="w-4 h-4" />, desc: '3D navigation & component inspection' },
    { id: 'control', label: 'Control', icon: <Sliders className="w-4 h-4" />, desc: 'System parameters & actuator sliders' },
    { id: 'what_if', label: 'What-If Lab', icon: <HelpCircle className="w-4 h-4" />, desc: 'Perturbation & cascade impact' },
    { id: 'failure', label: 'Failure Mode', icon: <AlertTriangle className="w-4 h-4" />, desc: 'Simulated faults & stress testing' },
    { id: 'prediction', label: 'Prediction', icon: <TrendingUp className="w-4 h-4" />, desc: '1h, 6h, 24h predictive projections' },
    { id: 'compare', label: 'Compare', icon: <GitCompare className="w-4 h-4" />, desc: 'Baseline vs. current efficiency' },
    { id: 'mission', label: 'Missions', icon: <Target className="w-4 h-4" />, desc: 'Tiered challenges & live score' },
    { id: 'ai_explain', label: 'AI Architect', icon: <Sparkles className="w-4 h-4" />, desc: 'Gemini / Grok real-time assistant' },
  ];

  return (
    <div className="w-full space-y-4">
      {/* Mode Navigation Bar */}
      <div className="glass-panel rounded-2xl p-2 flex items-center gap-1 overflow-x-auto shadow-soft border border-white/80">
        {modes.map((m) => {
          const isActive = activeMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setActiveMode(m.id)}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-electricBlue text-white shadow-glow-primary scale-[1.02]'
                  : 'text-conceptText-muted hover:text-conceptText hover:bg-white/60'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mode View Containers */}
      <div className="glass-panel rounded-card-lg p-5 md:p-6 shadow-soft border border-white/80 min-h-[320px]">
        {/* 1. EXPLORE MODE */}
        {activeMode === 'explore' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center space-x-2">
                <Compass className="w-5 h-5 text-electricBlue" />
                <div>
                  <h3 className="font-bold text-sm text-conceptText">Free 3D Exploration & Inspection</h3>
                  <p className="text-[11px] text-conceptText-muted">Click any 3D node inside the simulation canvas to view live engineering telemetry.</p>
                </div>
              </div>
              {selectedObject && (
                <button
                  onClick={onClearSelectedObject}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold text-conceptDanger hover:bg-coralOrange/10 transition-all"
                >
                  Clear Selection
                </button>
              )}
            </div>

            {selectedObject ? (
              <div className="p-4 rounded-2xl bg-white border border-gray-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-electricBlue/10 text-electricBlue">
                    {selectedObject.category}
                  </span>
                  <span className="text-xs font-bold text-conceptSuccess uppercase">
                    Status: {selectedObject.status}
                  </span>
                </div>
                <h4 className="text-base font-extrabold text-conceptText">{selectedObject.name}</h4>
                <p className="text-xs text-conceptText-muted">{selectedObject.description}</p>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-2.5 rounded-xl bg-conceptBg border border-gray-100">
                    <span className="text-[10px] uppercase font-bold text-conceptText-muted">Technical Specs</span>
                    <div className="mt-1 space-y-0.5 text-xs font-medium text-conceptText">
                      {Object.entries(selectedObject.technicalSpecs || selectedObject.specifications || {}).map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span className="text-conceptText-muted">{k}:</span>
                          <span className="font-mono font-bold">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-conceptBg border border-gray-100">
                    <span className="text-[10px] uppercase font-bold text-conceptText-muted">Live Sensor Signals</span>
                    <div className="mt-1 space-y-0.5 text-xs font-medium text-conceptText">
                      {Object.entries(selectedObject.liveMetrics || {}).map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span className="text-conceptText-muted">{k}:</span>
                          <span className="font-mono font-bold text-electricBlue">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-conceptBg/60 border border-dashed border-gray-200 flex flex-col items-center justify-center text-center space-y-2">
                <Compass className="w-8 h-8 text-conceptText-muted animate-spin" style={{ animationDuration: '12s' }} />
                <p className="text-xs font-bold text-conceptText">No 3D component currently selected.</p>
                <p className="text-[11px] text-conceptText-muted max-w-sm">
                  Click on wind turbines, dams, aircraft, server racks, or buildings in the 3D canvas above to inspect their live telemetry specifications.
                </p>
              </div>
            )}
          </div>
        )}

        {/* 2. CONTROL MODE */}
        {activeMode === 'control' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center space-x-2">
                <Sliders className="w-5 h-5 text-aquaCyan" />
                <div>
                  <h3 className="font-bold text-sm text-conceptText">Operational Parameter Controls</h3>
                  <p className="text-[11px] text-conceptText-muted">Modify real-time system variables. All sensor readings update deterministically.</p>
                </div>
              </div>
              <button
                onClick={() => {
                  onUpdateState('primaryVar1', 75);
                  onUpdateState('primaryVar2', 120);
                  onUpdateState('primaryVar3', 90);
                  onUpdateState('primaryVar4', 1.2);
                }}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold text-conceptText hover:bg-conceptBg border border-gray-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Baseline</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Slider 1 */}
              <div className="p-4 rounded-2xl bg-white border border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-conceptText">System Operational Intensity</span>
                  <span className="text-xs font-mono font-bold text-electricBlue">{state.primaryVar1 ?? 75}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={state.primaryVar1 ?? 75}
                  onChange={(e) => onUpdateState('primaryVar1', Number(e.target.value))}
                  className="w-full accent-electricBlue"
                />
                <p className="text-[10px] text-conceptText-muted">Governs primary motor/pump/compute actuation speed.</p>
              </div>

              {/* Slider 2 */}
              <div className="p-4 rounded-2xl bg-white border border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-conceptText">Power Supply Injection</span>
                  <span className="text-xs font-mono font-bold text-coralOrange">{state.primaryVar2 ?? 120} kW</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="240"
                  value={state.primaryVar2 ?? 120}
                  onChange={(e) => onUpdateState('primaryVar2', Number(e.target.value))}
                  className="w-full accent-coralOrange"
                />
                <p className="text-[10px] text-conceptText-muted">Regulates substation energy bus delivery to subsystem nodes.</p>
              </div>

              {/* Slider 3 */}
              <div className="p-4 rounded-2xl bg-white border border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-conceptText">Auxiliary Dampening & Cooling</span>
                  <span className="text-xs font-mono font-bold text-mintGreen">{state.primaryVar3 ?? 90}%</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="100"
                  value={state.primaryVar3 ?? 90}
                  onChange={(e) => onUpdateState('primaryVar3', Number(e.target.value))}
                  className="w-full accent-mintGreen"
                />
                <p className="text-[10px] text-conceptText-muted">Maintains equilibrium against frictional heat and acoustic vibration.</p>
              </div>

              {/* Slider 4 */}
              <div className="p-4 rounded-2xl bg-white border border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-conceptText">Throughput Velocity Multiplier</span>
                  <span className="text-xs font-mono font-bold text-vibrantViolet">{Number(state.primaryVar4 ?? 1.2).toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.5"
                  step="0.1"
                  value={state.primaryVar4 ?? 1.2}
                  onChange={(e) => onUpdateState('primaryVar4', Number(e.target.value))}
                  className="w-full accent-vibrantViolet"
                />
                <p className="text-[10px] text-conceptText-muted">Scales dynamic process cycles and active conveyance flow.</p>
              </div>
            </div>
          </div>
        )}

        {/* 3. WHAT-IF MODE */}
        {activeMode === 'what_if' && (
          <WhatIfSimulator
            environment={(['smart_city', 'smart_factory', 'data_center'].includes(environment.id) ? environment.id : 'smart_city') as any}
            onApplyChanges={(changes: Record<string, any>) => {
              Object.entries(changes).forEach(([k, v]) => onUpdateState(k, v));
            }}
            onReset={() => {
              onUpdateState('primaryVar1', 75);
              onUpdateState('primaryVar2', 120);
            }}
          />
        )}

        {/* 4. FAILURE MODE */}
        {activeMode === 'failure' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-coralOrange" />
                <div>
                  <h3 className="font-bold text-sm text-conceptText">Simulated Failure & Stress Injection</h3>
                  <p className="text-[11px] text-conceptText-muted">Test how the digital twin handles catastrophic component loss and cascading faults.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {failures.map((f) => (
                <div
                  key={f.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    activeFailure === f.id
                      ? 'bg-coralOrange/10 border-coralOrange shadow-sm'
                      : 'bg-white border-gray-200 hover:border-coralOrange/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-coralOrange/20 text-coralOrange">
                      {f.severity}
                    </span>
                    <button
                      onClick={() => {
                        if (activeFailure === f.id) {
                          setActiveFailure(null);
                          onUpdateState('primaryVar1', 75);
                        } else {
                          setActiveFailure(f.id);
                          onUpdateState(f.triggerParameter, f.triggerValue);
                        }
                      }}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                        activeFailure === f.id
                          ? 'bg-conceptDanger text-white'
                          : 'bg-conceptBg hover:bg-coralOrange/20 text-conceptText'
                      }`}
                    >
                      {activeFailure === f.id ? 'Recover System' : 'Inject Fault'}
                    </button>
                  </div>

                  <h4 className="font-extrabold text-xs text-conceptText mb-2">{f.title}</h4>

                  <div className="space-y-1.5 text-[11px] text-conceptText-muted mb-3">
                    <span className="font-bold text-conceptText text-[10px] uppercase">Cascade Impact:</span>
                    {f.consequences.map((c, i) => (
                      <div key={i} className="flex items-start space-x-1.5">
                        <span className="text-coralOrange font-bold">•</span>
                        <span>{c}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1 text-[11px] text-conceptSuccess bg-conceptSuccess/10 p-2.5 rounded-xl border border-conceptSuccess/20">
                    <span className="font-bold uppercase text-[10px]">Recovery Protocol:</span>
                    <p className="text-conceptText">{f.recoveryProtocol[0]}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. PREDICTION MODE */}
        {activeMode === 'prediction' && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-gray-100">
              <TrendingUp className="w-5 h-5 text-electricBlue" />
              <div>
                <h3 className="font-bold text-sm text-conceptText">Physics Predictive Projections</h3>
                <p className="text-[11px] text-conceptText-muted">Projected degradation curves and preventative maintenance windows.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {horizons.map((h, i) => (
                <div key={i} className="p-4 rounded-2xl bg-white border border-gray-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-mono text-electricBlue">{h.horizon} Horizon</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      h.riskScore > 35 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      Risk: {h.riskScore}%
                    </span>
                  </div>

                  <div>
                    <div className="text-[10px] uppercase font-bold text-conceptText-muted">Predicted Efficiency</div>
                    <div className="text-2xl font-black text-conceptText font-mono mt-0.5">
                      {h.predictedEfficiency}%
                    </div>
                  </div>

                  <div className="text-[11px] text-conceptText-muted border-t border-gray-100 pt-2 space-y-1">
                    <span className="font-bold text-conceptText text-[10px] uppercase">Detected Bottleneck:</span>
                    <p>{h.potentialBottleneck}</p>
                  </div>

                  <div className="p-2 rounded-xl bg-conceptBg text-[11px] text-conceptText">
                    <span className="font-bold text-[10px] uppercase text-electricBlue block">Preventative Action:</span>
                    {h.preventativeAction}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. COMPARE MODE */}
        {activeMode === 'compare' && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-gray-100">
              <GitCompare className="w-5 h-5 text-vibrantViolet" />
              <div>
                <h3 className="font-bold text-sm text-conceptText">Baseline vs. Current Performance Comparison</h3>
                <p className="text-[11px] text-conceptText-muted">Analyze efficiency variance against initial design specifications.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-conceptBg border border-gray-200 space-y-1">
                <span className="text-xs font-bold text-conceptText-muted uppercase">Designed Baseline</span>
                <div className="text-2xl font-black font-mono text-conceptText">85.0%</div>
                <p className="text-[11px] text-conceptText-muted">Nominal factory acceptance benchmark.</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-gray-200 space-y-1">
                <span className="text-xs font-bold text-conceptText-muted uppercase">Live Simulation State</span>
                <div className="text-2xl font-black font-mono text-electricBlue">
                  {Math.round(state.primaryVar1 ?? 78)}%
                </div>
                <p className="text-[11px] text-conceptText-muted">Real-time state efficiency.</p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-1">
                <span className="text-xs font-bold text-emerald-800 uppercase">Efficiency Delta</span>
                <div className="text-2xl font-black font-mono text-emerald-700">
                  {((state.primaryVar1 ?? 78) - 85).toFixed(1)}%
                </div>
                <p className="text-[11px] text-emerald-800/80">Variance from baseline.</p>
              </div>
            </div>
          </div>
        )}

        {/* 7. MISSION MODE */}
        {activeMode === 'mission' && (
          <TwinMissionSystem
            environment={(['smart_city', 'smart_factory', 'data_center'].includes(environment.id) ? environment.id : 'smart_city') as any}
            currentState={state}
            onApplyInitialSetup={(setup: Record<string, any>) => {
              Object.entries(setup).forEach(([k, v]) => onUpdateState(k, v));
            }}
          />
        )}

        {/* 8. AI EXPLAIN MODE */}
        {activeMode === 'ai_explain' && (
          <TwinAIAssistant
            environment={environment.id}
            currentState={state}
            selectedObject={selectedObject}
          />
        )}
      </div>

      {/* Live Sensor Telemetry Dashboard Bar */}
      {['smart_city', 'smart_factory', 'data_center'].includes(environment.id) ? (
        <SensorTelemetryDashboard
          environment={environment.id}
          cityState={environment.id === 'smart_city' ? (state as any) : undefined}
          factoryState={environment.id === 'smart_factory' ? (state as any) : undefined}
          dataCenterState={environment.id === 'data_center' ? (state as any) : undefined}
        />
      ) : (
        <div className="glass-panel rounded-card p-5 border border-white/80 space-y-4 shadow-soft">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-aquaCyan animate-pulse" />
              <div>
                <h3 className="font-bold text-sm text-conceptText">Live Simulated Sensor Telemetry</h3>
                <p className="text-[10px] text-conceptText-muted">Deterministic physics calculations streamed in real time</p>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
              PHYSICS ENGINE ACTIVE
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {telemetry.map((t) => (
              <div key={t.id} className="p-3.5 rounded-2xl bg-white border border-gray-100 shadow-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-conceptText-muted block truncate">
                  {t.label}
                </span>
                <div className="flex items-baseline space-x-1.5">
                  <span className="text-xl font-black font-mono text-conceptText">{t.value}</span>
                  <span className="text-xs font-bold text-conceptText-muted">{t.unit}</span>
                </div>
                <div className="text-[10px] text-conceptText-muted line-clamp-1">{t.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
