import {
  SmartCityState,
  SimulationHealth,
  InfrastructureFailure,
  EngineeringSolution,
} from '../../types/digitalTwin';

export const ENGINEERING_SOLUTIONS: EngineeringSolution[] = [
  {
    id: 'permeable_drainage',
    title: 'Permeable Pavement & High-Flow Storm Culverts',
    category: 'hydrology',
    description:
      'Expands stormwater drainage channel intake by +65% and adds bioswale retention basins along arterial avenues.',
    physicalImpact: 'Lowers flood depth by up to 1.4m and clears tunnel & lower roadway inundation.',
    costTier: 'Medium',
  },
  {
    id: 'substation_flood_berm',
    title: 'Flood-Proof Substation Berm & Auxiliary Sump Pumps',
    category: 'electrical',
    description:
      'Erects a 1.8m perimeter flood barrier around the 400kV substation with automated high-head dewatering pumps.',
    physicalImpact: 'Prevents switchgear water short-circuit up to 1.8m external river surge.',
    costTier: 'Medium',
  },
  {
    id: 'microgrid_bess',
    title: 'Utility Microgrid BESS & Transformer Liquid Cooling',
    category: 'electrical',
    description:
      'Dispatches 500kW lithium battery peak-shaving and forced-oil transformer radiator cooling.',
    physicalImpact: 'Drops transformer core temp by 22°C and eliminates heatwave brownouts.',
    costTier: 'High',
  },
  {
    id: 'bridge_tuned_dampers',
    title: 'Aerodynamic Bridge Tuned Mass Dampers',
    category: 'structural',
    description:
      'Activates hydraulic tuned mass dampers inside main suspension pylons to counter vortex shedding.',
    physicalImpact: 'Reduces lateral cable-stayed bridge resonant sway by 72% during gales.',
    costTier: 'High',
  },
  {
    id: 'pipeline_bypass_valve',
    title: 'SCADA Gate Valve Isolation & Redundant Bypass Loop',
    category: 'hydraulic',
    description:
      'Automatically closes ruptured sector valves and pressurizes the secondary 400mm ductile-iron bypass main.',
    physicalImpact: 'Restores municipal mains pressure above 55 PSI within 30 seconds.',
    costTier: 'Low',
  },
];

export const INITIAL_CITY_STATE: SmartCityState = {
  weather: 'sunny',
  trafficDensity: 42,
  trafficSignalState: 'green',
  streetlightBrightness: 20,
  solarGenerationKW: 460,
  gridPowerDemandKW: 820,
  waterReservoirLevel: 82,
  waterPressurePSI: 64,
  airQualityIndex: 38,
  co2EmissionsPPM: 385,
  publicTransitFleetActive: 85,
  congestionIndex: 28,
  activeScenario: null,
  health: 'optimal',
  rainfallMMHr: 0,
  ambientTempC: 24,
  windSpeedKmh: 18,
  drainageCapacityPercent: 85,
  floodWaterLevelM: 0,
  pipelineLeakActive: false,
  showUndergroundXRay: false,
  bridgeSwayMM: 12,
  transformerTempC: 48,
  windGenerationKW: 210,
  deployedSolutions: [],
  detectedFailures: [],
};

export function computeCitySimulation(current: SmartCityState): SmartCityState {
  const solutions = current.deployedSolutions || [];
  const hasPermeableDrainage = solutions.includes('permeable_drainage');
  const hasSubstationBerm = solutions.includes('substation_flood_berm');
  const hasMicrogridBess = solutions.includes('microgrid_bess');
  const hasBridgeDampers = solutions.includes('bridge_tuned_dampers');
  const hasPipelineBypass = solutions.includes('pipeline_bypass_valve');

  // 1. Rainfall & Hydrology Runoff Calculation
  const rain =
    current.weather === 'rainy'
      ? Math.max(25, current.rainfallMMHr)
      : current.rainfallMMHr;
  const effectiveDrainage = Math.min(
    160,
    current.drainageCapacityPercent + (hasPermeableDrainage ? 65 : 0)
  );
  // Flood water level (m): accumulates when rainfall (mm/hr) exceeds effective drainage capacity
  const runoffSurplus = Math.max(0, rain - effectiveDrainage * 0.52);
  const floodWaterLevelM = Number(Math.min(3.2, runoffSurplus * 0.032).toFixed(2));

  // 2. Solar & Wind Generation
  let solar = 480;
  if (current.weather === 'rainy' || rain > 20) solar = 120;
  else if (current.weather === 'night') solar = 0;
  else if (current.weather === 'heatwave' || current.ambientTempC > 35) solar = 560;

  let windKW = 0;
  const wind = current.windSpeedKmh;
  if (wind >= 10 && wind <= 95) {
    windKW = Math.round(Math.min(620, Math.pow(wind / 18, 1.8) * 140));
  } else if (wind > 95) {
    // High-wind cut-out protection brake engaged
    windKW = 0;
  }

  // 3. Streetlights & Traffic Physics
  const streetlights =
    current.weather === 'night'
      ? Math.max(90, current.streetlightBrightness)
      : current.streetlightBrightness;
  const streetlightPowerKW = streetlights * 2.6;

  const signalMultiplier =
    current.trafficSignalState === 'red'
      ? 1.6
      : current.trafficSignalState === 'yellow'
      ? 1.25
      : 0.78;
  const floodTrafficPenalty = floodWaterLevelM > 0.4 ? floodWaterLevelM * 24 : 0;
  const transitDampener = (current.publicTransitFleetActive / 100) * 24;
  const rawCongestion =
    current.trafficDensity * signalMultiplier + floodTrafficPenalty - transitDampener;
  const congestionIndex = Math.min(100, Math.max(5, Math.round(rawCongestion)));

  // 4. Power Grid Demand & Transformer Thermal Model
  let baseDemand = 720 + streetlightPowerKW + congestionIndex * 2.2;
  const temp = current.weather === 'heatwave' ? Math.max(39, current.ambientTempC) : current.ambientTempC;
  if (temp > 28) {
    baseDemand += (temp - 28) * 32; // AC cooling surge
  }
  if (hasMicrogridBess) {
    baseDemand = Math.max(400, baseDemand - 280); // Peak shaving
  }

  const rawTransformerTemp =
    26 + temp * 0.45 + (baseDemand / 1200) * 32 - (hasMicrogridBess ? 22 : 0);
  const transformerTempC = Math.round(Math.max(25, Math.min(115, rawTransformerTemp)));

  // 5. Bridge Structural Dynamics
  const rawSway = Math.pow(wind / 25, 2.1) * 18;
  const bridgeSwayMM = Math.round(hasBridgeDampers ? rawSway * 0.28 : rawSway);

  // 6. Water Mains & Reservoir Level
  let waterLevel = current.waterReservoirLevel;
  let waterPressure = current.waterPressurePSI;
  if (rain > 25) {
    waterLevel = Math.min(100, Math.round(waterLevel + rain * 0.12));
  } else if (temp > 34) {
    waterLevel = Math.max(15, Math.round(waterLevel - (temp - 32) * 1.4));
  }

  if (current.pipelineLeakActive && !hasPipelineBypass) {
    waterPressure = 16;
    waterLevel = Math.max(12, waterLevel - 18);
  } else if (current.pipelineLeakActive && hasPipelineBypass) {
    waterPressure = 58;
  } else if (current.activeScenario === 'water_shortage') {
    waterLevel = 16;
    waterPressure = 21;
  } else {
    waterPressure = Math.round(45 + (waterLevel / 100) * 24);
  }

  // 7. Air Quality & Emissions
  const weatherWash = rain > 15 ? 24 : 0;
  const windDispersal = wind > 25 ? 12 : 0;
  const dryDust = temp > 36 && rain === 0 ? 35 : 0;
  const aqi = Math.min(
    300,
    Math.max(
      18,
      Math.round(
        28 +
          congestionIndex * 1.15 +
          current.trafficDensity * 0.35 +
          dryDust -
          weatherWash -
          windDispersal
      )
    )
  );
  const co2 = Math.round(372 + congestionIndex * 2.1);

  // 8. Identify Active Infrastructure Failures & Physical Diagnoses
  const detectedFailures: InfrastructureFailure[] = [];

  if (floodWaterLevelM >= 0.45) {
    detectedFailures.push({
      id: 'fail_urban_flooding',
      componentId: 'drainage_network',
      componentName: 'Stormwater Drainage Channels & Underpass',
      severity: floodWaterLevelM >= 1.1 ? 'critical' : 'warning',
      physicalCause: `Rainfall runoff (${rain} mm/hr) exceeds drainage conveyance (${Math.round(effectiveDrainage)}%), backing up river & road culverts.`,
      physicalEffect: `${floodWaterLevelM}m standing floodwater inundates lower roads, railway ballast, and hillside tunnel entrance.`,
      recommendedSolutionId: 'permeable_drainage',
      recommendedSolutionTitle: 'Deploy Permeable Pavement & High-Flow Culverts',
    });
  }

  if (floodWaterLevelM >= 0.75 && !hasSubstationBerm) {
    detectedFailures.push({
      id: 'fail_substation_flood',
      componentId: 'grid_substation',
      componentName: '400kV Distribution Substation',
      severity: 'critical',
      physicalCause: `Floodwaters (${floodWaterLevelM}m) breached ground-level switchgear bays, causing ground-fault arc risk.`,
      physicalEffect: 'Substation trips offline; residential district experiences localized blackout.',
      recommendedSolutionId: 'substation_flood_berm',
      recommendedSolutionTitle: 'Install Flood-Proof Berm & Sump Pumps',
    });
  }

  if (transformerTempC >= 82 || current.activeScenario === 'power_outage') {
    detectedFailures.push({
      id: 'fail_grid_overload',
      componentId: 'grid_substation',
      componentName: 'HV Transformer & Transmission Corridor',
      severity: transformerTempC >= 92 || current.activeScenario === 'power_outage' ? 'critical' : 'warning',
      physicalCause: `Peak grid demand (${Math.round(baseDemand)} kW) at ${temp}°C ambient pushes winding temperature to ${transformerTempC}°C.`,
      physicalEffect: 'Overhead transmission lines sag thermally; voltage brownout threatens hospital & water pump motors.',
      recommendedSolutionId: 'microgrid_bess',
      recommendedSolutionTitle: 'Activate Microgrid BESS & Transformer Cooling',
    });
  }

  if (bridgeSwayMM >= 160) {
    detectedFailures.push({
      id: 'fail_bridge_resonance',
      componentId: 'cable_bridge',
      componentName: 'River Cable-Stayed Bridge & Wind Turbines',
      severity: bridgeSwayMM >= 240 ? 'critical' : 'warning',
      physicalCause: `Sustained ${wind} km/h crosswinds induce vortex-shedding oscillation (${bridgeSwayMM}mm lateral sway) and wind turbine cut-out.`,
      physicalEffect: 'Bridge lanes restricted for heavy transit; unbraced utility poles experience tension fatigue.',
      recommendedSolutionId: 'bridge_tuned_dampers',
      recommendedSolutionTitle: 'Engage Aerodynamic Bridge Tuned Mass Dampers',
    });
  }

  if (current.pipelineLeakActive && !hasPipelineBypass) {
    detectedFailures.push({
      id: 'fail_pipeline_burst',
      componentId: 'underground_pipeline',
      componentName: 'Underground 400mm Water Main & Pump Station',
      severity: 'critical',
      physicalCause: 'Subsurface soil shift fractured primary pressurized potable trunk line.',
      physicalEffect: `Mains pressure collapsed to ${waterPressure} PSI; hospital & fire hydrants lose supply head.`,
      recommendedSolutionId: 'pipeline_bypass_valve',
      recommendedSolutionTitle: 'Close SCADA Isolation Valve & Open Bypass Loop',
    });
  }

  if (waterLevel < 28) {
    detectedFailures.push({
      id: 'fail_water_depletion',
      componentId: 'water_tower',
      componentName: 'Municipal Reservoir & Pumping Station',
      severity: 'critical',
      physicalCause: `Reservoir storage fell to ${waterLevel}% due to drought evaporation or uncontained main rupture.`,
      physicalEffect: 'Pump intake cavitation warning; municipal water rationing required.',
      recommendedSolutionId: 'pipeline_bypass_valve',
      recommendedSolutionTitle: 'Engage SCADA Flow Conservation & Bypass Routing',
    });
  }

  if (current.activeScenario === 'transit_failure' || current.publicTransitFleetActive < 40) {
    detectedFailures.push({
      id: 'fail_public_transit',
      componentId: 'metro_transit_hub',
      componentName: 'Metro Rail & Electric Bus Transit Network',
      severity: current.publicTransitFleetActive < 25 ? 'critical' : 'warning',
      physicalCause: `Metro traction feeder trip & bus depot dispatch stall dropped active transit fleet to ${current.publicTransitFleetActive}%.`,
      physicalEffect: 'Commuters shift to private cars, spiking avenue traffic density and signal queue delays.',
      recommendedSolutionId: 'microgrid_bess',
      recommendedSolutionTitle: 'Restore Transit Traction Microgrid & Rapid Shuttle Dispatch',
    });
  }

  // Compute overall SimulationHealth
  const hasCritical = detectedFailures.some((f) => f.severity === 'critical');
  const hasWarning = detectedFailures.some((f) => f.severity === 'warning');
  let health: SimulationHealth = hasCritical
    ? 'critical'
    : hasWarning || congestionIndex > 75 || aqi > 150
    ? 'warning'
    : 'optimal';

  const substationBlackout =
    current.activeScenario === 'power_outage' ||
    (floodWaterLevelM >= 0.75 && !hasSubstationBerm);

  return {
    ...current,
    rainfallMMHr: rain,
    ambientTempC: temp,
    streetlightBrightness: streetlights,
    solarGenerationKW: substationBlackout ? 0 : solar,
    windGenerationKW: substationBlackout ? 0 : windKW,
    gridPowerDemandKW: substationBlackout ? 110 : Math.round(baseDemand),
    congestionIndex,
    airQualityIndex: current.activeScenario === 'high_pollution' ? 245 : aqi,
    co2EmissionsPPM: current.activeScenario === 'high_pollution' ? 620 : co2,
    waterReservoirLevel: Math.round(waterLevel),
    waterPressurePSI: Math.round(waterPressure),
    floodWaterLevelM,
    bridgeSwayMM,
    transformerTempC,
    detectedFailures,
    health,
  };
}

export const CITY_SCENARIOS = [
  {
    id: 'flash_flood',
    name: 'Cloudburst Flash Flood & River Overflow',
    description:
      'Torrential 125 mm/hr rainfall overwhelms municipal storm drains, overflowing the river onto low-lying roads, tunnel, and substation.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      weather: 'rainy',
      rainfallMMHr: 125,
      windSpeedKmh: 58,
      ambientTempC: 19,
      drainageCapacityPercent: 55,
      pipelineLeakActive: false,
      activeScenario: 'flash_flood',
    }),
  },
  {
    id: 'heatwave_grid_surge',
    name: 'Extreme Heatwave & Grid Overload',
    description:
      '44°C heat dome surges residential and commercial HVAC demand, pushing substation transformers toward thermal failure.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      weather: 'heatwave',
      rainfallMMHr: 0,
      ambientTempC: 44,
      windSpeedKmh: 12,
      trafficDensity: 68,
      pipelineLeakActive: false,
      activeScenario: 'heatwave_grid_surge',
    }),
  },
  {
    id: 'cyclone_wind_storm',
    name: 'Severe Cyclone & Bridge Structural Sway',
    description:
      '112 km/h coastal gale forces wind turbines into emergency pitch braking and excites resonant sway on the river bridge.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      weather: 'rainy',
      rainfallMMHr: 65,
      windSpeedKmh: 112,
      ambientTempC: 17,
      pipelineLeakActive: false,
      activeScenario: 'cyclone_wind_storm',
    }),
  },
  {
    id: 'pipeline_rupture',
    name: 'Underground Water Main Rupture',
    description:
      'Subsurface trunk pipeline bursts beneath the main avenue, dropping city water pressure and flooding the trench.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      weather: 'sunny',
      rainfallMMHr: 0,
      pipelineLeakActive: true,
      showUndergroundXRay: true,
      activeScenario: 'pipeline_rupture',
    }),
  },
  {
    id: 'power_outage',
    name: 'Citywide Grid Blackout',
    description:
      'Substation circuit breaker cascade disconnects bulk transmission; hospital switches to emergency diesel UPS.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      trafficSignalState: 'red',
      activeScenario: 'power_outage',
    }),
  },
  {
    id: 'water_shortage',
    name: 'Prolonged Drought & Reservoir Depletion',
    description:
      'Extended dry heat depletes the municipal reservoir to 16%, triggering pump cavitation alarms.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      weather: 'heatwave',
      rainfallMMHr: 0,
      ambientTempC: 40,
      waterReservoirLevel: 16,
      pipelineLeakActive: false,
      activeScenario: 'water_shortage',
    }),
  },
  {
    id: 'transit_failure',
    name: 'Public Transit & Metro Signal Failure',
    description:
      'Automated metro signaling fault stalls rapid transit trains, pushing commuters onto arterial roads and causing gridlock.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      weather: 'sunny',
      publicTransitFleetActive: 22,
      trafficDensity: 88,
      trafficSignalState: 'yellow',
      activeScenario: 'transit_failure',
    }),
  },
];
