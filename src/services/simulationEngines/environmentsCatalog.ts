import {
  EnvironmentMetadata,
  TwinEnvironmentId,
  SensorReading,
  FailureScenarioOption,
  WhatIfScenarioOption,
  TwinMission,
  PredictiveHorizon,
  InspectableTwinObject,
} from '../../types/digitalTwin';

export const ENVIRONMENTS_CATALOG: EnvironmentMetadata[] = [
  // --------------------------------------------------------------------------
  // GROUP 1: URBAN SYSTEMS
  // --------------------------------------------------------------------------
  {
    id: 'smart_city',
    name: 'Smart City Twin',
    group: 'urban',
    groupLabel: 'Urban Systems',
    tagline: 'Autonomous urban grids, multi-modal transit & microgrids',
    shortDescription:
      'Explore an adaptive metropolitan ecosystem coordinating traffic signals, rooftop solar generation, water distribution networks, and environmental air sensors.',
    accentColor: '#3978E8',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    previewIcon: 'Building2',
    experimentsCount: 8,
    featured: true,
    geographicLocation: {
      name: 'Tokyo Bay Smart District',
      region: 'East Asia',
      lat: 35.6762,
      lng: 139.6503,
    },
    keyComponents: [
      'Traffic Intersections',
      'Solar Rooftops',
      'Water Reservoir Tower',
      'Grid Substation',
      'Emergency Hospital Hub',
      'Environmental AQI Sensors',
    ],
    primaryMetrics: [
      { id: 'trafficDensity', label: 'Traffic Congestion', unit: '%' },
      { id: 'solarGenerationKW', label: 'Solar Output', unit: 'kW' },
      { id: 'airQualityIndex', label: 'Air Quality Index', unit: 'AQI' },
      { id: 'gridPowerDemandKW', label: 'Grid Demand', unit: 'kW' },
    ],
  },
  {
    id: 'smart_university',
    name: 'Smart University Twin',
    group: 'urban',
    groupLabel: 'Urban Systems',
    tagline: 'High-density campus facilities, smart lighting & occupancy',
    shortDescription:
      'Simulate an academic campus monitoring lecture hall energy draw, library HVAC occupancy curves, lab cleanrooms, and automated solar shuttle transport.',
    accentColor: '#8062D9',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    previewIcon: 'GraduationCap',
    experimentsCount: 6,
    geographicLocation: {
      name: 'Zurich Science Campus',
      region: 'Central Europe',
      lat: 47.3769,
      lng: 8.5417,
    },
    keyComponents: [
      'Lecture Hall Complexes',
      'Research Cleanrooms',
      'Central Student Library',
      'Autonomous Shuttle Fleet',
      'Smart LED Lighting Grid',
      'Campus Chilled Water Plant',
    ],
    primaryMetrics: [
      { id: 'campusOccupancy', label: 'Active Occupancy', unit: 'students' },
      { id: 'hvacEnergyKW', label: 'HVAC Consumption', unit: 'kW' },
      { id: 'indoorAirCO2', label: 'Indoor CO2', unit: 'ppm' },
      { id: 'solarCanopyKW', label: 'Solar Canopy Gen', unit: 'kW' },
    ],
  },

  // --------------------------------------------------------------------------
  // GROUP 2: INDUSTRY AND TECHNOLOGY
  // --------------------------------------------------------------------------
  {
    id: 'smart_factory',
    name: 'Smart Factory Twin',
    group: 'industry',
    groupLabel: 'Industry & Technology',
    tagline: 'Industry 4.0 automated assembly, CNC & robotic precision',
    shortDescription:
      'Model high-speed conveyor belts, 6-axis articulating robotic arms, CNC machining centers with spindle thermal feedback, and automated optical inspection.',
    accentColor: '#FF936B',
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200',
    previewIcon: 'Factory',
    experimentsCount: 7,
    featured: true,
    geographicLocation: {
      name: 'Shenzhen Advanced Robotics Park',
      region: 'Southern China',
      lat: 22.5431,
      lng: 114.0579,
    },
    keyComponents: [
      'Articulating 6-Axis Robotic Arms',
      'Continuous Conveyor Lines',
      'High-Speed CNC Milling Center',
      'Optical Quality Laser Scanner',
      'Automated High-Bay Warehouse',
      'Hydraulic Power Unit',
    ],
    primaryMetrics: [
      { id: 'unitsPerHour', label: 'Production Throughput', unit: 'u/hr' },
      { id: 'cncTemp', label: 'Spindle Temperature', unit: '°C' },
      { id: 'defectRate', label: 'Defect Rate', unit: '%' },
      { id: 'factoryPower', label: 'Electrical Load', unit: 'kW' },
    ],
  },
  {
    id: 'data_center',
    name: 'Data Center Twin',
    group: 'industry',
    groupLabel: 'Industry & Technology',
    tagline: 'Hyperscale server cooling loops, PUE & compute workloads',
    shortDescription:
      'Inspect cold-aisle server rack deployments, GPU AI training cluster workloads, CRAC chilled-water cooling loops, and uninterruptible power distribution.',
    accentColor: '#22C6D6',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    previewIcon: 'Server',
    experimentsCount: 7,
    featured: true,
    geographicLocation: {
      name: 'Frankfurt Cloud Exchange Hub',
      region: 'Western Europe',
      lat: 50.1109,
      lng: 8.6821,
    },
    keyComponents: [
      '42U High-Density Server Racks',
      'CRAC Chilled Water Cooling Units',
      'Power Distribution Units (PDU)',
      'Fiber Backbone Switches',
      'Flash SAN Storage Arrays',
      'Flywheel UPS Redundancy',
    ],
    primaryMetrics: [
      { id: 'serverWorkload', label: 'Compute Utilization', unit: '%' },
      { id: 'pue', label: 'Power Usage Effectiveness', unit: 'PUE' },
      { id: 'cpuTemp', label: 'Avg Thermal Core', unit: '°C' },
      { id: 'networkThroughput', label: 'Network Throughput', unit: 'Gbps' },
    ],
  },
  {
    id: 'mining_facility',
    name: 'Mining Facility Twin',
    group: 'industry',
    groupLabel: 'Industry & Technology',
    tagline: 'Subterranean extraction, ventilation fans & ore conveyors',
    shortDescription:
      'Simulate underground tunnel airflow circulation, continuous ore rock crushing conveyors, autonomous dump truck haulage, and toxic gas sensor monitoring.',
    accentColor: '#D97706',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    previewIcon: 'Pickaxe',
    experimentsCount: 5,
    geographicLocation: {
      name: 'Kalgoorlie Deep Shaft Mine',
      region: 'Western Australia',
      lat: -30.749,
      lng: 121.4659,
    },
    keyComponents: [
      'Primary Shaft Ventilation Tower',
      'Underground Ore Haulage Train',
      'Jaw Rock Crusher Station',
      'Methane & CO Gas Detectors',
      'Subsurface Drainage Pumps',
      'Autonomous Blast Drillers',
    ],
    primaryMetrics: [
      { id: 'oreExtractionRate', label: 'Extraction Rate', unit: 'tons/hr' },
      { id: 'ventilationFlow', label: 'Air Ventilation Flow', unit: 'm³/s' },
      { id: 'gasLevelPPM', label: 'Methane Gas Level', unit: 'ppm' },
      { id: 'tunnelVibration', label: 'Seismic Stability', unit: 'mm/s' },
    ],
  },
  {
    id: 'automotive_ev',
    name: 'Automotive EV Twin',
    group: 'industry',
    groupLabel: 'Industry & Technology',
    tagline: 'Lithium battery thermal runaway, inverter & regenerative braking',
    shortDescription:
      'Analyze 800V EV battery pack thermals, permanent magnet synchronous motors, regenerative deceleration recuperation, and 350kW DC fast charging grids.',
    accentColor: '#10B981',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    previewIcon: 'Car',
    experimentsCount: 6,
    geographicLocation: {
      name: 'Detroit Electric Mobility Testbed',
      region: 'North America',
      lat: 42.3314,
      lng: -83.0458,
    },
    keyComponents: [
      '800V Liquid-Cooled Battery Pack',
      'Dual Front/Rear Permanent Magnet Motors',
      'Silicon-Carbide Inverter',
      'Regenerative Braking Dynamometer',
      '350kW HPC Fast Charger Post',
      'Battery Management System (BMS)',
    ],
    primaryMetrics: [
      { id: 'batteryTemp', label: 'Pack Thermal Avg', unit: '°C' },
      { id: 'stateOfCharge', label: 'State of Charge', unit: '%' },
      { id: 'motorRPM', label: 'Motor Speed', unit: 'RPM' },
      { id: 'energyEfficiency', label: 'Specific Consumption', unit: 'Wh/km' },
    ],
  },

  // --------------------------------------------------------------------------
  // GROUP 3: TRANSPORTATION
  // --------------------------------------------------------------------------
  {
    id: 'airport_hub',
    name: 'Airport Hub Twin',
    group: 'transportation',
    groupLabel: 'Transportation',
    tagline: 'Dual parallel runway slots, terminal gates & baggage sorting',
    shortDescription:
      'Manage aircraft approach sequencing, terminal apron gate assignments, automated high-speed tray baggage logistics, and turbulent crosswind operations.',
    accentColor: '#6366F1',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    previewIcon: 'Plane',
    experimentsCount: 6,
    geographicLocation: {
      name: 'Dubai International Aerodrome',
      region: 'Middle East',
      lat: 25.2532,
      lng: 55.3657,
    },
    keyComponents: [
      'Parallel Cat-III Runways',
      'Passenger Satellite Concourse',
      'Automated Tray Baggage Network',
      'ATC Approach Radar Tower',
      'Jet-A Fuel Hydrant Network',
      'Ground Service Tow Fleet',
    ],
    primaryMetrics: [
      { id: 'hourlyMovements', label: 'Runway Flight Ops', unit: 'flights/hr' },
      { id: 'baggageDelayMinutes', label: 'Baggage Transfer Delay', unit: 'min' },
      { id: 'apronGateOccupancy', label: 'Gate Utilization', unit: '%' },
      { id: 'crosswindKnots', label: 'Runway Crosswind', unit: 'knots' },
    ],
  },
  {
    id: 'railway_network',
    name: 'Railway Network Twin',
    group: 'transportation',
    groupLabel: 'Transportation',
    tagline: 'High-speed bullet train block signaling & catenary power',
    shortDescription:
      'Track 300 km/h high-speed train intervals, automated ETCS Level 2 block signals, 25kV AC overhead catenary draw, and station platform passenger surges.',
    accentColor: '#EC4899',
    badgeColor: 'bg-pink-50 text-pink-700 border-pink-200',
    previewIcon: 'Train',
    experimentsCount: 5,
    geographicLocation: {
      name: 'Tokaido Shinkansen Corridor',
      region: 'Japan',
      lat: 34.6937,
      lng: 135.5023,
    },
    keyComponents: [
      'High-Speed Ballasted Tracks',
      '25kV Overhead Catenary Wires',
      'ETCS Radio Block Centers',
      'Platform Screen Door Enclosures',
      'Track Switch Turnout Mechanisms',
      'Central Dispatch Control Screen',
    ],
    primaryMetrics: [
      { id: 'trainVelocity', label: 'Fleet Speed Avg', unit: 'km/h' },
      { id: 'headwaySeconds', label: 'Train Spacing Headway', unit: 'sec' },
      { id: 'tractionCurrentAmps', label: 'Catenary Current', unit: 'A' },
      { id: 'schedulePunctuality', label: 'On-Time Punctuality', unit: '%' },
    ],
  },
  {
    id: 'ocean_port',
    name: 'Ocean Port Twin',
    group: 'transportation',
    groupLabel: 'Transportation',
    tagline: 'Megaship container berthing, quay cranes & yard straddles',
    shortDescription:
      'Simulate 24,000 TEU container ship berthing maneuvers, high-speed ship-to-shore gantry cranes, autonomous yard straddle carriers, and customs clearance queues.',
    accentColor: '#0284C7',
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
    previewIcon: 'Anchor',
    experimentsCount: 6,
    geographicLocation: {
      name: 'Singapore Tuas Megaport',
      region: 'Southeast Asia',
      lat: 1.29027,
      lng: 103.851959,
    },
    keyComponents: [
      'Deepwater Quay Berths',
      'Dual-Trolley Ship-to-Shore Cranes',
      'Automated Guided Container AGVs',
      'Stacking Yard Storage Blocks',
      'Harbor Pilot Escort Tugs',
      'Reefer Container Power Banks',
    ],
    primaryMetrics: [
      { id: 'craneMovesPerHour', label: 'Gantry Productivity', unit: 'moves/hr' },
      { id: 'vesselBerthWaitHours', label: 'Ship Turnaround Time', unit: 'hrs' },
      { id: 'yardCapacityPercent', label: 'Yard Stack Density', unit: '%' },
      { id: 'tideHeightMeters', label: 'Tidal Basin Level', unit: 'm' },
    ],
  },

  // --------------------------------------------------------------------------
  // GROUP 4: ENVIRONMENT AND ENERGY
  // --------------------------------------------------------------------------
  {
    id: 'smart_agriculture',
    name: 'Smart Agriculture Twin',
    group: 'energy',
    groupLabel: 'Environment & Energy',
    tagline: 'Precision drip irrigation, multispectral NDVI & soil health',
    shortDescription:
      'Control automated center-pivot sprinklers, multispectral drone NDVI vegetation indices, soil capacitance moisture probes, and automated greenhouse climate.',
    accentColor: '#54CDA0',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    previewIcon: 'Sprout',
    experimentsCount: 6,
    geographicLocation: {
      name: 'Central Valley Agri-Tech Basin',
      region: 'California, USA',
      lat: 36.7783,
      lng: -119.4179,
    },
    keyComponents: [
      'Center-Pivot Irrigators',
      'Subsurface Drip Solenoid Valves',
      'Solar Soil Moisture Sensors',
      'Multispectral Crop Drone Hangar',
      'Automated Greenhouse Climate Vents',
      'Weather Forecast Station',
    ],
    primaryMetrics: [
      { id: 'soilMoisturePercent', label: 'Soil Moisture', unit: '%' },
      { id: 'waterConsumptionLiters', label: 'Daily Water Volume', unit: 'kL' },
      { id: 'ndviVegetationScore', label: 'NDVI Crop Health', unit: 'index' },
      { id: 'evapotranspirationRate', label: 'Evapotranspiration', unit: 'mm/day' },
    ],
  },
  {
    id: 'renewable_energy',
    name: 'Renewable Energy Twin',
    group: 'energy',
    groupLabel: 'Environment & Energy',
    tagline: 'Offshore wind farms, bifacial solar tracking & utility BESS',
    shortDescription:
      'Balance fluctuating wind turbine velocity, single-axis solar tracking arrays, 100MW grid lithium battery storage (BESS), and frequency stabilization damping.',
    accentColor: '#F59E0B',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    previewIcon: 'Sun',
    experimentsCount: 7,
    featured: true,
    geographicLocation: {
      name: 'North Sea Hybrid Offshore Array',
      region: 'North-West Europe',
      lat: 55.0,
      lng: 3.5,
    },
    keyComponents: [
      '14MW Offshore Wind Turbines',
      'Bifacial Dual-Axis Solar Farm',
      '100MWh Megapack BESS Battery',
      'HVDC High-Voltage Substation',
      'Grid Synchronous Condenser',
      'Anemometer Wind Mast',
    ],
    primaryMetrics: [
      { id: 'totalCleanGenerationMW', label: 'Total Generation', unit: 'MW' },
      { id: 'bessStateOfCharge', label: 'Battery Storage (BESS)', unit: '%' },
      { id: 'gridFrequencyHz', label: 'Grid Frequency', unit: 'Hz' },
      { id: 'windSpeedMs', label: 'Wind Velocity', unit: 'm/s' },
    ],
  },
  {
    id: 'water_management',
    name: 'Water Management Twin',
    group: 'energy',
    groupLabel: 'Environment & Energy',
    tagline: 'Reservoir hydroelectric spillways, acoustic leak detection & pumps',
    shortDescription:
      'Manage gravity dam spillway gates, pump storage hydroelectric turbines, pressurized municipal distribution pipes, and acoustic burst acoustic telemetry.',
    accentColor: '#06B6D4',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    previewIcon: 'Droplets',
    experimentsCount: 5,
    geographicLocation: {
      name: 'Colorado River Hydro-Basin',
      region: 'Nevada/Arizona, USA',
      lat: 36.0156,
      lng: -114.7378,
    },
    keyComponents: [
      'Concrete Arch Hydro Dam',
      'Hydroelectric Francis Turbines',
      'Potable Water Treatment Basins',
      'Variable-Speed Booster Pump Station',
      'Acoustic Pipe Leak Correlators',
      'Flood Warning Spillway Gates',
    ],
    primaryMetrics: [
      { id: 'reservoirCapacityPercent', label: 'Reservoir Level', unit: '%' },
      { id: 'waterDischargeRateM3s', label: 'Outflow Discharge', unit: 'm³/s' },
      { id: 'pipelinePressureBar', label: 'Network Water Pressure', unit: 'bar' },
      { id: 'detectedPipeLeaks', label: 'Acoustic Leak Events', unit: 'alerts' },
    ],
  },
  {
    id: 'earth_climate',
    name: 'Earth and Climate Twin',
    group: 'energy',
    groupLabel: 'Environment & Energy',
    tagline: 'Canopy carbon sequestration, river deltas & atmospheric CO2',
    shortDescription:
      'Track Amazonian rainforest biomass loss, satellite greenhouse gas infrared flux, seasonal monsoonal precipitation variations, and atmospheric albedo.',
    accentColor: '#059669',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    previewIcon: 'Globe2',
    experimentsCount: 5,
    geographicLocation: {
      name: 'Amazon Rainforest Biosphere',
      region: 'South America',
      lat: -3.4653,
      lng: -62.2159,
    },
    keyComponents: [
      'Tropical Canopy Carbon Towers',
      'River Hydrometric Gauge Stations',
      'Satellite GHG Spectrometer Path',
      'Microclimate Weather Stations',
      'Soil Decomposition Sensors',
      'Forest Fire Infrared Scanners',
    ],
    primaryMetrics: [
      { id: 'co2ConcentrationPPM', label: 'Atmospheric CO2', unit: 'ppm' },
      { id: 'meanTempAnomalyC', label: 'Thermal Anomaly', unit: '°C' },
      { id: 'canopyCoveragePercent', label: 'Forest Biomass Density', unit: '%' },
      { id: 'carbonAbsorptionTonsDay', label: 'Carbon Sequestration', unit: 't/day' },
    ],
  },

  // --------------------------------------------------------------------------
  // GROUP 5: ADVANCED INFRASTRUCTURE
  // --------------------------------------------------------------------------
  {
    id: 'hospital_facility',
    name: 'Hospital Facility Twin',
    group: 'advanced',
    groupLabel: 'Advanced Infrastructure',
    tagline: 'Emergency triage flow, ICU bed occupancy & medical oxygen loops',
    shortDescription:
      'Simulate acute emergency room ambulance surges, operating theater negative-pressure HVAC, central cryogenic oxygen vacuum delivery, and ICU beds.',
    accentColor: '#E11D48',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    previewIcon: 'Cross',
    experimentsCount: 6,
    geographicLocation: {
      name: 'Boston Medical Innovation District',
      region: 'Massachusetts, USA',
      lat: 42.3601,
      lng: -71.0589,
    },
    keyComponents: [
      'Level-1 Trauma Emergency Bay',
      'Intensive Care Unit (ICU) Pods',
      'Surgical Suites with Laminar Flow',
      'Cryogenic Medical Oxygen Farm',
      'Autonomous Medical Supply Robots',
      'Rooftop Heliport Ambulance Pad',
    ],
    primaryMetrics: [
      { id: 'icuBedOccupancyPercent', label: 'ICU Capacity Used', unit: '%' },
      { id: 'emergencyWaitMinutes', label: 'Triage Door-to-Doctor', unit: 'min' },
      { id: 'medicalOxygenPressureKPa', label: 'Central O2 Pipeline', unit: 'kPa' },
      { id: 'activeSurgeryTheaters', label: 'Active Surgical Suites', unit: 'rooms' },
    ],
  },
  {
    id: 'infrastructure_bridge',
    name: 'Infrastructure Bridge Twin',
    group: 'advanced',
    groupLabel: 'Advanced Infrastructure',
    tagline: 'Suspension bridge strain gauges, cable tension & resonance dampeners',
    shortDescription:
      'Monitor long-span suspension bridge structural health, optical fiber strain fiber Bragg sensors, tuned mass liquid dampers, and heavy vehicular load stress.',
    accentColor: '#8B5CF6',
    badgeColor: 'bg-violet-50 text-violet-700 border-violet-200',
    previewIcon: 'Activity',
    experimentsCount: 6,
    geographicLocation: {
      name: 'Akashi Kaikyo Suspension Span',
      region: 'Kobe Strait, Japan',
      lat: 34.6171,
      lng: 135.0219,
    },
    keyComponents: [
      'Twin 298m Steel Pylon Towers',
      'Main Suspension Cable Bundles',
      'Aerodynamic Steel Truss Deck',
      'Tuned Mass Dampers in Piers',
      'Fiber Bragg Grating Strain Sensors',
      'Deck Anemometers and Accelerometers',
    ],
    primaryMetrics: [
      { id: 'deckStressMPa', label: 'Mid-Span Steel Stress', unit: 'MPa' },
      { id: 'windVibrationAmplitudeMM', label: 'Resonant Sway', unit: 'mm' },
      { id: 'cableTensionKN', label: 'Main Cable Tension', unit: 'kN' },
      { id: 'liveTrafficLoadTons', label: 'Live Traffic Load', unit: 'tons' },
    ],
  },
  {
    id: 'space_mission',
    name: 'Space Mission Twin',
    group: 'advanced',
    groupLabel: 'Advanced Infrastructure',
    tagline: 'Orbital mechanics, photovoltaic arrays & deep space tracking',
    shortDescription:
      'Simulate low-Earth orbit satellites, ion propulsion thrust vectors, deployable solar wings, star tracker attitude stabilization, and ground DSN link latency.',
    accentColor: '#3B82F6',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    previewIcon: 'Rocket',
    experimentsCount: 7,
    featured: true,
    geographicLocation: {
      name: 'Kennedy Space Orbital Operations',
      region: 'Florida, USA',
      lat: 28.5729,
      lng: -80.649,
    },
    keyComponents: [
      'Modular Spacecraft Core Bus',
      'Articulating Solar Array Wings',
      'Xenon Ion Thruster Pods',
      'Star Tracker & Reaction Wheels',
      'High-Gain S-Band Dish Antenna',
      'Deep Space Relay Network Ground Link',
    ],
    primaryMetrics: [
      { id: 'orbitAltitudeKm', label: 'Orbital Altitude', unit: 'km' },
      { id: 'solarArrayOutputW', label: 'Photovoltaic Power', unit: 'W' },
      { id: 'reactionWheelRPM', label: 'Reaction Wheel Speed', unit: 'RPM' },
      { id: 'downlinkSignalDbm', label: 'Telemetry Link Strength', unit: 'dBm' },
    ],
  },
  {
    id: 'disaster_management',
    name: 'Disaster Management Twin',
    group: 'advanced',
    groupLabel: 'Disaster Management',
    tagline: 'Emergency operations, disaster shelters, backup power & rescue logistics',
    shortDescription:
      'Coordinate multi-agency Emergency Operations Centres, resilient community shelters, emergency access corridors, backup power/water grids, and rapid public warning systems.',
    accentColor: '#D85D65',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    previewIcon: 'ShieldAlert',
    experimentsCount: 6,
    geographicLocation: {
      name: 'Sendai Emergency Operations District',
      region: 'Tohoku, Japan',
      lat: 38.2682,
      lng: 140.8694,
    },
    keyComponents: [
      'Emergency Operations Centre (EOC)',
      'Resilient Disaster Shelter Complex',
      'Emergency Access Road Corridor',
      'Backup Microgrid & Water Cisterns',
      'Public Warning Sirens & SatCom',
      'Triage Medical Stabilization Pods',
    ],
    primaryMetrics: [
      { id: 'shelterCapacityUsed', label: 'Shelter Occupancy', unit: '%' },
      { id: 'backupPowerHours', label: 'EOC Power Reserve', unit: 'hrs' },
      { id: 'corridorClearance', label: 'Access Corridor Status', unit: '%' },
      { id: 'commsUptime', label: 'SatCom Dispatch Uptime', unit: '%' },
    ],
  },
];

// Helper to look up environment metadata
export function getEnvironmentMetadata(id: TwinEnvironmentId): EnvironmentMetadata {
  const found = ENVIRONMENTS_CATALOG.find((e) => e.id === id);
  return found || ENVIRONMENTS_CATALOG[0];
}

// ----------------------------------------------------------------------------
// Universal Sensor Telemetry Calculation Engine for All 16 Environments
// ----------------------------------------------------------------------------
export function calculateSimulatedTelemetry(
  envId: TwinEnvironmentId,
  state: Record<string, any>
): SensorReading[] {
  const readings: SensorReading[] = [];

  switch (envId) {
    case 'smart_city': {
      const traffic = Number(state.trafficDensity ?? 45);
      const solar = Number(state.solarGenerationKW ?? 140);
      const aqi = Number(state.airQualityIndex ?? 42);
      const water = Number(state.waterReservoirLevel ?? 78);

      readings.push({
        id: 'city_traffic',
        label: 'Traffic Density Index',
        value: Math.round(traffic),
        unit: '%',
        status: traffic > 80 ? 'alert' : traffic > 60 ? 'warning' : 'normal',
        trend: traffic > 50 ? 'up' : 'stable',
        minSafe: 0,
        maxSafe: 75,
        description: 'Aggregate roadway saturation derived from inductive loop counts.',
      });
      readings.push({
        id: 'city_solar',
        label: 'Solar Photovoltaic Generation',
        value: Math.round(solar),
        unit: 'kW',
        status: solar < 50 ? 'warning' : 'normal',
        trend: solar > 100 ? 'up' : 'down',
        minSafe: 40,
        maxSafe: 250,
        description: 'Real-time output across municipal commercial rooftop arrays.',
      });
      readings.push({
        id: 'city_aqi',
        label: 'Urban Air Quality (AQI)',
        value: Math.round(aqi),
        unit: 'AQI',
        status: aqi > 100 ? 'alert' : aqi > 50 ? 'warning' : 'normal',
        trend: aqi > 70 ? 'up' : 'stable',
        minSafe: 0,
        maxSafe: 80,
        description: 'Fine particulate matter PM2.5 and nitrogen dioxide concentration.',
      });
      readings.push({
        id: 'city_water',
        label: 'Reservoir Storage Level',
        value: Math.round(water),
        unit: '%',
        status: water < 30 ? 'alert' : water < 50 ? 'warning' : 'normal',
        trend: 'stable',
        minSafe: 40,
        maxSafe: 100,
        description: 'Potable water supply volume at central municipal reservoir towers.',
      });
      break;
    }

    case 'smart_factory': {
      const isRunning = Boolean(state.isRunning ?? true);
      const speed = Number(state.conveyorSpeedMps ?? 1.2);
      const cncTemp = Number(state.cncMachineTempC ?? 58);
      const units = Number(state.actualUnitsPerHour ?? (isRunning ? Math.round(speed * 180) : 0));
      const defect = Number(state.qualityDefectRatePercent ?? 1.2);

      readings.push({
        id: 'factory_cnc_temp',
        label: 'CNC Spindle Temperature',
        value: Math.round(cncTemp),
        unit: '°C',
        status: cncTemp > 85 ? 'alert' : cncTemp > 70 ? 'warning' : 'normal',
        trend: isRunning ? 'up' : 'down',
        minSafe: 20,
        maxSafe: 80,
        description: 'Continuous thermal thermocouple measurement on high-speed cutter.',
      });
      readings.push({
        id: 'factory_output',
        label: 'Production Throughput',
        value: units,
        unit: 'u/hr',
        status: units < 100 ? 'warning' : 'normal',
        trend: 'stable',
        minSafe: 120,
        maxSafe: 450,
        description: 'Finished units passing optical QC and packaged per hour.',
      });
      readings.push({
        id: 'factory_defects',
        label: 'Optical QC Defect Rate',
        value: Number(defect.toFixed(1)),
        unit: '%',
        status: defect > 5 ? 'alert' : defect > 3 ? 'warning' : 'normal',
        trend: defect > 2 ? 'up' : 'stable',
        minSafe: 0,
        maxSafe: 2.5,
        description: 'Vision scanner dimensional tolerance mismatch percentage.',
      });
      readings.push({
        id: 'factory_speed',
        label: 'Main Conveyor Speed',
        value: Number(speed.toFixed(2)),
        unit: 'm/s',
        status: speed > 2.5 ? 'warning' : 'normal',
        trend: 'stable',
        minSafe: 0.5,
        maxSafe: 2.2,
        description: 'Linear belt velocity feeding parts to articulating robotic station.',
      });
      break;
    }

    case 'data_center': {
      const workload = Number(state.serverWorkloadPercent ?? 65);
      const pue = Number(state.powerUsageEffectiveness ?? 1.28);
      const cpuTemp = Number(state.cpuGpuAvgTempC ?? 54);
      const net = Number(state.networkThroughputGbps ?? 48);

      readings.push({
        id: 'dc_pue',
        label: 'Power Usage Effectiveness (PUE)',
        value: Number(pue.toFixed(2)),
        unit: 'PUE',
        status: pue > 1.6 ? 'alert' : pue > 1.4 ? 'warning' : 'normal',
        trend: pue > 1.35 ? 'up' : 'stable',
        minSafe: 1.05,
        maxSafe: 1.35,
        description: 'Total facility electrical draw divided by IT compute equipment power.',
      });
      readings.push({
        id: 'dc_cpu_temp',
        label: 'Server Core Average Temperature',
        value: Math.round(cpuTemp),
        unit: '°C',
        status: cpuTemp > 80 ? 'alert' : cpuTemp > 70 ? 'warning' : 'normal',
        trend: workload > 70 ? 'up' : 'stable',
        minSafe: 30,
        maxSafe: 75,
        description: 'Die thermal junction average across top-of-rack blades.',
      });
      readings.push({
        id: 'dc_workload',
        label: 'Cluster Compute Utilization',
        value: Math.round(workload),
        unit: '%',
        status: workload > 90 ? 'warning' : 'normal',
        trend: 'up',
        minSafe: 10,
        maxSafe: 85,
        description: 'Aggregate virtual core and GPU thread pool utilization.',
      });
      readings.push({
        id: 'dc_network',
        label: 'Backbone Fiber Throughput',
        value: Math.round(net),
        unit: 'Gbps',
        status: net > 85 ? 'warning' : 'normal',
        trend: 'stable',
        minSafe: 5,
        maxSafe: 90,
        description: 'Ingress and egress data packets across core spine-leaf switches.',
      });
      break;
    }

    // Default universal calculations for all other 13 environments
    default: {
      const p1 = Number(state.primaryVar1 ?? 64);
      const p2 = Number(state.primaryVar2 ?? 118);
      const p3 = Number(state.primaryVar3 ?? 96);
      const p4 = Number(state.primaryVar4 ?? 1.2);

      readings.push({
        id: `${envId}_efficiency`,
        label: 'Operational System Efficiency',
        value: Math.min(100, Math.max(10, Math.round(p1))),
        unit: '%',
        status: p1 < 50 ? 'alert' : p1 < 75 ? 'warning' : 'normal',
        trend: p1 > 80 ? 'up' : 'stable',
        minSafe: 65,
        maxSafe: 100,
        description: 'Calculated performance index based on physical conservation bounds.',
      });
      readings.push({
        id: `${envId}_energy`,
        label: 'System Power / Energy Load',
        value: Math.round(p2),
        unit: 'kW',
        status: p2 > 180 ? 'warning' : 'normal',
        trend: 'stable',
        minSafe: 20,
        maxSafe: 200,
        description: 'Continuous power draw across active actuators and sensory nodes.',
      });
      readings.push({
        id: `${envId}_health`,
        label: 'Structural / Environmental Health',
        value: Math.min(100, Math.round(p3)),
        unit: 'pts',
        status: p3 < 60 ? 'alert' : p3 < 80 ? 'warning' : 'normal',
        trend: 'stable',
        minSafe: 70,
        maxSafe: 100,
        description: 'Integrity metric synthesized from live vibration, stress, and sensor metrics.',
      });
      readings.push({
        id: `${envId}_throughput`,
        label: 'Active Process Flow Rate',
        value: Number(p4.toFixed(1)),
        unit: 'x',
        status: 'normal',
        trend: 'up',
        minSafe: 0.5,
        maxSafe: 3.0,
        description: 'Dynamic output rate of the primary functional subsystem.',
      });
      break;
    }
  }

  return readings;
}

// ----------------------------------------------------------------------------
// Universal Failure Scenarios for Any Environment
// ----------------------------------------------------------------------------
export function getFailureScenariosForEnv(envId: TwinEnvironmentId): FailureScenarioOption[] {
  switch (envId) {
    case 'smart_city':
      return [
        {
          id: 'city_grid_blackout',
          title: 'Metropolitan Grid Blackout',
          severity: 'catastrophic',
          triggerParameter: 'solarGenerationKW',
          triggerValue: 0,
          consequences: [
            'All traffic signals default to emergency flash or offline',
            'Substation transformers trip on sudden inductive surge',
            'Hospital switches to emergency diesel backup generator within 8 seconds',
          ],
          recoveryProtocol: [
            'Reroute regional HVDC interconnect power',
            'Prioritize critical hospital and water pumping substations',
            'Gradually synchronize municipal solar inverters to prevent phase mismatch',
          ],
        },
        {
          id: 'city_water_burst',
          title: 'Main Arterial Water Pipe Rupture',
          severity: 'severe',
          triggerParameter: 'waterPressurePSI',
          triggerValue: 12,
          consequences: [
            'Pressure drops from 65 PSI to 12 PSI across two residential wards',
            'Cavitation warning triggers on booster pump motors',
            'Water reservoir level rapidly depletes at 800 L/min',
          ],
          recoveryProtocol: [
            'Isolate sector gate valve SV-402 via supervisory SCADA command',
            'Reroute flow through secondary redundant 400mm bypass line',
            'Throttle pump speeds to prevent impeller vapor damage',
          ],
        },
      ];

    case 'smart_factory':
      return [
        {
          id: 'factory_thermal_runaway',
          title: 'CNC Spindle Thermal Runaway',
          severity: 'catastrophic',
          triggerParameter: 'cncMachineTempC',
          triggerValue: 105,
          consequences: [
            'Spindle bearing thermal expansion causes tool chattering',
            'Part surface tolerance exceeds allowable ±0.02mm threshold',
            'Automatic emergency E-STOP halts all conveyor feeder lines',
          ],
          recoveryProtocol: [
            'Engage high-pressure mist coolant chillers',
            'Inspect spindle runout and bearing radial play',
            'Recalibrate zero-datum coordinates after temperature cools below 40°C',
          ],
        },
        {
          id: 'factory_robot_stall',
          title: '6-Axis Articulated Joint Stall',
          severity: 'moderate',
          triggerParameter: 'robotArmCycleHz',
          triggerValue: 0,
          consequences: [
            'Joint 3 servo motor experiences over-current fault',
            'Workpieces accumulate and jam on upstream transfer belt',
            'Throughput plummets from 350 to 0 units/hr',
          ],
          recoveryProtocol: [
            'Reset robot servo drive amplifier fault flags',
            'Clear conveyor buffer lane and verify mechanical clearances',
            'Resume trajectory interpolation in low-speed teach mode before full-auto',
          ],
        },
      ];

    case 'data_center':
      return [
        {
          id: 'dc_chiller_cascade',
          title: 'Dual CRAC Chiller Unit Failure',
          severity: 'catastrophic',
          triggerParameter: 'cracCoolingCapacityKW',
          triggerValue: 15,
          consequences: [
            'Cold-aisle static air pressure drops from 25 Pa to 2 Pa',
            'Blade rack exhaust temperature spikes to 88°C in under 90 seconds',
            'CPU cores undergo aggressive thermal frequency throttling (3.8 GHz -> 800 MHz)',
          ],
          recoveryProtocol: [
            'Spin up secondary emergency chilled water accumulator pumps',
            'Migrate hypervisor virtual machines to standby data hall nodes',
            'Open cold-aisle roof dampers for emergency ambient air convection',
          ],
        },
      ];

    default:
      return [
        {
          id: `${envId}_overload`,
          title: 'Subsystem Overload & Thermal Surge',
          severity: 'severe',
          triggerParameter: 'primaryVar1',
          triggerValue: 15,
          consequences: [
            'Operating parameters breach primary safety threshold',
            'Cascade vibration stresses mechanical linkages',
            'Overall system efficiency drops below 25%',
          ],
          recoveryProtocol: [
            'Throttling input energy rate by 50%',
            'Re-engage auxiliary cooling loop',
            'Perform dynamic state stabilization check',
          ],
        },
        {
          id: `${envId}_comm_loss`,
          title: 'Telemetry Bus Drop & Sensor Timeout',
          severity: 'moderate',
          triggerParameter: 'primaryVar3',
          triggerValue: 40,
          consequences: [
            'Supervisory control defaults to fail-safe autonomous mode',
            'Live sensor telemetry operates on predictive kalman estimation',
            'Non-essential ancillary operations temporarily paused',
          ],
          recoveryProtocol: [
            'Reboot telemetry CAN/Ethernet bridge',
            'Verify sensor heartbeat packets across all drops',
            'Restore full closed-loop control',
          ],
        },
      ];
  }
}

// ----------------------------------------------------------------------------
// Universal What-If Scenarios
// ----------------------------------------------------------------------------
export function getWhatIfScenariosForEnv(envId: TwinEnvironmentId): WhatIfScenarioOption[] {
  switch (envId) {
    case 'smart_city':
      return [
        {
          id: 'city_whatif_rushhour',
          title: 'What if traffic surges by 80% during heavy rain?',
          description:
            'Simulate combined adverse road friction and peak commuter vehicular volume.',
          parameterChanges: { trafficDensity: 90, weather: 'rainy' },
          expectedVisualImpact:
            'Vehicles queue at intersections, signal cycle times extend, rainwater reflections appear on asphalt.',
          affectedComponents: ['Traffic Intersections', 'Road Network', 'Streetlights'],
          recommendedSolution:
            'Dynamically extend green wave timing on major avenues and dispatch rapid-transit bus lanes.',
        },
        {
          id: 'city_whatif_heatwave',
          title: 'What if an extreme heatwave strikes during peak afternoon?',
          description:
            'Evaluate cooling demand spike and rooftop solar generation limits.',
          parameterChanges: { weather: 'heatwave', solarGenerationKW: 240 },
          expectedVisualImpact:
            'Solar panels glow bright yellow; grid demand jumps to 280kW; reservoir drops as municipal irrigation fires.',
          affectedComponents: ['Solar Microgrid', 'Substation', 'Water Reservoir'],
          recommendedSolution:
            'Activate smart thermal storage chillers and shed non-essential municipal pump loads.',
        },
      ];

    case 'smart_factory':
      return [
        {
          id: 'factory_whatif_2x_speed',
          title: 'What if conveyor speed is doubled to 2.8 m/s?',
          description:
            'Push line speed to maximum to meet an emergency shipment deadline.',
          parameterChanges: { conveyorSpeedMps: 2.8, targetUnitsPerHour: 450 },
          expectedVisualImpact:
            'Packages sprint across belt; robotic arm articulates rapidly; spindle temp rises from 58°C to 82°C.',
          affectedComponents: ['Conveyor Belt', '6-Axis Robot', 'CNC Milling Center'],
          recommendedSolution:
            'Increase cutting fluid flow rate and schedule preventative bearing relubrication.',
        },
      ];

    case 'data_center':
      return [
        {
          id: 'dc_whatif_ai_burst',
          title: 'What if a massive AI LLM training run scales to 100% load?',
          description:
            'Observe how heat dissipation and power consumption respond when all GPU nodes run matrix operations.',
          parameterChanges: { serverWorkloadPercent: 98, activeServerRacks: 16 },
          expectedVisualImpact:
            'Server rack LEDs flash intensely green and red; PDU power hits 180kW; CRAC fans ramp to full speed.',
          affectedComponents: ['Server Racks', 'CRAC Chiller Units', 'PDU Units'],
          recommendedSolution:
            'Pre-cool cold aisle to 18°C and enable liquid immersion cooling pumps.',
        },
      ];

    default:
      return [
        {
          id: `${envId}_whatif_surge`,
          title: 'What if operational demand surges by 50%?',
          description:
            'Stress test physical capacity limits under heightened continuous throughput.',
          parameterChanges: { primaryVar1: 85, primaryVar2: 165 },
          expectedVisualImpact:
            'Actuators accelerate, power consumption increases, sensor trend lines climb.',
          affectedComponents: ['Core Actuators', 'Power Distribution', 'Telemetry Units'],
          recommendedSolution:
            'Enable load-balancing across auxiliary subsystems to prevent localized hot-spots.',
        },
      ];
  }
}

// ----------------------------------------------------------------------------
// Universal Predictive Horizons
// ----------------------------------------------------------------------------
export function getPredictiveHorizonsForEnv(
  envId: TwinEnvironmentId,
  state: Record<string, any>
): PredictiveHorizon[] {
  return [
    {
      horizon: '1 Hour',
      predictedEfficiency: 92,
      riskScore: 12,
      potentialBottleneck: 'Minor thermal drift in primary mechanical junctions',
      preventativeAction: 'Ensure baseline coolant circulation rates are sustained',
    },
    {
      horizon: '6 Hours',
      predictedEfficiency: 86,
      riskScore: 28,
      potentialBottleneck: 'Filter pressure differential increasing by 14%',
      preventativeAction: 'Schedule automatic backwash cleaning cycle before peak duty',
    },
    {
      horizon: '24 Hours',
      predictedEfficiency: 79,
      riskScore: 42,
      potentialBottleneck: 'Bearing acoustic vibration indicating progressive lubricant shear',
      preventativeAction: 'Perform preventative lubricant injection and inspect alignment',
    },
  ];
}

// ----------------------------------------------------------------------------
// Universal Missions for All Environments
// ----------------------------------------------------------------------------
export function getMissionsForEnv(envId: TwinEnvironmentId): TwinMission[] {
  switch (envId) {
    case 'smart_city':
      return [
        {
          id: 'city_mission_1',
          tier: 'beginner',
          title: 'Urban Grid Balancing',
          objective:
            'Maintain city traffic density below 55% while keeping solar generation above 120kW.',
          initialSetup: { trafficDensity: 75, solarGenerationKW: 100 },
          targetCriteria: 'Traffic < 55% AND Solar >= 120kW',
          isComplete: (s) => (s.trafficDensity ?? 0) < 55 && (s.solarGenerationKW ?? 0) >= 120,
          scoreCalculation: (s) => {
            const tScore = Math.max(0, 100 - (s.trafficDensity ?? 70));
            const sScore = Math.min(100, ((s.solarGenerationKW ?? 0) / 150) * 100);
            return Math.round((tScore + sScore) / 2);
          },
          hints: [
            'Adjust the traffic signal timing from red to green.',
            'Switch weather to sunny to maximize photovoltaic generation.',
          ],
          feedback: {
            inProgress: 'Traffic flow or solar generation still out of optimal range.',
            completed: 'Outstanding! The metropolitan grid is balanced and clean.',
          },
        },
        {
          id: 'city_mission_2',
          tier: 'advanced',
          title: 'Storm Resilience Protocol',
          objective:
            'Under Rainy weather, prevent traffic congestion from exceeding 60% and ensure water reservoir remains above 70%.',
          initialSetup: { weather: 'rainy', trafficDensity: 80, waterReservoirLevel: 65 },
          targetCriteria: 'Weather == Rainy, Traffic <= 60%, Reservoir >= 70%',
          isComplete: (s) =>
            s.weather === 'rainy' &&
            (s.trafficDensity ?? 0) <= 60 &&
            (s.waterReservoirLevel ?? 0) >= 70,
          scoreCalculation: (s) => 95,
          hints: [
            'Keep public transit active to absorb car volume.',
            'Open stormwater retention valves to capture rainfall into reservoirs.',
          ],
          feedback: {
            inProgress: 'Storm scenario parameters not yet stabilized.',
            completed: 'Resilience mission verified! Urban infrastructure survived intact.',
          },
        },
      ];

    case 'smart_factory':
      return [
        {
          id: 'factory_mission_1',
          tier: 'beginner',
          title: 'High-Efficiency Machining',
          objective:
            'Achieve over 200 units/hr throughput while keeping CNC spindle temperature strictly under 65°C.',
          initialSetup: { isRunning: true, conveyorSpeedMps: 0.8, cncMachineTempC: 75 },
          targetCriteria: 'Throughput >= 200 u/hr AND CNC Temp < 65°C',
          isComplete: (s) =>
            (s.actualUnitsPerHour ?? 0) >= 200 && (s.cncMachineTempC ?? 100) < 65,
          scoreCalculation: (s) => {
            const outScore = Math.min(100, ((s.actualUnitsPerHour ?? 0) / 300) * 100);
            const tempScore = Math.max(0, 100 - ((s.cncMachineTempC ?? 70) - 40) * 2);
            return Math.round((outScore + tempScore) / 2);
          },
          hints: [
            'Tune conveyor speed to approximately 1.4 m/s.',
            'Do not run robot cycle too fast or friction heat will build up.',
          ],
          feedback: {
            inProgress: 'Balance speed against heat dissipation to pass.',
            completed: 'Superb! Production target achieved without thermal degradation.',
          },
        },
      ];

    case 'data_center':
      return [
        {
          id: 'dc_mission_1',
          tier: 'intermediate',
          title: 'Hyperscale PUE Optimization',
          objective:
            'Deliver over 70% server workload capacity while achieving a PUE of 1.30 or lower.',
          initialSetup: {
            serverWorkloadPercent: 75,
            cracCoolingCapacityKW: 50,
            powerUsageEffectiveness: 1.55,
          },
          targetCriteria: 'Workload >= 70% AND PUE <= 1.30',
          isComplete: (s) =>
            (s.serverWorkloadPercent ?? 0) >= 70 &&
            (s.powerUsageEffectiveness ?? 2) <= 1.30,
          scoreCalculation: (s) => {
            const p = s.powerUsageEffectiveness ?? 1.5;
            return Math.round(Math.max(10, Math.min(100, (1.6 - p) * 300)));
          },
          hints: [
            'Increase CRAC chilled water cooling capacity to lower auxiliary fan energy.',
            'Consolidate compute threads onto dense server rack clusters.',
          ],
          feedback: {
            inProgress: 'PUE remains above the 1.30 green tier threshold.',
            completed: 'Green Data Center benchmark reached! Exceptional efficiency.',
          },
        },
      ];

    default:
      return [
        {
          id: `${envId}_mission_general`,
          tier: 'beginner',
          title: 'System Equilibrium Verification',
          objective: 'Stabilize operational efficiency above 80% without triggering sensor alerts.',
          initialSetup: { primaryVar1: 65, primaryVar2: 120 },
          targetCriteria: 'Efficiency >= 80%',
          isComplete: (s) => (s.primaryVar1 ?? 65) >= 80,
          scoreCalculation: (s) => Math.round(s.primaryVar1 ?? 75),
          hints: ['Adjust control sliders towards nominal range.', 'Check for detected anomalies.'],
          feedback: {
            inProgress: 'Calibrating system parameters...',
            completed: 'Mission complete! Subsystem equilibrium achieved.',
          },
        },
      ];
  }
}
