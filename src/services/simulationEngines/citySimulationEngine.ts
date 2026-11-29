import { SmartCityState, SimulationHealth } from '../../types/digitalTwin';

export const INITIAL_CITY_STATE: SmartCityState = {
  weather: 'sunny',
  trafficDensity: 45, // 45%
  trafficSignalState: 'green',
  streetlightBrightness: 20, // daytime
  solarGenerationKW: 420,
  gridPowerDemandKW: 850,
  waterReservoirLevel: 78, // 78%
  waterPressurePSI: 65,
  airQualityIndex: 48, // Good AQI
  co2EmissionsPPM: 380,
  publicTransitFleetActive: 80,
  congestionIndex: 32,
  activeScenario: null,
  health: 'optimal',
};

export function computeCitySimulation(current: SmartCityState): SmartCityState {
  // 1. Solar generation based on weather
  let solar = 450;
  if (current.weather === 'rainy') solar = 110;
  else if (current.weather === 'night') solar = 0;
  else if (current.weather === 'heatwave') solar = 540;

  // 2. Streetlight power & automatic night activation
  const streetlights = current.weather === 'night' ? Math.max(85, current.streetlightBrightness) : current.streetlightBrightness;
  const streetlightPowerKW = streetlights * 2.8;

  // 3. Traffic congestion calculation
  const signalMultiplier = current.trafficSignalState === 'red' ? 1.6 : current.trafficSignalState === 'yellow' ? 1.25 : 0.75;
  const transitDampener = (current.publicTransitFleetActive / 100) * 25;
  const rawCongestion = current.trafficDensity * signalMultiplier - transitDampener;
  const congestionIndex = Math.min(100, Math.max(5, Math.round(rawCongestion)));

  // 4. Power Demand
  let baseDemand = 750 + streetlightPowerKW + (congestionIndex * 2.4);
  if (current.weather === 'heatwave') baseDemand += 380; // heavy AC usage

  // 5. Environmental AQI & CO2
  const weatherWash = current.weather === 'rainy' ? 25 : 0;
  const aqi = Math.min(300, Math.max(20, Math.round(35 + (congestionIndex * 1.4) + (current.trafficDensity * 0.5) - weatherWash)));
  const co2 = Math.round(370 + (congestionIndex * 2.2));

  // 6. Water Infrastructure
  let waterPressure = current.waterPressurePSI;
  let waterLevel = current.waterReservoirLevel;
  if (current.weather === 'rainy') {
    waterLevel = Math.min(100, waterLevel + 0.1);
  } else if (current.weather === 'heatwave') {
    waterPressure = Math.max(35, waterPressure - 0.2);
  }

  // 7. Scenarios Override Application
  let health: SimulationHealth = 'optimal';
  if (current.activeScenario === 'congestion') {
    baseDemand += 120;
    health = 'warning';
  } else if (current.activeScenario === 'power_outage') {
    baseDemand = 120; // grid collapsed
    solar = 0;
    health = 'critical';
  } else if (current.activeScenario === 'water_shortage') {
    waterLevel = 18;
    waterPressure = 22;
    health = 'critical';
  } else if (current.activeScenario === 'high_pollution') {
    health = 'critical';
  } else if (current.activeScenario === 'heavy_rainfall') {
    health = 'warning';
  } else if (congestionIndex > 75 || aqi > 150) {
    health = congestionIndex > 90 || aqi > 200 ? 'critical' : 'warning';
  }

  return {
    ...current,
    streetlightBrightness: streetlights,
    solarGenerationKW: solar,
    gridPowerDemandKW: Math.round(baseDemand),
    congestionIndex,
    airQualityIndex: current.activeScenario === 'high_pollution' ? 245 : aqi,
    co2EmissionsPPM: current.activeScenario === 'high_pollution' ? 620 : co2,
    waterReservoirLevel: Math.round(waterLevel),
    waterPressurePSI: Math.round(waterPressure),
    health,
  };
}

export const CITY_SCENARIOS = [
  {
    id: 'congestion',
    name: 'Heavy Traffic Congestion',
    description: 'A major intersection signal locks red, flooding surrounding arterial streets and causing cascading transit delays.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      trafficDensity: 92,
      trafficSignalState: 'red',
      activeScenario: 'congestion',
    }),
  },
  {
    id: 'power_outage',
    name: 'Citywide Power Outage',
    description: 'Substation transformer failure drops main regional grid transmission; emergency battery banks active.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      gridPowerDemandKW: 0,
      solarGenerationKW: 0,
      trafficSignalState: 'red',
      activeScenario: 'power_outage',
    }),
  },
  {
    id: 'water_shortage',
    name: 'Water Distribution Shortage',
    description: 'Main aqueduct supply pressure drops to critical threshold, triggering municipal rationing alerts.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      waterReservoirLevel: 14,
      waterPressurePSI: 18,
      activeScenario: 'water_shortage',
    }),
  },
  {
    id: 'high_pollution',
    name: 'Thermal Inversion & High Pollution',
    description: 'Atmospheric stagnation traps particulate matter and vehicular exhaust, sending AQI above hazardous levels.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      airQualityIndex: 260,
      co2EmissionsPPM: 640,
      activeScenario: 'high_pollution',
    }),
  },
  {
    id: 'heavy_rainfall',
    name: 'Heavy Storm & Urban Flooding',
    description: 'Torrential downpour reduces vehicular speed and road traction while rapidly filling stormwater drainage reservoirs.',
    apply: (state: SmartCityState): SmartCityState => ({
      ...state,
      weather: 'rainy',
      trafficDensity: 75,
      waterReservoirLevel: 98,
      activeScenario: 'heavy_rainfall',
    }),
  },
];
