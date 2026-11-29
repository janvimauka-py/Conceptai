import { DataCenterState, SimulationHealth } from '../../types/digitalTwin';

export const INITIAL_DATACENTER_STATE: DataCenterState = {
  serverWorkloadPercent: 55, // 55% compute load
  activeServerRacks: 12,
  cpuGpuAvgTempC: 46, // 46 °C
  cracCoolingCapacityKW: 80, // 80 kW cooling capacity
  cracAirflowCFM: 14500,
  powerUsageEffectiveness: 1.28, // PUE 1.28 (modern standard)
  totalPowerDrawKW: 195,
  networkThroughputGbps: 42,
  storageIops: 125000,
  storageCapacityUsedPercent: 68,
  activeScenario: null,
  health: 'optimal',
};

export function computeDataCenterSimulation(current: DataCenterState): DataCenterState {
  // 1. IT Power Consumption: compute wattage from active racks & workload
  const itPowerKW = Math.round(current.activeServerRacks * (10 + (current.serverWorkloadPercent / 100) * 14));

  // 2. Heat Generation & Temperature Dynamics
  // Heat generated = IT power. If cooling capacity < IT power, thermal accumulation occurs.
  const coolingDeficit = itPowerKW - current.cracCoolingCapacityKW;
  const baseThermal = 34 + (current.serverWorkloadPercent * 0.35);
  const thermalStress = coolingDeficit > 0 ? coolingDeficit * 0.8 : coolingDeficit * 0.15;
  const cpuTemp = Math.min(105, Math.max(30, Math.round(baseThermal + thermalStress)));

  // 3. Cooling Power Consumption & PUE calculation
  const coolingPowerKW = Math.round(current.cracCoolingCapacityKW * 0.45 + (cpuTemp > 75 ? 25 : 0));
  const totalPower = itPowerKW + coolingPowerKW + 12; // 12kW lighting/PDU losses
  const pue = Number((totalPower / Math.max(1, itPowerKW)).toFixed(2));

  // 4. Network and Storage dynamic scaling with workload
  const network = Math.min(100, Math.round((current.serverWorkloadPercent / 100) * 85));
  const iops = Math.round(20000 + (current.serverWorkloadPercent / 100) * 280000);

  // 5. Scenarios Application
  let health: SimulationHealth = 'optimal';
  let finalTemp = cpuTemp;
  let finalPower = totalPower;

  if (current.activeScenario === 'server_overload') {
    finalTemp = 89;
    health = 'critical';
  } else if (current.activeScenario === 'cooling_failure') {
    finalTemp = 98;
    health = 'critical';
  } else if (current.activeScenario === 'network_congestion') {
    health = 'warning';
  } else if (current.activeScenario === 'power_failure') {
    finalPower = 45; // running on emergency diesel UPS only
    health = 'critical';
  } else if (current.activeScenario === 'storage_shortage') {
    health = 'warning';
  } else if (finalTemp > 78 || pue > 1.6) {
    health = finalTemp > 90 || pue > 1.9 ? 'critical' : 'warning';
  }

  return {
    ...current,
    cpuGpuAvgTempC: finalTemp,
    totalPowerDrawKW: finalPower,
    powerUsageEffectiveness: pue,
    networkThroughputGbps: current.activeScenario === 'network_congestion' ? 98 : network,
    storageIops: iops,
    storageCapacityUsedPercent: current.activeScenario === 'storage_shortage' ? 96 : current.storageCapacityUsedPercent,
    health,
  };
}

export const DATACENTER_SCENARIOS = [
  {
    id: 'server_overload',
    name: 'Sudden Compute Spike & Server Overload',
    description: 'High-frequency batch training model causes CPU and GPU core utilization to spike to 98%, stressing thermal buffers.',
    apply: (state: DataCenterState): DataCenterState => ({
      ...state,
      serverWorkloadPercent: 98,
      activeScenario: 'server_overload',
    }),
  },
  {
    id: 'cooling_failure',
    name: 'CRAC Chiller Loop Pump Failure',
    description: 'Computer Room Air Handler (CRAC) pump trips, dropping cooling capacity by 70% and triggering thermal throttling.',
    apply: (state: DataCenterState): DataCenterState => ({
      ...state,
      cracCoolingCapacityKW: 25,
      activeScenario: 'cooling_failure',
    }),
  },
  {
    id: 'network_congestion',
    name: 'Top-of-Rack Switch Incast Congestion',
    description: 'Storage replication and multi-node gradient synchronization saturate 100Gbps spine-leaf fiber trunks.',
    apply: (state: DataCenterState): DataCenterState => ({
      ...state,
      networkThroughputGbps: 98,
      activeScenario: 'network_congestion',
    }),
  },
  {
    id: 'power_failure',
    name: 'Utility Feed Drop & UPS Transfer',
    description: 'Main 480V three-phase grid power drops. Static transfer switches shift critical server loads to battery flywheel UPS.',
    apply: (state: DataCenterState): DataCenterState => ({
      ...state,
      totalPowerDrawKW: 60,
      activeScenario: 'power_failure',
    }),
  },
  {
    id: 'storage_shortage',
    name: 'NVMe SAN Near-Full Capacity Warning',
    description: 'Unpruned distributed database checkpoint logs push flash array utilization to 96%, threatening write lockups.',
    apply: (state: DataCenterState): DataCenterState => ({
      ...state,
      storageCapacityUsedPercent: 96,
      activeScenario: 'storage_shortage',
    }),
  },
];
