// ============================================================================
// ConceptAI — World Simulation Universe: Digital Twin Specification & Types
// ============================================================================

export type TwinEnvironmentId =
  // Group 1: Urban Systems
  | 'smart_city'
  | 'smart_university'
  // Group 2: Industry and Technology
  | 'smart_factory'
  | 'data_center'
  | 'mining_facility'
  | 'automotive_ev'
  // Group 3: Transportation
  | 'airport_hub'
  | 'railway_network'
  | 'ocean_port'
  // Group 4: Environment and Energy
  | 'smart_agriculture'
  | 'renewable_energy'
  | 'water_management'
  | 'earth_climate'
  // Group 5: Advanced Infrastructure
  | 'hospital_facility'
  | 'infrastructure_bridge'
  | 'space_mission'
  | 'disaster_management';

export type InfrastructureCategoryId =
  | 'all'
  | 'urban_city'
  | 'university_campus'
  | 'space_systems'
  | 'hospital_healthcare'
  | 'industrial_systems'
  | 'transport_systems'
  | 'energy_systems'
  | 'agriculture_food'
  | 'water_wastewater'
  | 'telecom_datacenter'
  | 'environmental_protection'
  | 'disaster_management';

export type DataProvenance = 'REAL' | 'ESTIMATED' | 'SIMULATED' | 'HYPOTHETICAL';

export type HumanImpactStage = 'NORMAL' | 'EVENT' | 'IMPACT' | 'RESPONSE' | 'SOLUTION';

export type HumanCharacterStatus = 'normal' | 'attention' | 'critical' | 'improved';

export type QualityPreset = 'low' | 'standard' | 'high';

export type EnvironmentGroupId =
  | 'all'
  | 'urban'
  | 'industry'
  | 'transportation'
  | 'energy'
  | 'advanced';

export type SimulationHealth = 'optimal' | 'warning' | 'critical';

export type ControlRoomMode =
  | 'explore'
  | 'control'
  | 'what_if'
  | 'failure'
  | 'prediction'
  | 'compare'
  | 'mission'
  | 'ai_explain';

// ----------------------------------------------------------------------------
// 1. SMART CITY & ENVIRONMENTAL IMPACT TWIN TYPES
// ----------------------------------------------------------------------------
export type CityWeather = 'sunny' | 'rainy' | 'heatwave' | 'night';
export type TrafficSignalState = 'green' | 'yellow' | 'red';

export interface InfrastructureFailure {
  id: string;
  componentId: string;
  componentName: string;
  severity: 'warning' | 'critical';
  physicalCause: string;
  physicalEffect: string;
  recommendedSolutionId: string;
  recommendedSolutionTitle: string;
}

export interface EngineeringSolution {
  id: string;
  title: string;
  category: 'hydrology' | 'electrical' | 'structural' | 'hydraulic';
  description: string;
  physicalImpact: string;
  costTier: 'Low' | 'Medium' | 'High';
}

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
  // Realistic Environmental Impact & Engineering Solution parameters
  rainfallMMHr: number; // 0 to 150 mm/hr
  ambientTempC: number; // -5 to 48 °C
  windSpeedKmh: number; // 0 to 130 km/h
  drainageCapacityPercent: number; // 20 to 100%
  floodWaterLevelM: number; // 0 to 3.2 m
  pipelineLeakActive: boolean;
  showUndergroundXRay: boolean;
  bridgeSwayMM: number;
  transformerTempC: number;
  windGenerationKW: number;
  deployedSolutions: string[];
  detectedFailures: InfrastructureFailure[];
}

// ----------------------------------------------------------------------------
// 2. SMART FACTORY TWIN SPECIFIC TYPES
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
// 3. DATA CENTER TWIN SPECIFIC TYPES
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
// Environment Metadata & Directory Entry
// ----------------------------------------------------------------------------
export interface EnvironmentMetadata {
  id: TwinEnvironmentId;
  name: string;
  group: 'urban' | 'industry' | 'transportation' | 'energy' | 'advanced';
  groupLabel: string;
  tagline: string;
  shortDescription: string;
  accentColor: string; // hex color for card, glow and 3D highlights
  badgeColor: string;
  previewIcon: string;
  experimentsCount: number;
  featured?: boolean;
  geographicLocation: {
    name: string;
    region: string;
    lat: number;
    lng: number;
  };
  keyComponents: string[];
  primaryMetrics: Array<{
    id: string;
    label: string;
    unit: string;
  }>;
}

// ----------------------------------------------------------------------------
// Universal Sensor Telemetry Record
// ----------------------------------------------------------------------------
export interface SensorReading {
  id: string;
  label: string;
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'alert';
  trend: 'up' | 'down' | 'stable';
  minSafe: number;
  maxSafe: number;
  description: string;
}

// ----------------------------------------------------------------------------
// Universal Inspectable 3D Object
// ----------------------------------------------------------------------------
export interface InspectableTwinObject {
  id: string;
  name: string;
  category: string;
  status: 'operational' | 'degraded' | 'offline' | 'standby' | 'alert' | 'nominal' | 'warning';
  description: string;
  specifications?: Record<string, string | number>;
  technicalSpecs?: Record<string, string | number>;
  liveMetrics?: Record<string, string | number>;
  cascadeRisk?: string;
  maintenanceSchedule?: string;
  position?: [number, number, number];
}

// ----------------------------------------------------------------------------
// What-If Scenario Option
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

// ----------------------------------------------------------------------------
// Failure Simulation Option
// ----------------------------------------------------------------------------
export interface FailureScenarioOption {
  id: string;
  title: string;
  severity: 'moderate' | 'severe' | 'catastrophic';
  triggerParameter: string;
  triggerValue: any;
  consequences: string[];
  recoveryProtocol: string[];
}

// ----------------------------------------------------------------------------
// Predictive Projection
// ----------------------------------------------------------------------------
export interface PredictiveHorizon {
  horizon: '1 Hour' | '6 Hours' | '24 Hours';
  predictedEfficiency: number;
  riskScore: number; // 0 - 100
  potentialBottleneck: string;
  preventativeAction: string;
}

// ----------------------------------------------------------------------------
// Interactive Mission
// ----------------------------------------------------------------------------
export interface TwinMission {
  id: string;
  tier: 'beginner' | 'intermediate' | 'advanced';
  title: string;
  objective: string;
  initialSetup: Record<string, any>;
  targetCriteria: string;
  isComplete: (state: any) => boolean;
  scoreCalculation?: (state: any) => number; // 0 - 100 score
  hints?: string[];
  feedback: {
    inProgress: string;
    completed: string;
    failed?: string;
  };
}

// ----------------------------------------------------------------------------
// Digital Twin Creator Specification (AI-Generated Worlds)
// ----------------------------------------------------------------------------
export interface CustomWorldSpec {
  id: string;
  name: string;
  theme: string;
  prompt: string;
  layoutType: 'grid' | 'radial' | 'linear' | 'cluster';
  skyColor: string;
  groundColor: string;
  lightingPreset: 'day' | 'sunset' | 'night' | 'cyberpunk';
  buildingsCount: number;
  machineryCount: number;
  activeSensors: string[];
  parameters: Record<string, number>;
  createdTimestamp: number;
}

// ----------------------------------------------------------------------------
// Human-Centered Digital Twin Simulation Platform Types (Phases 1-11)
// ----------------------------------------------------------------------------
export interface ExternalDataSourceInfo {
  sourceName: string;
  geographicCoverage: string;
  lastUpdatedIso: string;
  dataType: string;
  provenance: DataProvenance;
  limitations: string;
}

export interface HumanCharacterSpec {
  id: string;
  label: string;
  role: string;
  roleType:
    | 'patient_general'
    | 'patient_monitored'
    | 'patient_icu'
    | 'patient_mobility'
    | 'doctor'
    | 'nurse'
    | 'technician'
    | 'engineer'
    | 'student'
    | 'teacher'
    | 'astronaut'
    | 'worker'
    | 'resident'
    | 'responder';
  locationLabel: string;
  floorIndex: number; // 0=ground, 1=upper, -1=underground/basement
  position: [number, number, number];
  targetPosition?: [number, number, number]; // Optional destination for live response movement
  facingYaw?: number; // Radians rotation around Y
  scale?: number; // Default 1.0 = ~1.78m human height
  status: HumanCharacterStatus;
  statusLabel: string;
  situation: string;
  staffResponse?: string;
  recommendedSolution?: string;
  affectedSystems: string[];
  supportAvailable: string;
  animationMode: 'idle' | 'walk' | 'sit' | 'work' | 'bed' | 'assist' | 'evacuate';
}

export interface InteriorFloorSpec {
  floorNumber: number;
  label: string;
  rooms: string[];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface EngineeringEventOption {
  id: string;
  title: string;
  category: string;
  shortDescription: string;
  provenance: DataProvenance;
  initialParameters: Record<string, any>;
}

export interface EngineeringSolutionSpec {
  id: string;
  title: string;
  category: string;
  description: string;
  whatChangesIn3D: string;
  limitations: string;
}

export interface EngineeringAnalysisReport {
  event: string;
  cause: string;
  affectedInfrastructure: string[];
  physicalImpact: string;
  humanImpactSummary: string;
  severity: 'Normal' | 'Moderate' | 'High' | 'Critical';
  severityExplanation: string;
  engineeringSolution: string;
  limitations: string;
  beforeAfterSummary: {
    beforeMetricLabel: string;
    beforeValue: string;
    afterValue: string;
    netChangeExplanation: string;
  };
  calculatedMetrics: Array<{
    label: string;
    value: string;
    formulaUsed?: string;
    provenance: DataProvenance;
  }>;
  assumptions: string[];
}

