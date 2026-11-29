import { TwinMission, WhatIfScenarioOption } from '../../types/digitalTwin';

// ============================================================================
// 1. SMART CITY MISSIONS & WHAT-IF
// ============================================================================
export const CITY_WHAT_IF_SCENARIOS: WhatIfScenarioOption[] = [
  {
    id: 'city_signals_lock_red',
    title: 'What if all main traffic signals lock Red?',
    description: 'Simulates a central traffic management software glitch where critical downtown signals freeze in red state.',
    parameterChanges: { trafficSignalState: 'red', trafficDensity: 70 },
    expectedVisualImpact: 'Vehicles stall at intersections, gridlock queues lengthen, and localized emissions spike.',
    affectedComponents: ['Arterial Intersections', 'Bus Transit Lines', 'Emergency Vehicle Routes', 'Urban Air Quality'],
    recommendedSolution: 'Switch traffic control to distributed fail-safe flashing yellow mode and boost public transit frequency.',
  },
  {
    id: 'city_heatwave_surge',
    title: 'What if a severe heatwave hits the city?',
    description: 'Simulates ambient temperatures exceeding 42°C, causing widespread domestic air conditioning and water demand to peak.',
    parameterChanges: { weather: 'heatwave', trafficDensity: 60, waterPressurePSI: 42 },
    expectedVisualImpact: 'Power demand surges beyond 1100 kW, water reservoir draw spikes, solar panels reach peak generation.',
    affectedComponents: ['Electrical Substation', 'Water Reservoir & Pressure Pumps', 'Air Pollution Index'],
    recommendedSolution: 'Activate distributed battery energy storage (BESS), dispatch solar peaking reserves, and throttle non-essential municipal pumps.',
  },
  {
    id: 'city_night_transition',
    title: 'What if the city transitions to Night Mode?',
    description: 'Simulates sundown: solar generation ceases, ambient streetlight grid powers on to 90%, and traffic density tapers.',
    parameterChanges: { weather: 'night', streetlightBrightness: 90, trafficDensity: 25 },
    expectedVisualImpact: 'Streetlights glow across all streets, solar drops to 0 kW, vehicular headlights illuminate roadways.',
    affectedComponents: ['Lighting Distribution Grid', 'Solar Farms', 'Traffic Congestion Index'],
    recommendedSolution: 'Utilize night-rate base power and stored solar battery reserves to efficiently power illumination.',
  },
];

export const CITY_MISSIONS: TwinMission[] = [
  {
    id: 'city_mission_1',
    tier: 'beginner',
    title: 'Traffic Congestion Alleviation',
    objective: 'Reduce citywide congestion index below 35% without shutting down the city.',
    initialSetup: { trafficDensity: 75, trafficSignalState: 'red', publicTransitFleetActive: 40 },
    targetCriteria: 'Congestion Index ≤ 35% and Traffic Signal is Green',
    isComplete: (state) => state.congestionIndex <= 35 && state.trafficSignalState === 'green',
    feedback: {
      inProgress: 'Congestion remains high. Switch signals to Green and scale up Public Transit fleets.',
      completed: 'Outstanding urban traffic management! Congestion index reduced to optimal levels.',
    },
  },
  {
    id: 'city_mission_2',
    tier: 'intermediate',
    title: 'Peak Grid Balancing during Heatwave',
    objective: 'Keep grid power demand below 950 kW during a heatwave by balancing solar generation and streetlights.',
    initialSetup: { weather: 'heatwave', streetlightBrightness: 80 },
    targetCriteria: 'Grid Power Demand ≤ 950 kW during Heatwave',
    isComplete: (state) => state.weather === 'heatwave' && state.gridPowerDemandKW <= 950 && state.streetlightBrightness <= 30,
    feedback: {
      inProgress: 'Grid load is strained. Dim unneeded daytime streetlights to reduce municipal draw.',
      completed: 'Excellent energy engineering! Grid load stabilized under extreme weather stress.',
    },
  },
  {
    id: 'city_mission_3',
    tier: 'advanced',
    title: 'Clean Air Restoration (AQI < 60)',
    objective: 'Bring Air Quality Index below 60 AQI while managing moderate traffic density.',
    initialSetup: { trafficDensity: 70, publicTransitFleetActive: 20 },
    targetCriteria: 'Air Quality Index ≤ 60 AQI and Public Transit ≥ 70%',
    isComplete: (state) => state.airQualityIndex <= 60 && state.publicTransitFleetActive >= 70,
    feedback: {
      inProgress: 'Air quality is poor. Maximize public transit fleet to reduce private vehicular emissions.',
      completed: 'Air quality restored! Urban emissions drastically diminished through sustainable transit.',
    },
  },
];

// ============================================================================
// 2. SMART FACTORY MISSIONS & WHAT-IF
// ============================================================================
export const FACTORY_WHAT_IF_SCENARIOS: WhatIfScenarioOption[] = [
  {
    id: 'factory_conveyor_max',
    title: 'What if conveyor speed is forced to maximum (2.8 m/s)?',
    description: 'Pushes mechanical drives to limit to maximize immediate hourly part delivery.',
    parameterChanges: { conveyorSpeedMps: 2.8, robotArmCycleHz: 2.0 },
    expectedVisualImpact: 'Rapid package stream, CNC spindle temperature increases into warning threshold, optical inspection defect alerts spike.',
    affectedComponents: ['Conveyor Rollers', 'Robotic Grippers', 'Optical Quality Sorter', 'Drive Motors'],
    recommendedSolution: 'Throttle conveyor to 1.4–1.8 m/s to preserve mechanical stability and maintain defect rates below 1%.',
  },
  {
    id: 'factory_thermal_coolant_loss',
    title: 'What if machine cooling fails under full load?',
    description: 'Simulates coolant line pressure loss during active multi-axis milling operations.',
    parameterChanges: { cncMachineTempC: 98, vibrationMMs: 7.8 },
    expectedVisualImpact: 'Milling spindle housing glows amber-red, excessive vibration warnings, automated safety throttling kicks in.',
    affectedComponents: ['Spindle Bearings', 'Tool Head', 'Hydraulic Cooling Loop'],
    recommendedSolution: 'Immediately throttle cycle speed, check coolant flow sensors, and execute thermal dissipation dwell.',
  },
];

export const FACTORY_MISSIONS: TwinMission[] = [
  {
    id: 'factory_mission_1',
    tier: 'beginner',
    title: 'Production Line Initialization',
    objective: 'Start the production system and achieve at least 200 units/hour within safe thermal limits.',
    initialSetup: { isRunning: false, conveyorSpeedMps: 0.5, robotArmCycleHz: 0.5 },
    targetCriteria: 'Factory Running, Output ≥ 200 units/hr, CNC Temp ≤ 70°C',
    isComplete: (state) => state.isRunning && state.actualUnitsPerHour >= 200 && state.cncMachineTempC <= 70,
    feedback: {
      inProgress: 'Production line is offline or under-target. Turn on system and tune conveyor & robot speeds.',
      completed: 'Factory line initialized with high throughput and nominal temperatures!',
    },
  },
  {
    id: 'factory_mission_2',
    tier: 'intermediate',
    title: 'Zero-Defect Quality Optimization',
    objective: 'Drive quality defect rate below 1.0% while maintaining at least 220 units/hour output.',
    initialSetup: { conveyorSpeedMps: 2.6, robotArmCycleHz: 1.8 },
    targetCriteria: 'Defect Rate ≤ 1.0% and Actual Output ≥ 220 units/hr',
    isComplete: (state) => state.qualityDefectRatePercent <= 1.0 && state.actualUnitsPerHour >= 220,
    feedback: {
      inProgress: 'Defects are too high. Reduce excessive conveyor jitter to between 1.2–1.6 m/s.',
      completed: 'Precision engineering triumph! High speed maintained with near-zero defects.',
    },
  },
  {
    id: 'factory_mission_3',
    tier: 'advanced',
    title: 'Energy-Efficient Manufacturing',
    objective: 'Achieve at least 250 units/hr while limiting total factory power consumption under 190 kW.',
    initialSetup: { conveyorSpeedMps: 2.2, robotArmCycleHz: 2.2 },
    targetCriteria: 'Output ≥ 250 units/hr and Power ≤ 190 kW',
    isComplete: (state) => state.actualUnitsPerHour >= 250 && state.factoryPowerKW <= 190,
    feedback: {
      inProgress: 'Power draw exceeds 190 kW. Balance robotic cadence and line speed to find optimal efficiency.',
      completed: 'Lean manufacturing goal achieved! High productivity balanced with minimal energy consumption.',
    },
  },
];

// ============================================================================
// 3. DATA CENTER MISSIONS & WHAT-IF
// ============================================================================
export const DATACENTER_WHAT_IF_SCENARIOS: WhatIfScenarioOption[] = [
  {
    id: 'dc_crac_half_capacity',
    title: 'What if CRAC cooling capacity drops by 50%?',
    description: 'Simulates maintenance outage of primary centrifugal chillers during active cloud workloads.',
    parameterChanges: { cracCoolingCapacityKW: 35 },
    expectedVisualImpact: 'Thermal exhaust turns red, server exhaust temperatures climb rapidly past 80°C, PUE increases.',
    affectedComponents: ['Chilled Water Pumps', 'Hot Aisle Containment', 'Server CPU Throttling'],
    recommendedSolution: 'Migrate non-critical container workloads to secondary facility or increase airflow velocity.',
  },
  {
    id: 'dc_compute_surge_100',
    title: 'What if compute demand jumps to 95%?',
    description: 'Simulates viral global traffic spike saturating GPU inference clusters.',
    parameterChanges: { serverWorkloadPercent: 95, networkThroughputGbps: 92 },
    expectedVisualImpact: 'Server LEDs flash intensely, network throughput near line-rate limit, total power surges.',
    affectedComponents: ['PDU Busways', 'Spine Switches', 'GPU Cluster Racks'],
    recommendedSolution: 'Scale cooling capacity to 120 kW to accommodate heat and enable dynamic workload shedding.',
  },
];

export const DATACENTER_MISSIONS: TwinMission[] = [
  {
    id: 'dc_mission_1',
    tier: 'beginner',
    title: 'Thermal Equilibrium Stabilization',
    objective: 'Ensure server core temperatures remain below 50°C under moderate 60% workload.',
    initialSetup: { serverWorkloadPercent: 60, cracCoolingCapacityKW: 40 },
    targetCriteria: 'CPU Temp ≤ 50°C and Workload ≥ 60%',
    isComplete: (state) => state.cpuGpuAvgTempC <= 50 && state.serverWorkloadPercent >= 60,
    feedback: {
      inProgress: 'Server temperature is too warm. Increase CRAC cooling capacity to match thermal output.',
      completed: 'Thermal equilibrium achieved! Cooling capacity matches IT thermal dissipation.',
    },
  },
  {
    id: 'dc_mission_2',
    tier: 'intermediate',
    title: 'Eco-PUE Efficiency Tuning',
    objective: 'Optimize data center operations to achieve an industry-leading PUE score under 1.25.',
    initialSetup: { cracCoolingCapacityKW: 120, serverWorkloadPercent: 40 },
    targetCriteria: 'PUE ≤ 1.25 and CPU Temp ≤ 65°C',
    isComplete: (state) => state.powerUsageEffectiveness <= 1.25 && state.cpuGpuAvgTempC <= 65,
    feedback: {
      inProgress: 'PUE is elevated because cooling capacity is over-provisioned relative to server workload.',
      completed: 'Hyperscale-tier efficiency! Power usage effectiveness (PUE) optimized below 1.25.',
    },
  },
  {
    id: 'dc_mission_3',
    tier: 'advanced',
    title: 'High-Density Surge Defense',
    objective: 'Safely handle a 90% compute workload surge while keeping total power below 260 kW and temps below 72°C.',
    initialSetup: { serverWorkloadPercent: 90, cracCoolingCapacityKW: 60 },
    targetCriteria: 'Workload ≥ 90%, Temp ≤ 72°C, Power ≤ 260 kW',
    isComplete: (state) => state.serverWorkloadPercent >= 90 && state.cpuGpuAvgTempC <= 72 && state.totalPowerDrawKW <= 260,
    feedback: {
      inProgress: 'Racks are overheating or exceeding power allocation. Fine-tune active racks and cooling balance.',
      completed: 'Masterful infrastructure orchestration! Heavy compute surge handled safely.',
    },
  },
];
