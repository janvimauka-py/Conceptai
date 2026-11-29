import assert from 'node:assert/strict';
import {
  computeRationalRunoff,
  computeElectricalCircuitBalance,
  computeHydraulicNetworkBalance,
  computeThermalHVACBalance,
} from '../src/services/simulationEngines/engineeringMathEngine';

// 1. Verify Rational Method Q = (C * I * A) / 360
const runoff = computeRationalRunoff({
  runoffCoefficientC: 0.85,
  rainfallIntensityMMHr: 120,
  catchmentAreaHectares: 15,
  drainageCapacityM3s: 2.2,
  durationMinutes: 60,
  retentionVolumeM3: 0,
});
// Q = (0.85 * 120 * 15) / 360 = 1530 / 360 = 4.25 m^3/s
assert.equal(runoff.peakRunoffM3s, 4.25, 'Rational runoff Q calculation mismatch');
assert.equal(runoff.excessRunoffM3s, 2.05, 'Excess runoff calculation mismatch');
assert.equal(runoff.isDrainageOverloaded, true, 'Overloaded state should be true');

// Verify flood depth decreases when retention/culvert capacity improves
const mitigatedRunoff = computeRationalRunoff({
  runoffCoefficientC: 0.55,
  rainfallIntensityMMHr: 120,
  catchmentAreaHectares: 15,
  drainageCapacityM3s: 3.6,
  durationMinutes: 60,
  retentionVolumeM3: 1500,
});
assert.ok(
  mitigatedRunoff.estimatedDepthM < runoff.estimatedDepthM,
  'Mitigated runoff should yield lower flood depth'
);

// 2. Verify Hospital Electrical Load Separation & UPS / Generator logic
const unisolatedBlackout = computeElectricalCircuitBalance({
  mainGridAvailable: false,
  generatorAvailable: false,
  generatorStarted: false,
  upsInstalled: true,
  upsCapacityKWh: 120,
  upsHealthPercent: 85,
  criticalLoadKW: 90,
  semiCriticalLoadKW: 110,
  nonEssentialLoadKW: 200,
  circuitSeparationEnabled: false,
});
assert.equal(unisolatedBlackout.activeSource, 'UPS_BATTERY');
assert.equal(unisolatedBlackout.nonEssentialLoadPowered, false);
assert.equal(unisolatedBlackout.semiCriticalLoadPowered, false);

const isolatedWithGen = computeElectricalCircuitBalance({
  mainGridAvailable: false,
  generatorAvailable: true,
  generatorStarted: true,
  upsInstalled: true,
  upsCapacityKWh: 120,
  upsHealthPercent: 95,
  criticalLoadKW: 90,
  semiCriticalLoadKW: 110,
  nonEssentialLoadKW: 200,
  circuitSeparationEnabled: true,
});
assert.equal(isolatedWithGen.activeSource, 'BACKUP_GENERATOR');
assert.equal(isolatedWithGen.criticalLoadPowered, true);
assert.equal(isolatedWithGen.isGeneratorOverloaded, false);

// 3. Verify Hydraulic & Thermal Balances
const leakHyd = computeHydraulicNetworkBalance({
  inflowLpm: 500,
  demandLpm: 600,
  leakageLpm: 350,
  tankCapacityLiters: 200000,
  currentLevelPct: 20,
  backupPumpsOnline: false,
});
assert.equal(leakHyd.cavitationRisk, true);
assert.equal(leakHyd.supplyShortage, true);

const hvacFail = computeThermalHVACBalance({
  ambientTempC: 39,
  hvacPowered: false,
  redundantChillerOnline: false,
  coolRoofOrShade: false,
  internalHeatGainC: 4,
});
assert.equal(hvacFail.thermalAlert, true);

console.log('ALL ENGINEERING MATH ENGINE VERIFICATIONS PASSED.');
