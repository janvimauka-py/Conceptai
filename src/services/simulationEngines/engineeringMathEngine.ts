// ============================================================================
// Transparent Educational Engineering Calculation Engine
// Note: Simplified educational models clearly documented and NEVER presented as
// certified physical engineering designs or real-world safety assessments.
// ============================================================================

export interface RationalRunoffInput {
  runoffCoefficientC: number; // e.g., 0.85 urban asphalt, 0.35 green park
  rainfallIntensityMMHr: number; // I (mm/hr)
  catchmentAreaHectares: number; // A (ha)
  drainageCapacityM3s: number; // design pipe/channel conveyance capacity (m³/s)
  durationMinutes: number; // storm duration (min)
  retentionVolumeM3?: number; // extra retention pond/rainwater tank volume (m³)
}

export interface RationalRunoffResult {
  peakRunoffM3s: number;
  excessRunoffM3s: number;
  totalVolumeM3: number;
  retainedOrDrainedM3: number;
  standingFloodVolumeM3: number;
  estimatedDepthM: number;
  isDrainageOverloaded: boolean;
  formulaString: string;
  assumptions: string[];
}

/**
 * Rational Method Hydrology: Q = (C * I * A) / 360
 * Where:
 *  - Q = estimated peak runoff (m³/s)
 *  - C = weighted dimensionless runoff coefficient [0.1 .. 0.98]
 *  - I = uniform rainfall intensity (mm/hr)
 *  - A = contributing catchment area (hectares, 1 ha = 10,000 m²)
 */
export function computeRationalRunoff(input: RationalRunoffInput): RationalRunoffResult {
  const C = Math.max(0.05, Math.min(0.99, input.runoffCoefficientC));
  const I = Math.max(0, input.rainfallIntensityMMHr);
  const A = Math.max(0.1, input.catchmentAreaHectares);
  const cap = Math.max(0.1, input.drainageCapacityM3s);
  const durSec = Math.max(60, input.durationMinutes * 60);
  const retention = Math.max(0, input.retentionVolumeM3 ?? 0);

  const peakRunoffM3s = Number(((C * I * A) / 360).toFixed(3));
  const excessRunoffM3s = Number(Math.max(0, peakRunoffM3s - cap).toFixed(3));

  const totalVolumeM3 = Math.round(peakRunoffM3s * durSec);
  const drainedVolumeM3 = Math.round(Math.min(peakRunoffM3s, cap) * durSec);
  const retainedOrDrainedM3 = Math.min(totalVolumeM3, drainedVolumeM3 + retention);
  const standingFloodVolumeM3 = Math.max(0, totalVolumeM3 - drainedVolumeM3 - retention);

  // Assume flooding concentrates across lowest 18% of catchment area (topographic depression)
  const lowLyingAreaM2 = A * 10000 * 0.18;
  const estimatedDepthM = Number(Math.min(3.5, standingFloodVolumeM3 / lowLyingAreaM2).toFixed(2));

  return {
    peakRunoffM3s,
    excessRunoffM3s,
    totalVolumeM3,
    retainedOrDrainedM3,
    standingFloodVolumeM3,
    estimatedDepthM,
    isDrainageOverloaded: peakRunoffM3s > cap && estimatedDepthM > 0.03,
    formulaString: `Q = (${C.toFixed(2)} × ${I} mm/hr × ${A} ha) / 360 = ${peakRunoffM3s} m³/s vs. ${cap.toFixed(2)} m³/s capacity`,
    assumptions: [
      `Uniform rainfall intensity (${I} mm/hr) over ${input.durationMinutes} min on ${A} ha catchment.`,
      `Weighted runoff coefficient C = ${C.toFixed(2)} (imperviousness minus infiltration).`,
      'Surface ponding assumed to concentrate across lowest 18% elevation basin.',
      'Simplified steady-state Rational Method; not a certified HEC-RAS hydraulic design.',
    ],
  };
}

export interface ElectricalCircuitInput {
  mainGridAvailable: boolean;
  generatorAvailable: boolean;
  generatorStarted: boolean;
  upsInstalled: boolean;
  upsCapacityKWh: number;
  upsHealthPercent: number; // 0..100 (degraded maintenance reduces usable runtime)
  criticalLoadKW: number; // ICU, ventilators, emergency lighting
  semiCriticalLoadKW: number; // diagnostic imaging, ward power
  nonEssentialLoadKW: number; // decorative lighting, comfort chillers
  circuitSeparationEnabled: boolean; // True = ATS isolates critical bus from non-essential bus
}

export interface ElectricalCircuitResult {
  activeSource: 'MAIN_GRID' | 'UPS_BATTERY' | 'BACKUP_GENERATOR' | 'UNPOWERED_OUTAGE';
  totalConnectedDemandKW: number;
  criticalLoadPowered: boolean;
  semiCriticalLoadPowered: boolean;
  nonEssentialLoadPowered: boolean;
  emergencyLightingActive: boolean;
  upsRuntimeMinutes: number;
  generatorLoadPercent: number;
  isGeneratorOverloaded: boolean;
  assumptions: string[];
}

export function computeElectricalCircuitBalance(
  input: ElectricalCircuitInput
): ElectricalCircuitResult {
  if (input.mainGridAvailable) {
    return {
      activeSource: 'MAIN_GRID',
      totalConnectedDemandKW:
        input.criticalLoadKW + input.semiCriticalLoadKW + input.nonEssentialLoadKW,
      criticalLoadPowered: true,
      semiCriticalLoadPowered: true,
      nonEssentialLoadPowered: true,
      emergencyLightingActive: false,
      upsRuntimeMinutes: Math.round(
        ((input.upsCapacityKWh * (input.upsHealthPercent / 100)) /
          Math.max(1, input.criticalLoadKW)) *
          60
      ),
      generatorLoadPercent: 0,
      isGeneratorOverloaded: false,
      assumptions: [
        'Normal utility grid feeds Essential + Non-Essential main distribution switchboards.',
      ],
    };
  }

  // Utility power failed: determine load seen by backup systems
  const demandOnBackup = input.circuitSeparationEnabled
    ? input.criticalLoadKW
    : input.criticalLoadKW + input.semiCriticalLoadKW;

  const usableUpsKWh = input.upsInstalled
    ? input.upsCapacityKWh * (input.upsHealthPercent / 100)
    : 0;
  const upsRuntimeMinutes =
    usableUpsKWh > 0 ? Math.round((usableUpsKWh / Math.max(1, demandOnBackup)) * 60) : 0;

  if (input.generatorAvailable && input.generatorStarted) {
    // Assume modeled generator rating is 1.4x nominal critical load
    const ratedGeneratorKW = Math.max(50, input.criticalLoadKW * 1.45);
    const loadPct = Math.round((demandOnBackup / ratedGeneratorKW) * 100);
    const overloaded = loadPct > 100;

    return {
      activeSource: overloaded && !input.circuitSeparationEnabled ? 'UPS_BATTERY' : 'BACKUP_GENERATOR',
      totalConnectedDemandKW: demandOnBackup,
      criticalLoadPowered: !overloaded || input.upsHealthPercent > 15,
      semiCriticalLoadPowered: !input.circuitSeparationEnabled && !overloaded,
      nonEssentialLoadPowered: false,
      emergencyLightingActive: true,
      upsRuntimeMinutes,
      generatorLoadPercent: loadPct,
      isGeneratorOverloaded: overloaded,
      assumptions: [
        `Automatic Transfer Switch (ATS) disconnects Non-Essential circuits (${input.nonEssentialLoadKW} kW).`,
        input.circuitSeparationEnabled
          ? 'Dedicated Essential Critical Branch isolates ICU/Life-Safety loads from generator overload.'
          : 'Without branch isolation, semi-critical loads remain coupled to backup bus.',
      ],
    };
  }

  // Generator failed or offline — rely solely on UPS battery
  const upsCanCarry = input.upsInstalled && usableUpsKWh > 1 && input.upsHealthPercent > 10;
  return {
    activeSource: upsCanCarry ? 'UPS_BATTERY' : 'UNPOWERED_OUTAGE',
    totalConnectedDemandKW: upsCanCarry ? demandOnBackup : 0,
    criticalLoadPowered: upsCanCarry,
    semiCriticalLoadPowered: false,
    nonEssentialLoadPowered: false,
    emergencyLightingActive: upsCanCarry,
    upsRuntimeMinutes,
    generatorLoadPercent: 0,
    isGeneratorOverloaded: false,
    assumptions: [
      upsCanCarry
        ? `Battery UPS supports critical circuits for ~${upsRuntimeMinutes} min at ${input.upsHealthPercent}% battery state-of-health.`
        : 'UPS unavailable/depleted and generator offline: critical circuits lose electrical supply.',
    ],
  };
}

export interface HydraulicNetworkInput {
  inflowLpm: number;
  demandLpm: number;
  leakageLpm: number;
  tankCapacityLiters: number;
  currentLevelPct: number;
  backupPumpsOnline: boolean;
}

export interface HydraulicNetworkResult {
  netFlowLpm: number;
  pressurePSI: number;
  hoursRemainingAtNetDrain: number;
  cavitationRisk: boolean;
  supplyShortage: boolean;
}

export function computeHydraulicNetworkBalance(
  input: HydraulicNetworkInput
): HydraulicNetworkResult {
  const effectiveInflow = input.backupPumpsOnline ? input.inflowLpm * 1.35 : input.inflowLpm;
  const totalOutflow = input.demandLpm + input.leakageLpm;
  const netFlowLpm = Math.round(effectiveInflow - totalOutflow);

  const storedLiters = (input.currentLevelPct / 100) * input.tankCapacityLiters;
  const hoursRemainingAtNetDrain =
    netFlowLpm < 0 ? Number((storedLiters / Math.abs(netFlowLpm) / 60).toFixed(1)) : 99;

  const leakPenalty = input.leakageLpm > 120 ? (input.leakageLpm / Math.max(1, totalOutflow)) * 38 : 0;
  const rawPSI = 32 + (input.currentLevelPct / 100) * 34 + (input.backupPumpsOnline ? 8 : 0) - leakPenalty;
  const pressurePSI = Math.round(Math.max(6, Math.min(82, rawPSI)));

  return {
    netFlowLpm,
    pressurePSI,
    hoursRemainingAtNetDrain,
    cavitationRisk: input.currentLevelPct < 22,
    supplyShortage: pressurePSI < 28 || input.currentLevelPct < 25,
  };
}

export interface ThermalHVACInput {
  ambientTempC: number;
  hvacPowered: boolean;
  redundantChillerOnline: boolean;
  coolRoofOrShade: boolean;
  internalHeatGainC: number; // equipment/occupants
}

export interface ThermalHVACResult {
  indoorTempC: number;
  roofSurfaceTempC: number;
  thermalAlert: boolean;
}

export function computeThermalHVACBalance(input: ThermalHVACInput): ThermalHVACResult {
  const roofOffset = input.coolRoofOrShade ? 4 : 18;
  const roofSurfaceTempC = Math.round(input.ambientTempC + roofOffset);

  if (!input.hvacPowered) {
    const indoor = Math.round(
      Math.max(21, input.ambientTempC * 0.85 + input.internalHeatGainC * 0.65 - (input.coolRoofOrShade ? 2.5 : 0))
    );
    return {
      indoorTempC: indoor,
      roofSurfaceTempC,
      thermalAlert: indoor >= 27,
    };
  }

  const coolingCapacityOffset = input.redundantChillerOnline ? 2.5 : 0;
  const indoor = Math.round(Math.max(20, 21.5 + Math.max(0, input.ambientTempC - 35) * 0.35 - coolingCapacityOffset));
  return {
    indoorTempC: indoor,
    roofSurfaceTempC,
    thermalAlert: indoor >= 27,
  };
}
