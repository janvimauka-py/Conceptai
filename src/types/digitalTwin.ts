// ============================================================================
// ConceptAI — Digital Twin Lab Types & Schema Specification
// ============================================================================

export type TwinEnvironmentId = 'smart_city' | 'smart_factory' | 'data_center';

export type SimulationHealth = 'optimal' | 'warning' | 'critical';

// ----------------------------------------------------------------------------
// 1. SMART CITY TWIN TYPES
// ----------------------------------------------------------------------------
export type CityWeather = 'sunny' | 'rainy' | 'heatwave' | 'night';
export type TrafficSignalState = 'green' | 'yellow' | 'red';

export interface SmartCityState {
  weather: CityWeather;
  trafficDensity: number; // 0 to 100%
  trafficSignalState: TrafficSignalState;
  streetlightBrightness: number; // 0 to 100%
  solarGenerationKW: number;
  gridPowerDemandKW: number;
  waterReservoirLevel: number; // 0 to 100%
  waterPressurePSI: number;
  airQualityIndex: number; // 0 to 300 AQI
  co2EmissionsPPM: number;
  publicTransitFleetActive: number;
  congestionIndex: number; // calculated 0 to 100%
  activeScenario: string | null;
  health: SimulationHealth;
}

// ----------------------------------------------------------------------------
// 2. SMART FACTORY TWIN TYPES
// ----------------------------------------------------------------------------
export interface SmartFactoryState {
  isRunning: boolean;
  conveyorSpeedMps: number; // 0.1 to 3.0 m/s
  robotArmCycleHz: number; // 0.2 to 2.5 Hz
  targetUnitsPerHour: number; // 50 to 500
  actualUnitsPerHour: number;
  cncMachineTempC: number; // 25 to 110 °C
  vibrationMMs: number; // 0.5 to 12 mm/s
  qualityDefectRatePercent: number; // 0.1 to 15%
  factoryPowerKW: number;
  hydraulicPressureBar: number;
  warehouseCapacityUtilized: number; // 0 to 100%
  activeScenario: string | null;
  health: SimulationHealth;
}

// ----------------------------------------------------------------------------
// 3. DATA CENTER TWIN TYPES
// ----------------------------------------------------------------------------
export interface DataCenterState {
  serverWorkloadPercent: number; // 10 to 100%
  activeServerRacks: number; // 1 to 16
  cpuGpuAvgTempC: number; // 35 to 95 °C
  cracCoolingCapacityKW: number; // 20 to 150 kW
  cracAirflowCFM: number;
  powerUsageEffectiveness: number; // PUE (1.1 to 2.2)
  totalPowerDrawKW: number;
  networkThroughputGbps: number; // 1 to 100 Gbps
  storageIops: number; // 10k to 500k IOPS
  storageCapacityUsedPercent: number; // 20 to 98%
  activeScenario: string | null;
  health: SimulationHealth;
}

// ----------------------------------------------------------------------------
// 4. WHAT-IF & MISSION ENGINE TYPES
// ----------------------------------------------------------------------------
export interface WhatIfScenarioOption {
  id: string;
  title: string;
  description: string;
  parameterChanges: Record<string, any>;
  expectedVisualImpact: string;
  affectedComponents: string[];
  recommendedSolution: string;
}

export interface TwinMission {
  id: string;
  tier: 'beginner' | 'intermediate' | 'advanced';
  title: string;
  objective: string;
  initialSetup: Record<string, any>;
  targetCriteria: string;
  isComplete: (state: any) => boolean;
  feedback: {
    inProgress: string;
    completed: string;
    failed?: string;
  };
}

export interface InspectableTwinObject {
  id: string;
  name: string;
  category: string;
  position: [number, number, number];
  description: string;
  specifications: Record<string, string | number>;
  status: 'nominal' | 'warning' | 'alert';
}
