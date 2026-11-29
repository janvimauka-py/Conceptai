import { SmartFactoryState, SimulationHealth } from '../../types/digitalTwin';

export const INITIAL_FACTORY_STATE: SmartFactoryState = {
  isRunning: true,
  conveyorSpeedMps: 1.2, // 1.2 m/s
  robotArmCycleHz: 1.0, // 1.0 cycle/sec
  targetUnitsPerHour: 250,
  actualUnitsPerHour: 245,
  cncMachineTempC: 48, // 48 °C normal
  vibrationMMs: 1.8, // 1.8 mm/s normal
  qualityDefectRatePercent: 0.8, // 0.8%
  factoryPowerKW: 185,
  hydraulicPressureBar: 160,
  warehouseCapacityUtilized: 62,
  activeScenario: null,
  health: 'optimal',
};

export function computeFactorySimulation(current: SmartFactoryState): SmartFactoryState {
  if (!current.isRunning) {
    return {
      ...current,
      actualUnitsPerHour: 0,
      factoryPowerKW: 18, // idle baseline
      cncMachineTempC: Math.max(26, current.cncMachineTempC - 0.5),
      vibrationMMs: 0.1,
      health: 'optimal',
    };
  }

  // 1. Friction & temperature mechanics based on mechanical speeds
  const speedLoad = current.conveyorSpeedMps * 18;
  const robotLoad = current.robotArmCycleHz * 24;
  const baseTemp = 32 + speedLoad + robotLoad;

  // 2. Machine vibration dynamics
  const vibration = Number((0.6 + (current.conveyorSpeedMps * 1.5) + (current.robotArmCycleHz * 1.8)).toFixed(1));

  // 3. Output calculation
  let rawOutput = Math.round(
    (current.conveyorSpeedMps * 95 + current.robotArmCycleHz * 125) * 0.95
  );

  // 4. Defect rate increases sharply with excessive mechanical speed or thermal stress
  let defectRate = 0.4;
  if (current.conveyorSpeedMps > 2.0) defectRate += (current.conveyorSpeedMps - 2.0) * 4.2;
  if (baseTemp > 75) defectRate += (baseTemp - 75) * 0.25;
  if (vibration > 6.0) defectRate += 2.8;

  // 5. Thermal throttling
  if (baseTemp > 85) {
    rawOutput = Math.round(rawOutput * 0.65); // automatic protective throttling
  }

  // 6. Power consumption
  const power = Math.round(45 + (current.conveyorSpeedMps * 45) + (current.robotArmCycleHz * 65));

  // 7. Scenarios Application
  let health: SimulationHealth = 'optimal';
  let finalTemp = baseTemp;
  let finalDefect = Number(defectRate.toFixed(2));

  if (current.activeScenario === 'machine_overheating') {
    finalTemp = 104;
    health = 'critical';
    rawOutput = Math.round(rawOutput * 0.4);
  } else if (current.activeScenario === 'production_slowdown') {
    rawOutput = 75;
    health = 'warning';
  } else if (current.activeScenario === 'robot_malfunction') {
    finalDefect = 12.8;
    health = 'critical';
  } else if (current.activeScenario === 'inspection_failure') {
    finalDefect = 8.5;
    health = 'critical';
  } else if (current.activeScenario === 'production_delay') {
    health = 'warning';
  } else if (finalTemp > 80 || finalDefect > 5.0) {
    health = finalTemp > 95 || finalDefect > 9.0 ? 'critical' : 'warning';
  }

  return {
    ...current,
    actualUnitsPerHour: rawOutput,
    cncMachineTempC: Math.round(finalTemp),
    vibrationMMs: vibration,
    qualityDefectRatePercent: finalDefect,
    factoryPowerKW: power,
    health,
  };
}

export const FACTORY_SCENARIOS = [
  {
    id: 'machine_overheating',
    name: 'CNC Spindle Overheating',
    description: 'Coolant circulation blockage causes CNC milling head temperature to spike past 100°C, risking spindle seizure.',
    apply: (state: SmartFactoryState): SmartFactoryState => ({
      ...state,
      cncMachineTempC: 104,
      vibrationMMs: 8.4,
      activeScenario: 'machine_overheating',
    }),
  },
  {
    id: 'production_slowdown',
    name: 'Intralogistics Bottleneck',
    description: 'Conveyor drive roller slippage reduces line throughput by over 60%, halting downstream palletizing.',
    apply: (state: SmartFactoryState): SmartFactoryState => ({
      ...state,
      conveyorSpeedMps: 0.4,
      activeScenario: 'production_slowdown',
    }),
  },
  {
    id: 'robot_malfunction',
    name: 'Articulated Robot Joint Misalignment',
    description: 'Encoder drift on Joint 3 causes component placement deviation and spikes assembly defect rates.',
    apply: (state: SmartFactoryState): SmartFactoryState => ({
      ...state,
      robotArmCycleHz: 0.3,
      qualityDefectRatePercent: 12.5,
      activeScenario: 'robot_malfunction',
    }),
  },
  {
    id: 'inspection_failure',
    name: 'Optical Quality Camera Desync',
    description: 'Surface flaw detection sensor lens dust contamination allows unverified parts into the shipping stream.',
    apply: (state: SmartFactoryState): SmartFactoryState => ({
      ...state,
      qualityDefectRatePercent: 8.9,
      activeScenario: 'inspection_failure',
    }),
  },
  {
    id: 'production_delay',
    name: 'Raw Material Delivery Delay',
    description: 'Warehouse automated retrieval crane timeout pauses production feeder lines for 45 minutes.',
    apply: (state: SmartFactoryState): SmartFactoryState => ({
      ...state,
      targetUnitsPerHour: 120,
      activeScenario: 'production_delay',
    }),
  },
];
