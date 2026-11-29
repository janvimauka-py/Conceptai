import React, { useState, useEffect } from 'react';
import {
  TwinEnvironmentId,
  InspectableTwinObject,
} from '../../types/digitalTwin';
import {
  INITIAL_CITY_STATE,
  computeCitySimulation,
} from '../../services/simulationEngines/citySimulationEngine';
import {
  INITIAL_FACTORY_STATE,
  computeFactorySimulation,
} from '../../services/simulationEngines/factorySimulationEngine';
import {
  INITIAL_DATACENTER_STATE,
  computeDataCenterSimulation,
} from '../../services/simulationEngines/dataCenterSimulationEngine';
import { SmartCityCanvas } from './smartCity/SmartCityCanvas';
import { SmartCityControls } from './smartCity/SmartCityControls';
import { SmartFactoryCanvas } from './smartFactory/SmartFactoryCanvas';
import { SmartFactoryControls } from './smartFactory/SmartFactoryControls';
import { DataCenterCanvas } from './dataCenter/DataCenterCanvas';
import { DataCenterControls } from './dataCenter/DataCenterControls';
import { SensorTelemetryDashboard } from './shared/SensorTelemetryDashboard';
import { WhatIfSimulator } from './shared/WhatIfSimulator';
import { TwinMissionSystem } from './shared/TwinMissionSystem';
import { TwinAnalyticsPanel } from './shared/TwinAnalyticsPanel';
import { TwinAIAssistant } from './shared/TwinAIAssistant';
import { ObjectInspectionModal } from './shared/ObjectInspectionModal';
import {
  Building2,
  Factory,
  Server,
  ArrowLeft,
  Activity,
  HelpCircle,
  Target,
  BarChart2,
  Bot,
  Boxes,
} from 'lucide-react';

interface EnvironmentViewerProps {
  environment: TwinEnvironmentId;
  onBackToHub: () => void;
  onSwitchEnvironment: (env: TwinEnvironmentId) => void;
}

export const EnvironmentViewer: React.FC<EnvironmentViewerProps> = ({
  environment,
  onBackToHub,
  onSwitchEnvironment,
}) => {
  const [activeTab, setActiveTab] = useState<
    'simulation' | 'sensors' | 'what_if' | 'missions' | 'analytics' | 'assistant'
  >('simulation');

  // Simulation states
  const [cityState, setCityState] = useState(INITIAL_CITY_STATE);
  const [factoryState, setFactoryState] = useState(INITIAL_FACTORY_STATE);
  const [dataCenterState, setDataCenterState] = useState(INITIAL_DATACENTER_STATE);
  const [inspectedObject, setInspectedObject] = useState<InspectableTwinObject | null>(null);

  // Dynamic state updates via simulation engines
  useEffect(() => {
    if (environment === 'smart_city') {
      setCityState((prev) => computeCitySimulation(prev));
    } else if (environment === 'smart_factory') {
      setFactoryState((prev) => computeFactorySimulation(prev));
    } else {
      setDataCenterState((prev) => computeDataCenterSimulation(prev));
    }
  }, [environment]);

  const currentHealth =
    environment === 'smart_city'
      ? cityState.health
      : environment === 'smart_factory'
      ? factoryState.health
      : dataCenterState.health;

  const currentSimulationState =
    environment === 'smart_city'
      ? cityState
      : environment === 'smart_factory'
      ? factoryState
      : dataCenterState;

  const envTitles = {
    smart_city: 'Smart City Twin',
    smart_factory: 'Smart Factory Twin',
    data_center: 'Data Center Twin',
  };

  const tabs: Array<{
    id: 'simulation' | 'sensors' | 'what_if' | 'missions' | 'analytics' | 'assistant';
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'simulation', label: '3D Simulation', icon: <Boxes className="w-4 h-4" /> },
    { id: 'sensors', label: 'Live Sensors', icon: <Activity className="w-4 h-4" /> },
    { id: 'what_if', label: 'What-If Lab', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'missions', label: 'Missions', icon: <Target className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'assistant', label: 'AI Assistant', icon: <Bot className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Top Navigation & Status Bar */}
      <div className="bg-white rounded-card-lg p-4 md:p-5 shadow-soft border border-white/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBackToHub}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-conceptText transition-all"
            title="Return to Digital Twin Lab Hub"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                Active Twin Environment
              </span>
              <span
                className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                  currentHealth === 'optimal'
                    ? 'bg-emerald-100 text-emerald-800'
                    : currentHealth === 'warning'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-red-100 text-red-800 animate-pulse'
                }`}
              >
                Health: {currentHealth}
              </span>
            </div>
            <h2 className="text-lg md:text-xl font-bold text-conceptText mt-0.5">
              {envTitles[environment]}
            </h2>
          </div>
        </div>

        {/* Quick Switcher Between Environments */}
        <div className="flex items-center space-x-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200">
          <button
            onClick={() => onSwitchEnvironment('smart_city')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              environment === 'smart_city'
                ? 'bg-white text-cyan-700 shadow-xs'
                : 'text-slate-600 hover:text-conceptText'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Smart City</span>
          </button>

          <button
            onClick={() => onSwitchEnvironment('smart_factory')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              environment === 'smart_factory'
                ? 'bg-white text-cyan-700 shadow-xs'
                : 'text-slate-600 hover:text-conceptText'
            }`}
          >
            <Factory className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Smart Factory</span>
          </button>

          <button
            onClick={() => onSwitchEnvironment('data_center')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              environment === 'data_center'
                ? 'bg-white text-cyan-700 shadow-xs'
                : 'text-slate-600 hover:text-conceptText'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Data Center</span>
          </button>
        </div>
      </div>

      {/* Feature Tabs Bar */}
      <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex-shrink-0 border ${
                isActive
                  ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                  : 'bg-white text-conceptText hover:bg-slate-50 border-slate-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 3D SIMULATION & CONTROLS */}
      {activeTab === 'simulation' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[480px] md:h-[560px]">
            {environment === 'smart_city' && (
              <SmartCityCanvas
                state={cityState}
                onSelectObject={(obj) => setInspectedObject(obj)}
              />
            )}
            {environment === 'smart_factory' && (
              <SmartFactoryCanvas
                state={factoryState}
                onSelectObject={(obj) => setInspectedObject(obj)}
              />
            )}
            {environment === 'data_center' && (
              <DataCenterCanvas
                state={dataCenterState}
                onSelectObject={(obj) => setInspectedObject(obj)}
              />
            )}
          </div>

          <div className="space-y-4">
            {environment === 'smart_city' && (
              <SmartCityControls
                state={cityState}
                onChangeState={(updater) => setCityState((prev) => computeCitySimulation(updater(prev)))}
              />
            )}
            {environment === 'smart_factory' && (
              <SmartFactoryControls
                state={factoryState}
                onChangeState={(updater) => setFactoryState((prev) => computeFactorySimulation(updater(prev)))}
              />
            )}
            {environment === 'data_center' && (
              <DataCenterControls
                state={dataCenterState}
                onChangeState={(updater) => setDataCenterState((prev) => computeDataCenterSimulation(updater(prev)))}
              />
            )}
          </div>
        </div>
      )}

      {/* TAB 2: LIVE SENSORS */}
      {activeTab === 'sensors' && (
        <SensorTelemetryDashboard
          environment={environment}
          cityState={cityState}
          factoryState={factoryState}
          dataCenterState={dataCenterState}
        />
      )}

      {/* TAB 3: WHAT-IF SIMULATOR */}
      {activeTab === 'what_if' && (
        <WhatIfSimulator
          environment={environment}
          onApplyChanges={(changes) => {
            if (environment === 'smart_city') {
              setCityState((prev) => computeCitySimulation({ ...prev, ...changes }));
            } else if (environment === 'smart_factory') {
              setFactoryState((prev) => computeFactorySimulation({ ...prev, ...changes }));
            } else {
              setDataCenterState((prev) => computeDataCenterSimulation({ ...prev, ...changes }));
            }
          }}
          onReset={() => {
            if (environment === 'smart_city') setCityState(INITIAL_CITY_STATE);
            else if (environment === 'smart_factory') setFactoryState(INITIAL_FACTORY_STATE);
            else setDataCenterState(INITIAL_DATACENTER_STATE);
          }}
        />
      )}

      {/* TAB 4: MISSIONS */}
      {activeTab === 'missions' && (
        <TwinMissionSystem
          environment={environment}
          currentState={currentSimulationState}
          onApplyInitialSetup={(setup) => {
            if (environment === 'smart_city') {
              setCityState((prev) => computeCitySimulation({ ...prev, ...setup }));
            } else if (environment === 'smart_factory') {
              setFactoryState((prev) => computeFactorySimulation({ ...prev, ...setup }));
            } else {
              setDataCenterState((prev) => computeDataCenterSimulation({ ...prev, ...setup }));
            }
          }}
        />
      )}

      {/* TAB 5: ANALYTICS */}
      {activeTab === 'analytics' && (
        <TwinAnalyticsPanel
          environment={environment}
          cityState={cityState}
          factoryState={factoryState}
          dataCenterState={dataCenterState}
        />
      )}

      {/* TAB 6: AI ASSISTANT */}
      {activeTab === 'assistant' && (
        <TwinAIAssistant
          environment={environment}
          currentState={currentSimulationState}
          selectedObject={inspectedObject}
        />
      )}

      {/* Object Inspection Popup Modal */}
      {inspectedObject && (
        <ObjectInspectionModal
          object={inspectedObject}
          onClose={() => setInspectedObject(null)}
        />
      )}
    </div>
  );
};
