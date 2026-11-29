import React, { useState, useEffect } from 'react';
import {
  TwinEnvironmentId,
  InspectableTwinObject,
  SmartCityState,
  SmartFactoryState,
  DataCenterState,
} from '../../types/digitalTwin';
import {
  getEnvironmentMetadata,
  ENVIRONMENTS_CATALOG,
} from '../../services/simulationEngines/environmentsCatalog';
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
import { UniversalProceduralCanvas } from './canvases/UniversalProceduralCanvas';
import { UniversalControlRoom } from './controlRoom/UniversalControlRoom';
import { ObjectInspectionModal } from './shared/ObjectInspectionModal';
import {
  ArrowLeft,
  Activity,
  Layers,
  MapPin,
  ChevronDown,
  Sparkles,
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
  const metadata = getEnvironmentMetadata(environment);

  // Typed Simulation states
  const [cityState, setCityState] = useState<SmartCityState>(INITIAL_CITY_STATE);
  const [factoryState, setFactoryState] = useState<SmartFactoryState>(INITIAL_FACTORY_STATE);
  const [dataCenterState, setDataCenterState] = useState<DataCenterState>(INITIAL_DATACENTER_STATE);
  const [generalState, setGeneralState] = useState<Record<string, any>>({
    primaryVar1: 78,
    primaryVar2: 125,
    primaryVar3: 88,
    primaryVar4: 1.2,
    health: 'optimal',
  });

  const [inspectedObject, setInspectedObject] = useState<InspectableTwinObject | null>(null);
  const [selectorOpen, setSelectorOpen] = useState(false);

  // Compute live physics
  useEffect(() => {
    if (environment === 'smart_city') {
      setCityState((prev: SmartCityState) => computeCitySimulation(prev));
    } else if (environment === 'smart_factory') {
      setFactoryState((prev: SmartFactoryState) => computeFactorySimulation(prev));
    } else if (environment === 'data_center') {
      setDataCenterState((prev: DataCenterState) => computeDataCenterSimulation(prev));
    }
  }, [environment]);

  // Handle generic parameter update
  const handleUpdateParam = (key: string, value: any) => {
    if (environment === 'smart_city') {
      setCityState((prev: SmartCityState) => computeCitySimulation({ ...prev, [key]: value }));
    } else if (environment === 'smart_factory') {
      setFactoryState((prev: SmartFactoryState) => computeFactorySimulation({ ...prev, [key]: value }));
    } else if (environment === 'data_center') {
      setDataCenterState((prev: DataCenterState) => computeDataCenterSimulation({ ...prev, [key]: value }));
    } else {
      setGeneralState((prev: Record<string, any>) => ({ ...prev, [key]: value }));
    }
  };

  const currentSimulationState =
    environment === 'smart_city'
      ? cityState
      : environment === 'smart_factory'
      ? factoryState
      : environment === 'data_center'
      ? dataCenterState
      : generalState;

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      {/* Top Header Bar */}
      <div className="glass-panel rounded-card-lg p-5 md:p-6 shadow-soft border border-white/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBackToHub}
            className="p-2.5 rounded-2xl bg-white hover:bg-conceptBg text-conceptText shadow-xs border border-gray-200/80 transition-all hover:scale-105"
            title="Return to World Universe Hub"
          >
            <ArrowLeft className="w-5 h-5 text-electricBlue" />
          </button>

          <div>
            <div className="flex items-center space-x-2">
              <span
                className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                style={{
                  color: metadata.accentColor,
                  backgroundColor: `${metadata.accentColor}18`,
                }}
              >
                {metadata.groupLabel}
              </span>
              <span className="flex items-center space-x-1 text-xs text-conceptText-muted font-mono">
                <MapPin className="w-3 h-3 text-coralOrange" />
                <span>{metadata.geographicLocation.name}</span>
              </span>
            </div>

            <div className="flex items-center space-x-2 mt-1">
              <h1 className="text-xl md:text-2xl font-black text-conceptText">
                {metadata.name}
              </h1>

              {/* Quick Dropdown Environment Switcher */}
              <div className="relative">
                <button
                  onClick={() => setSelectorOpen(!selectorOpen)}
                  className="p-1 rounded-lg hover:bg-black/5 text-conceptText-muted transition-all"
                  title="Switch Environment"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>

                {selectorOpen && (
                  <div className="absolute top-8 left-0 w-64 max-h-80 overflow-y-auto rounded-2xl glass-panel p-2 shadow-soft-xl border border-white/80 z-50 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-conceptText-muted px-2 py-1 block">
                      Switch Simulation
                    </span>
                    {ENVIRONMENTS_CATALOG.map((e) => (
                      <button
                        key={e.id}
                        onClick={() => {
                          onSwitchEnvironment(e.id);
                          setSelectorOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                          e.id === environment
                            ? 'bg-electricBlue text-white shadow-glow-primary'
                            : 'text-conceptText hover:bg-conceptBg'
                        }`}
                      >
                        <span>{e.name}</span>
                        <span className="text-[10px] opacity-75">{e.groupLabel.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <p className="text-xs text-conceptText-muted mt-0.5 max-w-xl">{metadata.tagline}</p>
          </div>
        </div>

        {/* Live System Equilibrium Badge */}
        <div className="flex items-center space-x-3">
          <div className="p-3 rounded-2xl bg-white border border-gray-200/80 shadow-xs flex items-center space-x-2.5">
            <Activity className="w-4 h-4 text-mintGreen animate-pulse" />
            <div>
              <div className="text-[10px] uppercase font-bold text-conceptText-muted">System State</div>
              <div className="text-xs font-black text-mintGreen-hover uppercase font-mono">
                {currentSimulationState?.health || 'Optimal'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Simulation Canvas */}
      <div className="w-full">
        {environment === 'smart_city' && (
          <div className="space-y-4">
            <SmartCityCanvas
              state={cityState}
              onSelectObject={(obj) => setInspectedObject(obj)}
              onToggleXRay={() =>
                setCityState((prev) =>
                  computeCitySimulation({
                    ...prev,
                    showUndergroundXRay: !prev.showUndergroundXRay,
                  })
                )
              }
            />
            <SmartCityControls
              state={cityState}
              onChangeState={(updater) =>
                setCityState((prev) => computeCitySimulation(updater(prev)))
              }
            />
          </div>
        )}

        {environment === 'smart_factory' && (
          <div className="space-y-4">
            <SmartFactoryCanvas
              state={factoryState}
              onSelectObject={(obj) => setInspectedObject(obj)}
            />
            <SmartFactoryControls
              state={factoryState}
              onChangeState={(updater) =>
                setFactoryState((prev) => computeFactorySimulation(updater(prev)))
              }
            />
          </div>
        )}

        {environment === 'data_center' && (
          <div className="space-y-4">
            <DataCenterCanvas
              state={dataCenterState}
              onSelectObject={(obj) => setInspectedObject(obj)}
            />
            <DataCenterControls
              state={dataCenterState}
              onChangeState={(updater) =>
                setDataCenterState((prev) => computeDataCenterSimulation(updater(prev)))
              }
            />
          </div>
        )}

        {/* Specialized Canvases for remaining 13 environments */}
        {![
          'smart_city',
          'smart_factory',
          'data_center',
        ].includes(environment) && (
          <UniversalProceduralCanvas
            environmentId={environment}
            state={currentSimulationState}
            onInspectObject={(obj) => setInspectedObject(obj)}
            accentColor={metadata.accentColor}
          />
        )}
      </div>

      {/* Universal Simulation Control Room (Explore, Control, What-If, Failure, Prediction, Compare, Mission, AI Explain) */}
      <UniversalControlRoom
        environment={metadata}
        state={currentSimulationState}
        onUpdateState={handleUpdateParam}
        selectedObject={inspectedObject}
        onClearSelectedObject={() => setInspectedObject(null)}
      />

      {/* Inspection Modal on direct click */}
      {inspectedObject && (
        <ObjectInspectionModal
          object={inspectedObject}
          onClose={() => setInspectedObject(null)}
        />
      )}
    </div>
  );
};
