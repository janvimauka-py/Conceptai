import {
  EngineeringAnalysisReport,
  EngineeringEventOption,
  EngineeringSolutionSpec,
  HumanCharacterSpec,
  HumanImpactStage,
  InteriorFloorSpec,
} from '../../types/digitalTwin';
import {
  computeElectricalCircuitBalance,
  computeHydraulicNetworkBalance,
  computeThermalHVACBalance,
  ElectricalCircuitResult,
  HydraulicNetworkResult,
  ThermalHVACResult,
} from './engineeringMathEngine';

export type HospitalEventId =
  | 'normal'
  | 'power_failure'
  | 'backup_failure_stress'
  | 'hvac_failure'
  | 'water_failure'
  | 'fire_evacuation'
  | 'equipment_fault'
  | 'icu_emergency'
  | 'oxygen_interruption'
  | 'ambulance_surge'
  | 'bed_shortage';

export interface HospitalSimulationState {
  eventId: HospitalEventId;
  stage: HumanImpactStage;
  appliedSolutions: string[];
  // Underlying physical states
  mainGridAvailable: boolean;
  generatorAvailable: boolean;
  generatorStarted: boolean;
  upsInstalled: boolean;
  upsHealthPercent: number;
  circuitSeparationEnabled: boolean;
  hvacPowered: boolean;
  redundantChillerOnline: boolean;
  waterStoragePercent: number;
  waterLeakActive: boolean;
  backupPumpsOnline: boolean;
  fireAlarmActive: boolean;
  smokeZoneActive: boolean;
  mriEquipmentFault: boolean;
  // Computed transparent results
  electrical: ElectricalCircuitResult;
  hydraulic: HydraulicNetworkResult;
  thermal: ThermalHVACResult;
}

export const HOSPITAL_FLOORS: InteriorFloorSpec[] = [
  {
    floorNumber: 0,
    label: 'Floor 1: ER, MRI, Switchgear & Gen Room',
    rooms: ['Emergency Triage', 'MRI & CT Diagnostics', 'Pharmacy', 'Switchgear & UPS', 'Backup Generator'],
    cameraPosition: [3.2, 8.5, 11.2],
    cameraTarget: [1.5, 1.0, -0.5],
  },
  {
    floorNumber: 1,
    label: 'Floor 2: ICU Room, OR & General Wards',
    rooms: ['Intensive Care Unit (ICU)', 'Operating Theatre', 'Nursing Station', 'General Wards'],
    cameraPosition: [-1.8, 6.8, 3.4],
    cameraTarget: [-4.6, 4.4, -2.3],
  },
];

export const HOSPITAL_EVENTS: EngineeringEventOption[] = [
  {
    id: 'power_failure',
    title: 'Hospital Simulation 1: Main Electricity Failure',
    category: 'Electrical Continuity',
    shortDescription:
      'Main utility grid supply becomes unavailable. Emergency lighting activates, modeled UPS supports critical loads while general circuits drop until backup generator transfers.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'power_failure' },
  },
  {
    id: 'backup_failure_stress',
    title: 'Hypothetical Stress Test: Backup Generator & UPS Fault',
    category: 'Electrical Redundancy Stress',
    shortDescription:
      'Separate hypothetical scenario testing urgent clinical response when both utility supply and unmaintained backup systems experience disruption.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'backup_failure_stress' },
  },
  {
    id: 'hvac_failure',
    title: 'Hospital Simulation 2: HVAC Chiller Failure',
    category: 'Environmental Control',
    shortDescription:
      'Primary chilled-water air handler trips during warm ambient conditions, causing ICU and Operating Theatre temperatures to climb.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'hvac_failure' },
  },
  {
    id: 'water_failure',
    title: 'Hospital Simulation 3: Municipal Water Supply Disruption',
    category: 'Hydraulic & Sanitation',
    shortDescription:
      'External municipal mains fail and main tank drops, threatening sterilization sinks, cooling make-up, and hygiene workflows.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'water_failure' },
  },
  {
    id: 'fire_evacuation',
    title: 'Hospital Simulation 4: Smoke Alert & Assisted Evacuation',
    category: 'Fire Life-Safety',
    shortDescription:
      'Simulated diagnostic wing smoke detector alarm activates emergency exits, fire strobes, and assisted evacuation of wards to assembly points.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'fire_evacuation' },
  },
  {
    id: 'equipment_fault',
    title: 'Hospital Simulation 5: Diagnostic MRI & Feeder Fault',
    category: 'Clinical Infrastructure',
    shortDescription:
      'Simulated imaging suite power-conditioning fault alerts biomedical technicians and demonstrates equipment isolation and redundancy.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'equipment_fault' },
  },
  {
    id: 'icu_emergency',
    title: 'Hospital Simulation 6: Critical ICU Tachycardia & Load Surge',
    category: 'Critical Care Operations',
    shortDescription:
      'Simulated multi-organ ICU stabilization surge spikes critical ventilator/infusion pump demand and triggers immediate clinical team bedside triage.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'icu_emergency' },
  },
  {
    id: 'oxygen_interruption',
    title: 'Hospital Simulation 7: Cryogenic Medical Oxygen Line Drop',
    category: 'Medical Gas Supply',
    shortDescription:
      'Primary liquid O2 cryo-vaporizer pressure drops, requiring instant manifold switchover to high-pressure reserve cylinders.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'oxygen_interruption' },
  },
  {
    id: 'ambulance_surge',
    title: 'Hospital Simulation 8: Mass Trauma & Emergency Ambulance Surge',
    category: 'Emergency Intake',
    shortDescription:
      'Multiple critical ambulances arrive simultaneously at Emergency Bay, saturating imaging triage and bed allocation.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'ambulance_surge' },
  },
  {
    id: 'bed_shortage',
    title: 'Hospital Simulation 9: ICU Bed Saturation & Step-Down Overflow',
    category: 'Bed Capacity Planning',
    shortDescription:
      '100% ICU occupancy triggers step-down ward telemetry expansion and dynamic portable ventilator staging.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'bed_shortage' },
  },
];

export const HOSPITAL_SOLUTIONS: EngineeringSolutionSpec[] = [
  {
    id: 'essential_circuit_separation',
    title: 'Essential vs. Non-Essential Circuit Separation (ATS)',
    category: 'Electrical Architecture',
    description:
      'Separates life-safety ICU/OR feeders from non-essential comfort loads via Automatic Transfer Switchboards.',
    whatChangesIn3D:
      'Highlights dedicated cyan Essential Busbars powering ICU monitors & OR without overloading the generator.',
    limitations: 'Non-essential hallways/waiting lounges remain on dimmed emergency fixtures during outage.',
  },
  {
    id: 'backup_generator_upgrade',
    title: 'Dual Redundant Diesel Generator & Fuel Testing',
    category: 'Backup Power',
    description:
      'Maintains N+1 diesel generators with automated weekly load-bank tests for fast <10s transfer.',
    whatChangesIn3D:
      'Backup generator unit in utility room turns active green, energizing critical hospital floors.',
    limitations: 'Requires stored fuel resupply during multi-day regional utility outages.',
  },
  {
    id: 'critical_ups_expansion',
    title: 'High-Capacity Critical UPS Battery Bank',
    category: 'Uninterruptible Power',
    description:
      'Upgrades online double-conversion UPS banks specifically dedicated to ICU ventilators, monitors, and OR lamps.',
    whatChangesIn3D:
      'UPS battery racks charge to 100% health, preventing instantaneous voltage drops during transfer.',
    limitations: 'Batteries only bridge the transfer window (~45–90 min) until generators take load.',
  },
  {
    id: 'hvac_redundancy',
    title: 'N+1 Redundant Chiller Loop & Environmental Sensors',
    category: 'HVAC & Infection Control',
    description:
      'Adds a secondary standby chiller tied into critical branch power to preserve sterile pressure and safe temperatures.',
    whatChangesIn3D:
      'Rooftop secondary chiller fan activates, stabilizing ICU/OR temperatures back to ~21°C.',
    limitations: 'Increases generator demand load during simultaneous grid blackout + heatwave.',
  },
  {
    id: 'emergency_water_pumps',
    title: 'Emergency Underground Cistern & Dual Booster Pumps',
    category: 'Water Continuity',
    description:
      'Adds 72-hour reserve potable water storage and duty/standby electric booster pumps.',
    whatChangesIn3D:
      'Underground cistern & pump lights glow green, restoring building mains pressure above 55 PSI.',
    limitations: 'Non-clinical landscaping and decorative water remain restricted until external main repairs.',
  },
  {
    id: 'accessible_fire_exits',
    title: 'Pressurized Smoke Barriers & Accessible Evacuation Ramps',
    category: 'Evacuation Safety',
    description:
      'Installs magnetic smoke compartmentalization doors, illuminated low-level exit strips, and wide wheelchair ramps.',
    whatChangesIn3D:
      'Illuminates green exit route strips and assembly area markers; accelerates safe staff-assisted evacuation.',
    limitations: 'Moving non-ambulatory ICU patients still requires trained multi-staff vertical/horizontal staging.',
  },
  {
    id: 'oxygen_manifold_redundancy',
    title: 'Automatic Dual-Bank Oxygen Manifold & Surge Beds',
    category: 'Medical Gas & Surge Capacity',
    description:
      'Installs automatic changeover cryogenic-to-cylinder O2 manifolds and rapidly convertible telemetry surge bays.',
    whatChangesIn3D:
      'O2 Cryo Plant manifold switches to green reserve supply and step-down telemetry bays power up.',
    limitations: 'Requires scheduled cylinder replenishment during multi-day surge events.',
  },
];

export function createInitialHospitalState(): HospitalSimulationState {
  return computeHospitalState({
    eventId: 'normal',
    stage: 'NORMAL',
    appliedSolutions: [],
    mainGridAvailable: true,
    generatorAvailable: true,
    generatorStarted: false,
    upsInstalled: true,
    upsHealthPercent: 88,
    circuitSeparationEnabled: false,
    hvacPowered: true,
    redundantChillerOnline: false,
    waterStoragePercent: 86,
    waterLeakActive: false,
    backupPumpsOnline: false,
    fireAlarmActive: false,
    smokeZoneActive: false,
    mriEquipmentFault: false,
  });
}

export function applyHospitalEvent(
  prev: HospitalSimulationState,
  eventId: HospitalEventId
): HospitalSimulationState {
  const base: Omit<HospitalSimulationState, 'electrical' | 'hydraulic' | 'thermal'> = {
    ...prev,
    eventId,
    stage: eventId === 'normal' ? 'NORMAL' : prev.appliedSolutions.length > 0 ? 'SOLUTION' : 'EVENT',
    mainGridAvailable: eventId !== 'power_failure' && eventId !== 'backup_failure_stress',
    generatorAvailable: eventId !== 'backup_failure_stress',
    generatorStarted: eventId === 'power_failure',
    upsInstalled: true,
    upsHealthPercent: eventId === 'backup_failure_stress' ? 8 : 88,
    hvacPowered: eventId !== 'hvac_failure' && eventId !== 'backup_failure_stress',
    waterStoragePercent: eventId === 'water_failure' ? 20 : 86,
    waterLeakActive: eventId === 'water_failure',
    fireAlarmActive: eventId === 'fire_evacuation',
    smokeZoneActive: eventId === 'fire_evacuation',
    mriEquipmentFault: eventId === 'equipment_fault',
  };

  return computeHospitalState(base);
}

export function computeHospitalState(
  raw: Omit<HospitalSimulationState, 'electrical' | 'hydraulic' | 'thermal'>
): HospitalSimulationState {
  const sols = raw.appliedSolutions || [];
  const hasCircuitSep = raw.circuitSeparationEnabled || sols.includes('essential_circuit_separation');
  const hasGenUpgrade = sols.includes('backup_generator_upgrade');
  const hasUpsExpand = sols.includes('critical_ups_expansion');
  const hasHvacRedund = raw.redundantChillerOnline || sols.includes('hvac_redundancy');
  const hasWaterPumps = raw.backupPumpsOnline || sols.includes('emergency_water_pumps');

  // If event was backup_failure_stress and user installs generator upgrade + UPS expansion, backup recovers!
  const effectiveGenAvailable = raw.generatorAvailable || hasGenUpgrade;
  const effectiveGenStarted = !raw.mainGridAvailable && effectiveGenAvailable;
  const effectiveUpsHealth = hasUpsExpand ? 98 : raw.upsHealthPercent;

  const electrical = computeElectricalCircuitBalance({
    mainGridAvailable: raw.mainGridAvailable,
    generatorAvailable: effectiveGenAvailable,
    generatorStarted: effectiveGenStarted,
    upsInstalled: raw.upsInstalled,
    upsCapacityKWh: hasUpsExpand ? 320 : 90,
    upsHealthPercent: effectiveUpsHealth,
    criticalLoadKW: 95,
    semiCriticalLoadKW: 115,
    nonEssentialLoadKW: 180,
    circuitSeparationEnabled: hasCircuitSep,
  });

  const hydraulic = computeHydraulicNetworkBalance({
    inflowLpm: raw.eventId === 'water_failure' ? 80 : 620,
    demandLpm: 580,
    leakageLpm: raw.waterLeakActive && !hasWaterPumps ? 260 : 0,
    tankCapacityLiters: hasWaterPumps ? 350000 : 120000,
    currentLevelPct: hasWaterPumps ? Math.max(76, raw.waterStoragePercent) : raw.waterStoragePercent,
    backupPumpsOnline: hasWaterPumps,
  });

  const effectiveHvacOn =
    electrical.criticalLoadPowered && (raw.hvacPowered || hasHvacRedund);
  const thermal = computeThermalHVACBalance({
    ambientTempC: raw.eventId === 'hvac_failure' ? 35 : 26,
    hvacPowered: effectiveHvacOn,
    redundantChillerOnline: hasHvacRedund,
    coolRoofOrShade: hasHvacRedund,
    internalHeatGainC: 5,
  });

  return {
    ...raw,
    circuitSeparationEnabled: hasCircuitSep,
    generatorAvailable: effectiveGenAvailable,
    generatorStarted: effectiveGenStarted,
    upsHealthPercent: effectiveUpsHealth,
    redundantChillerOnline: hasHvacRedund,
    backupPumpsOnline: hasWaterPumps,
    electrical,
    hydraulic,
    thermal,
  };
}

export function buildHospitalHumanCharacters(
  state: HospitalSimulationState
): HumanCharacterSpec[] {
  const powerOut = !state.mainGridAvailable;
  const criticalFail = !state.electrical.criticalLoadPowered;
  const hvacAlert = state.thermal.thermalAlert;
  const waterShort = state.hydraulic.supplyShortage;
  const fire = state.fireAlarmActive;
  const hasEvacFix = state.appliedSolutions.includes('accessible_fire_exits');
  const hasSolved =
    state.appliedSolutions.length > 0 &&
    !criticalFail &&
    !hvacAlert &&
    !waterShort &&
    (!fire || hasEvacFix);

  return [
    {
      id: 'hosp_icu_patient',
      label: 'ICU Patient (Bed A)',
      role: 'ICU Patient Requiring Critical Support',
      roleType: 'patient_icu',
      locationLabel: 'Floor 2 — ICU Bay Bed A',
      floorIndex: 1,
      // Floor 2 surface is 3.5; mattress top is +0.63 => y = 4.13
      position: [-4.8, 4.13, -2.55],
      facingYaw: 0,
      scale: 0.96,
      status: criticalFail
        ? 'critical'
        : powerOut || hvacAlert
        ? hasSolved
          ? 'improved'
          : 'attention'
        : 'normal',
      statusLabel: criticalFail
        ? 'Simulated critical impact'
        : hasSolved
        ? 'Improved condition after solution'
        : powerOut || hvacAlert
        ? 'Attention required'
        : 'Normal',
      situation: criticalFail
        ? 'With both utility grid and unmaintained backup offline, bedside ventilator and vital monitor lose continuity; staff initiate manual bagging & emergency escalation (non-graphic educational model).'
        : powerOut
        ? `Main utility grid lost; critical monitor & ventilator smoothly sustained by ${state.electrical.activeSource.replace('_', ' ')} while ICU nurse & doctor verify bedside alarms.`
        : hvacAlert
        ? `HVAC chiller failure raises ICU room temperature to ${state.thermal.indoorTempC}°C; clinical team monitors environmental comfort.`
        : 'Resting stably in ICU Bed A with active bedside vital monitor and sterile ventilation on primary grid.',
      staffResponse: powerOut
        ? 'Duty Nurse walks to bedside monitor to confirm UPS/generator switchover; Doctor inspects patient stability.'
        : 'Routine ICU monitoring active.',
      recommendedSolution:
        'Essential vs. Non-Essential Circuit Separation (ATS), Dual Redundant Generators, and High-Capacity Critical UPS.',
      affectedSystems: ['Essential Critical Circuit', 'UPS Battery Bank', 'Backup Generator', 'ICU HVAC'],
      supportAvailable: 'Dedicated ICU nurse monitoring bedside equipment; physician & engineering team on standby.',
      animationMode: 'bed',
    },
    {
      id: 'hosp_icu_nurse',
      label: 'ICU Duty Nurse',
      role: 'Critical Care Nursing Staff',
      roleType: 'nurse',
      locationLabel: powerOut || criticalFail ? 'Floor 2 — Beside ICU Monitor' : 'Floor 2 — Nursing Station',
      floorIndex: 1,
      position: [-1.8, 3.5, 0.3],
      targetPosition:
        powerOut || criticalFail || hvacAlert
          ? [-3.55, 3.5, -2.45]
          : fire
          ? [-2.8, 3.5, -1.8]
          : [-1.8, 3.5, 0.3],
      facingYaw: powerOut || criticalFail ? -Math.PI * 0.45 : -Math.PI * 0.7,
      scale: 1.0,
      status: criticalFail || fire ? 'critical' : powerOut || hvacAlert ? (hasSolved ? 'improved' : 'attention') : 'normal',
      statusLabel:
        criticalFail || fire
          ? 'Simulated critical impact'
          : hasSolved
          ? 'Improved condition after solution'
          : powerOut || hvacAlert
          ? 'Attention required'
          : 'Normal',
      situation: criticalFail
        ? 'Bedside monitor displays offline backup warning; nurse rushes to ICU bed to perform manual ventilation checks and call engineering backup.'
        : powerOut
        ? 'Alerted by ATS switchover tone; approaches ICU bedside monitor immediately to check ventilator battery charge and confirm generator online.'
        : 'Checking nursing console telemetry and preparing routine clinical observations.',
      staffResponse: powerOut
        ? 'Approaches ICU Bed A monitor within seconds and verifies critical equipment continuity.'
        : 'Monitoring nursing telemetry panel.',
      recommendedSolution: 'High-Capacity Critical UPS Battery Bank + Redundant N+1 Diesel Generator.',
      affectedSystems: ['Bedside Vital Monitor', 'ICU Power Monitors', 'Call System'],
      supportAvailable: 'Coordinated directly with Biomedical & Facilities Engineering.',
      animationMode: powerOut || criticalFail || hvacAlert ? 'assist' : 'work',
    },
    {
      id: 'hosp_doctor',
      label: 'Attending ICU Physician',
      role: 'Medical Officer / Doctor',
      roleType: 'doctor',
      locationLabel: 'Floor 2 — ICU Bedside',
      floorIndex: 1,
      position: [-6.45, 3.5, -1.2],
      targetPosition:
        powerOut || criticalFail || hvacAlert
          ? [-5.75, 3.5, -2.35]
          : [-6.25, 3.5, -2.0],
      facingYaw: Math.PI * 0.42,
      scale: 1.0,
      status: criticalFail ? 'critical' : powerOut || hvacAlert ? (hasSolved ? 'improved' : 'attention') : 'normal',
      statusLabel: criticalFail ? 'Simulated critical impact' : powerOut || hvacAlert ? 'Attention required' : 'Normal',
      situation: criticalFail
        ? 'Responding directly at ICU bedside alongside duty nurse during dual grid+backup fault; stabilizing respiratory support.'
        : powerOut
        ? 'At patient bedside reviewing vital waveform stability during backup generator transfer and triaging OR readiness.'
        : hvacAlert
        ? `Examining ICU comfort during ${state.thermal.indoorTempC}°C HVAC outage and pausing non-urgent OR turnover.`
        : 'Examining ICU patient chart and supervising Floor 2 critical care.',
      staffResponse: 'Stays beside ICU patient during fault checks and coordinates clinical escalation.',
      recommendedSolution: 'Essential Circuit Separation + N+1 Chiller Redundancy.',
      affectedSystems: ['Operating Theatre HVAC', 'Bedside Monitoring', 'Critical Circuits'],
      supportAvailable: 'Full clinical triage protocol active.',
      animationMode: powerOut || criticalFail || hvacAlert ? 'assist' : 'work',
    },
    {
      id: 'hosp_monitored_patient',
      label: 'Cardiac Monitored Patient',
      role: 'Step-Down Patient on Telemetry',
      roleType: 'patient_monitored',
      locationLabel: 'Floor 2 — East Monitored Ward',
      floorIndex: 1,
      position: [2.2, 4.13, -2.55],
      facingYaw: 0,
      scale: 0.96,
      status: criticalFail
        ? 'critical'
        : powerOut || waterShort
        ? hasSolved
          ? 'improved'
          : 'attention'
        : 'normal',
      statusLabel: criticalFail
        ? 'Simulated critical impact'
        : hasSolved
        ? 'Improved condition after solution'
        : powerOut || waterShort
        ? 'Attention required'
        : 'Normal',
      situation: powerOut
        ? 'Telemetry monitor transitioned automatically to battery backup while ambient ward lighting dropped to emergency strips.'
        : waterShort
        ? 'Hygiene and sanitation water pressure lowered; portable bottled hygiene kits dispatched by ward attendants.'
        : 'Continuous cardiac telemetry nominal on Ward Bed B.',
      staffResponse: 'Ward attendant checks call bell and emergency wall light strip.',
      recommendedSolution: 'High-Capacity Critical UPS + Emergency Water Cistern.',
      affectedSystems: ['Critical Branch Circuit', 'Nursing Station Console', 'Water Supply'],
      supportAvailable: 'Nurse performs bedside verification within 60 seconds of ATS switchover alert.',
      animationMode: 'bed',
    },
    {
      id: 'hosp_general_patient',
      label: 'General Ward Patient',
      role: 'General Ward Occupant',
      roleType: 'patient_general',
      locationLabel: 'Floor 2 — East General Ward',
      floorIndex: 1,
      position: [5.8, 4.13, -2.55],
      facingYaw: 0,
      scale: 0.96,
      status: fire
        ? hasEvacFix
          ? 'improved'
          : 'attention'
        : powerOut
        ? state.electrical.criticalLoadPowered
          ? 'attention'
          : 'critical'
        : 'normal',
      statusLabel: fire
        ? hasEvacFix
          ? 'Improved condition after solution'
          : 'Attention required'
        : powerOut
        ? 'Attention required'
        : 'Normal',
      situation: powerOut
        ? 'Overhead general ward lights dropped when non-essential loads were shed; amber emergency fixtures stay active.'
        : fire
        ? 'Smoke alert in East corridor; attendant & nurse guide ward occupant toward accessible evacuation ramp.'
        : 'Resting comfortably in Floor 2 General Ward Bed C.',
      staffResponse: 'Ward attendant reassures occupant and checks emergency call system.',
      recommendedSolution: 'Accessible Evacuation Ramps + Emergency Lighting Separation.',
      affectedSystems: ['Non-Essential Lighting Bus', 'Emergency Egress Lighting', 'Fire Compartments'],
      supportAvailable: 'Ward attendant provides reassurance and checks call-bell readiness.',
      animationMode: fire ? 'walk' : 'bed',
    },
    {
      id: 'hosp_attendant',
      label: 'Ward Support Attendant',
      role: 'Hospital Care & Logistics Attendant',
      roleType: 'resident',
      locationLabel: 'Floor 2 — General Ward Bay',
      floorIndex: 1,
      position: [4.2, 3.5, 0.4],
      targetPosition: powerOut || fire || waterShort ? [4.0, 3.5, -1.7] : [4.2, 3.5, 0.4],
      facingYaw: Math.PI,
      scale: 1.0,
      status: fire || waterShort || powerOut ? (hasSolved ? 'improved' : 'attention') : 'normal',
      statusLabel: fire || waterShort || powerOut ? (hasSolved ? 'Improved condition after solution' : 'Attention required') : 'Normal',
      situation: waterShort
        ? 'Distributing sealed sterile water packs across Floor 2 wards while municipal mains pressure recovers.'
        : powerOut
        ? 'Checking emergency corridor strips and reassuring General Ward occupants after main ceiling lamps went dark.'
        : 'Supporting patient hygiene, bed transfers, and Floor 2 ward logistics.',
      staffResponse: 'Moves directly between Ward Beds B and C to assist patients.',
      recommendedSolution: 'Emergency Underground Cistern & Dual Booster Pumps.',
      affectedSystems: ['General Ward Lighting', 'Potable Water Mains', 'Nurse Call'],
      supportAvailable: 'Equipped with portable torches and emergency care carts.',
      animationMode: powerOut || waterShort || fire ? 'assist' : 'walk',
    },
    {
      id: 'hosp_engineer',
      label: 'Facility Maintenance Engineer',
      role: 'Chief Electrical & Utilities Engineer',
      roleType: 'engineer',
      locationLabel: 'Floor 1 — Switchgear & Generator Plant',
      floorIndex: 0,
      position: [5.4, 0.2, 1.4],
      targetPosition:
        powerOut || criticalFail || state.mriEquipmentFault || waterShort
          ? [6.3, 0.2, -0.9]
          : [5.4, 0.2, 1.4],
      facingYaw: Math.PI,
      scale: 1.0,
      status:
        criticalFail
          ? 'critical'
          : powerOut || waterShort || state.mriEquipmentFault
          ? hasSolved
            ? 'improved'
            : 'attention'
          : 'normal',
      statusLabel:
        criticalFail
          ? 'Simulated critical impact'
          : powerOut || waterShort || state.mriEquipmentFault
          ? hasSolved
            ? 'Improved condition after solution'
            : 'Attention required'
          : 'Normal',
      situation: criticalFail
        ? 'Urgently diagnosing Floor 1 Switchgear & failed diesel starter / depleted 8% UPS bank to restore critical ICU circuit.'
        : powerOut
        ? `Responding at Main Switchboard (${state.electrical.activeSource}) and verifying diesel generator fuel pressure & circuit load (${state.electrical.generatorLoadPercent}%).`
        : state.mriEquipmentFault
        ? 'Isolating MRI RF feeder breaker and switching diagnostics to standby mobile unit.'
        : 'Inspecting Floor 1 electrical switchboards, UPS battery banks, and water booster pumps.',
      staffResponse: 'Walks straight to Main Switchgear & Backup Generator rack to inspect breaker & UPS telemetry.',
      recommendedSolution: 'Dual Redundant Diesel Generators + ATS Circuit Separation.',
      affectedSystems: ['Main Switchgear', 'UPS Banks', 'Diesel Generator', 'Pump Room'],
      supportAvailable: 'Armed with lockout-tagout diagnostic gear and SCADA panel access.',
      animationMode: powerOut || criticalFail || waterShort ? 'work' : 'idle',
    },
    {
      id: 'hosp_mobility_patient',
      label: 'ER Outpatient & Wheelchair Support',
      role: 'Outpatient Requiring Accessible Exit',
      roleType: 'patient_mobility',
      locationLabel: 'Floor 1 — ER Triage & Exit Ramp',
      floorIndex: 0,
      position: [-4.5, 0.2, 3.2],
      targetPosition: fire ? [-8.2, 0.2, 5.2] : [-4.5, 0.2, 3.2],
      facingYaw: fire ? -Math.PI * 0.4 : 0,
      scale: 1.0,
      status: fire ? (hasEvacFix ? 'improved' : 'critical') : 'normal',
      statusLabel: fire
        ? hasEvacFix
          ? 'Improved condition after solution'
          : 'Simulated critical impact'
        : 'Normal',
      situation: fire
        ? hasEvacFix
          ? 'Illuminated wide accessible ramp guides safe evacuation clear of East corridor smoke.'
          : 'Elevators locked in fire recall mode; evacuating calmly toward accessible ER doorway.'
        : 'Waiting comfortably in Floor 1 Emergency Triage bay.',
      staffResponse: 'ER attendant & safety responder clear ramp pathway.',
      recommendedSolution: 'Pressurized Smoke Barriers & Accessible Evacuation Ramps.',
      affectedSystems: ['Accessible Evacuation Ramps', 'Emergency Exits', 'Fire Doors'],
      supportAvailable: 'Two attendants and ER responder assisting safe movement.',
      animationMode: fire ? 'evacuate' : 'sit',
    },
    {
      id: 'hosp_responder',
      label: 'Ambulance Bay Responder',
      role: 'Hospital Safety & Paramedic Responder',
      roleType: 'responder',
      locationLabel: 'Exterior — Ambulance Arrival Canopy',
      floorIndex: -1,
      position: [-8.5, 0.2, 7.8],
      facingYaw: 0.3,
      scale: 1.05,
      status: fire || criticalFail ? (hasEvacFix ? 'improved' : 'attention') : 'normal',
      statusLabel:
        fire || criticalFail
          ? hasEvacFix
            ? 'Improved condition after solution'
            : 'Attention required'
          : 'Normal',
      situation: fire
        ? 'Managing external triage assembly zone and keeping ambulance bay clear.'
        : 'Standing by at Ambulance Canopy managing acute intake access.',
      staffResponse: 'Coordinates incoming emergency transport and assembly zone.',
      recommendedSolution: 'Accessible Evacuation Ramps + Backed-Up Exterior Wayfinding.',
      affectedSystems: ['Emergency Exits', 'Ambulance Driveway', 'Site Warning Intercom'],
      supportAvailable: 'Coordinating external fire/paramedic mutual aid.',
      animationMode: fire ? 'assist' : 'idle',
    },
  ];
}

export function buildHospitalEngineeringReport(
  state: HospitalSimulationState
): EngineeringAnalysisReport {
  const ev = HOSPITAL_EVENTS.find((e) => e.id === state.eventId);
  const criticalDown = !state.electrical.criticalLoadPowered;
  const severity: EngineeringAnalysisReport['severity'] = criticalDown
    ? 'Critical'
    : state.eventId === 'normal'
    ? 'Normal'
    : state.appliedSolutions.length > 0
    ? 'Moderate'
    : 'High';

  return {
    event: ev ? ev.title : 'Normal Hospital Operations',
    cause:
      state.eventId === 'power_failure'
        ? 'Simulated primary utility electrical grid feeder loss at the main intake transformer.'
        : state.eventId === 'backup_failure_stress'
        ? 'Compound stress scenario: utility supply lost simultaneously with unmaintained backup generator and degraded (8%) UPS battery.'
        : state.eventId === 'hvac_failure'
        ? 'Primary HVAC chilled-water compressor fault halts cooled conditioned air delivery to ICU & OR.'
        : state.eventId === 'water_failure'
        ? 'External municipal supply disruption combined with distribution main leak drops cistern reserves.'
        : state.eventId === 'fire_evacuation'
        ? 'Simulated electrical smoke fault in East Diagnostic Corridor triggers fire alarm & corridor strobes.'
        : state.eventId === 'equipment_fault'
        ? 'Diagnostic MRI power-conditioning isolator fault requires load isolation.'
        : state.eventId === 'icu_emergency'
        ? 'Sudden ICU critical care load surge increases bedside ventilator, infusion pump, and defibrillator power draw.'
        : state.eventId === 'oxygen_interruption'
        ? 'Cryogenic O2 evaporator icing drops manifold line pressure toward 32 PSI alarm threshold.'
        : state.eventId === 'ambulance_surge'
        ? 'Coordinated trauma intake brings surge ambulances to Emergency Bay requiring rapid CT/X-Ray and ICU triage.'
        : state.eventId === 'bed_shortage'
        ? 'Full ICU occupancy exceeds staffed critical beds, requiring telemetry conversion of Step-Down Ward.'
        : 'All utility, critical backup, HVAC, and hydraulic circuits operating normally.',
    affectedInfrastructure: [
      state.electrical.nonEssentialLoadPowered
        ? 'All Busbars Powered'
        : 'General Ward Lighting & Non-Essential Outlets Dropped',
      state.electrical.criticalLoadPowered
        ? `Critical ICU & OR Circuits Sustained via ${state.electrical.activeSource.replace('_', ' ')}`
        : 'CRITICAL BUSBAR LOSS (ICU/Monitors Unpowered)',
      state.thermal.thermalAlert ? `ICU/OR HVAC Elevated (${state.thermal.indoorTempC}°C)` : 'HVAC Sterile Climate Maintained',
      state.hydraulic.supplyShortage ? `Low Water Pressure (${state.hydraulic.pressurePSI} PSI)` : `Water Mains Nominal (${state.hydraulic.pressurePSI} PSI)`,
    ],
    physicalImpact:
      state.eventId === 'power_failure'
        ? 'Main lights extinguish across general wards while emergency fixtures illuminate hallways; UPS bridges ICU/monitors seamlessly until diesel generator carries critical branch.'
        : state.eventId === 'backup_failure_stress'
        ? 'All ceiling lights fail and critical monitor bays go dark as depleted UPS cannot sustain 95 kW demand.'
        : state.eventId === 'fire_evacuation'
        ? 'Animated smoke fills East hallway while flashing beacons highlight evacuation exit corridors.'
        : 'Real-time equipment status indicators and telemetry gauges reflect active fault.',
    humanImpactSummary:
      'All characters are fictional models. General ward patients experience lighting changes requiring reassurance; monitored/ICU patients depend continuously on Essential Bus + UPS continuity; mobility-assisted patients require accessible ramps during evacuation.',
    severity,
    severityExplanation:
      'Severity accounts for circuit continuity to life-safety equipment, remaining UPS battery minutes, indoor thermal threshold (27°C), and hydraulic pressure (>28 PSI).',
    engineeringSolution:
      state.appliedSolutions.length > 0
        ? `Deployed ${state.appliedSolutions.length} engineering intervention(s): ${state.appliedSolutions.join(', ').replace(/_/g, ' ')}.`
        : 'Install Essential vs. Non-Essential ATS separation, redundant N+1 backup generators, high-health UPS banks, N+1 chillers, or emergency water cisterns.',
    limitations:
      'Simplified circuit-level simulation model; does not model arc-flash fault transients, sub-cycle harmonic distortion, or real generator fuel logistics.',
    beforeAfterSummary: {
      beforeMetricLabel: 'Critical Bus & UPS Autonomy',
      beforeValue:
        state.eventId === 'backup_failure_stress'
          ? '0 kW / Unpowered'
          : `${state.electrical.upsRuntimeMinutes} min UPS @ ${state.electrical.generatorLoadPercent}% Gen`,
      afterValue: state.electrical.criticalLoadPowered
        ? `Powered (${state.electrical.upsRuntimeMinutes} min UPS / ${state.electrical.generatorLoadPercent}% Gen Load)`
        : 'Deploy Backup Gen + UPS Solutions',
      netChangeExplanation:
        'Circuit separation prevents semi-critical loads from overloading backup generators, ensuring steady critical power.',
    },
    calculatedMetrics: [
      {
        label: 'Active Power Source',
        value: state.electrical.activeSource.replace('_', ' '),
        provenance: 'SIMULATED',
      },
      {
        label: 'UPS Critical Runtime',
        value: `${state.electrical.upsRuntimeMinutes} min`,
        formulaUsed: 'Runtime = (kWh × SoH%) / Critical kW × 60',
        provenance: 'ESTIMATED',
      },
      {
        label: 'Indoor Clinical Temp',
        value: `${state.thermal.indoorTempC} °C`,
        provenance: 'ESTIMATED',
      },
      {
        label: 'Water Mains Pressure',
        value: `${state.hydraulic.pressurePSI} PSI`,
        provenance: 'ESTIMATED',
      },
    ],
    assumptions: state.electrical.assumptions,
  };
}
