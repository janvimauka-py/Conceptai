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
  computeRationalRunoff,
  ElectricalCircuitResult,
  HydraulicNetworkResult,
  RationalRunoffResult,
} from './engineeringMathEngine';

export type UniversityEventId =
  | 'normal'
  | 'heavy_rain'
  | 'power_failure'
  | 'fire_alert'
  | 'water_shortage';

export interface UniversitySimulationState {
  eventId: UniversityEventId;
  stage: HumanImpactStage;
  appliedSolutions: string[];
  rainfallMMHr: number;
  windSpeedKmh: number;
  mainGridAvailable: boolean;
  tankLevelPercent: number;
  fireAlarmActive: boolean;
  runoff: RationalRunoffResult;
  electrical: ElectricalCircuitResult;
  hydraulic: HydraulicNetworkResult;
}

export const UNIVERSITY_FLOORS: InteriorFloorSpec[] = [
  {
    floorNumber: 0,
    label: 'Academic Block: AI, Robotics, Electronics & Mech Labs',
    rooms: ['Computer Science Wing', 'AI & Robotics Lab', 'Electronics Lab', 'Mechanical Workshop', 'Civil Lab'],
    cameraPosition: [0, 12, 14],
    cameraTarget: [-4, 0.8, -3],
  },
  {
    floorNumber: 1,
    label: 'Campus Library, Lecture Theatres & Student Hostels',
    rooms: ['Central Library', 'Lecture & Seminar Halls', 'Boys Hostel', 'Girls Hostel', 'Dining Hall'],
    cameraPosition: [6, 13, 15],
    cameraTarget: [5, 1.2, 2],
  },
];

export const UNIVERSITY_EVENTS: EngineeringEventOption[] = [
  {
    id: 'heavy_rain',
    title: 'University Simulation 1: Heavy Rain & Courtyard Flooding',
    category: 'Stormwater Hydrology',
    shortDescription:
      'Torrential rainfall accumulates across paved quadrangles, saturating campus drains, flooding low footpaths and exposing basement parking.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'heavy_rain' },
  },
  {
    id: 'power_failure',
    title: 'University Simulation 2: Campus Grid Power Failure',
    category: 'Electrical Continuity',
    shortDescription:
      'Main campus substation trips. Lecture halls dim to emergency lighting while robotics/CS server labs rely on priority backup power.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'power_failure' },
  },
  {
    id: 'fire_alert',
    title: 'University Simulation 3: Laboratory Fire Alarm & Evacuation',
    category: 'Campus Life-Safety',
    shortDescription:
      'Simulated alarm in workshop triggers emergency lighting, accessible evacuation guidance by faculty/security, and assembly at sports ground.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'fire_alert' },
  },
  {
    id: 'water_shortage',
    title: 'University Simulation 4: Municipal Water Shortage & Hostel Rationing',
    category: 'Hydraulic Distribution',
    shortDescription:
      'Overhead & ground water tank levels fall, reducing dining hall and hostel block distribution pressure.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'water_shortage' },
  },
];

export const UNIVERSITY_SOLUTIONS: EngineeringSolutionSpec[] = [
  {
    id: 'better_drainage',
    title: 'Permeable Campus Walkways & Widened Storm Culverts',
    category: 'Hydrology',
    description:
      'Replaces impervious quadrangle asphalt with permeable pavers (C drops from 0.86 to 0.52) and widens storm drainage channels.',
    whatChangesIn3D:
      'Drainage channels widen & turn green-lined; courtyard water depth recedes rapidly and basement parking stays dry.',
    limitations: 'Requires periodic sediment vacuuming to keep permeable paver pores unclogged.',
  },
  {
    id: 'rainwater_harvesting',
    title: 'Rooftop Rainwater Harvesting & Underground Retention Cisterns',
    category: 'Hydrology & Water Supply',
    description:
      'Captures roof runoff from academic blocks & hostels into subsurface cisterns, buffering both floods and droughts.',
    whatChangesIn3D:
      'Roof downspouts feed storage cisterns, simultaneously relieving courtyard runoff and raising tank reserves.',
    limitations: 'Harvested non-potable water still requires filtration before lab/dining potable use.',
  },
  {
    id: 'campus_backup_solar',
    title: 'Campus Solar Canopy Microgrid & Essential Bus Transfer',
    category: 'Energy Resilience',
    description:
      'Installs rooftop PV canopies + campus BESS & automated generator to power CS servers, AI/Electronics labs, and hostel security lights.',
    whatChangesIn3D:
      'Solar arrays glow energized across roofs, restoring lab workstations and campus pathway streetlights during grid failure.',
    limitations: 'Heavy mechanical workshop lathes remain paused until main grid restores 3-phase bulk supply.',
  },
  {
    id: 'accessible_evacuation_campus',
    title: 'Illuminated Evacuation Paths & Accessible Ramp Corridors',
    category: 'Fire Safety',
    description:
      'Adds tactile ground-level egress strips, wheelchair-friendly gentle exit ramps, and visual/audio fire beacons to assembly zones.',
    whatChangesIn3D:
      'Glowing green exit lanes lead from academic blocks and hostels straight to the Sports Ground assembly zone.',
    limitations: 'Crowding at main doorways still requires active staff/security marshaling.',
  },
];

export function createInitialUniversityState(): UniversitySimulationState {
  return computeUniversityState({
    eventId: 'normal',
    stage: 'NORMAL',
    appliedSolutions: [],
    rainfallMMHr: 0,
    windSpeedKmh: 16,
    mainGridAvailable: true,
    tankLevelPercent: 84,
    fireAlarmActive: false,
  });
}

export function applyUniversityEvent(
  prev: UniversitySimulationState,
  eventId: UniversityEventId
): UniversitySimulationState {
  return computeUniversityState({
    ...prev,
    eventId,
    stage: eventId === 'normal' ? 'NORMAL' : prev.appliedSolutions.length > 0 ? 'SOLUTION' : 'EVENT',
    rainfallMMHr: eventId === 'heavy_rain' ? 115 : 0,
    windSpeedKmh: eventId === 'heavy_rain' ? 52 : 16,
    mainGridAvailable: eventId !== 'power_failure',
    tankLevelPercent: eventId === 'water_shortage' ? 19 : 84,
    fireAlarmActive: eventId === 'fire_alert',
  });
}

export function computeUniversityState(
  raw: Omit<UniversitySimulationState, 'runoff' | 'electrical' | 'hydraulic'>
): UniversitySimulationState {
  const sols = raw.appliedSolutions || [];
  const hasDrainage = sols.includes('better_drainage');
  const hasHarvesting = sols.includes('rainwater_harvesting');
  const hasSolarBackup = sols.includes('campus_backup_solar');

  const runoff = computeRationalRunoff({
    runoffCoefficientC: hasDrainage ? 0.52 : 0.86,
    rainfallIntensityMMHr: raw.rainfallMMHr,
    catchmentAreaHectares: 18,
    drainageCapacityM3s: hasDrainage ? 4.4 : 2.1,
    durationMinutes: 60,
    retentionVolumeM3: hasHarvesting ? 2400 : 0,
  });

  const electrical = computeElectricalCircuitBalance({
    mainGridAvailable: raw.mainGridAvailable,
    generatorAvailable: hasSolarBackup,
    generatorStarted: !raw.mainGridAvailable && hasSolarBackup,
    upsInstalled: true,
    upsCapacityKWh: hasSolarBackup ? 220 : 45,
    upsHealthPercent: hasSolarBackup ? 96 : 75,
    criticalLoadKW: 85, // AI/CS Servers, fire alarm, security lighting
    semiCriticalLoadKW: 120, // Lecture halls, electronics benches
    nonEssentialLoadKW: 190, // Mechanical workshop heavy lathes, sports floodlights
    circuitSeparationEnabled: hasSolarBackup,
  });

  const effectiveTank = hasHarvesting
    ? Math.min(100, raw.tankLevelPercent + (raw.rainfallMMHr > 10 ? 15 : 42))
    : raw.tankLevelPercent;

  const hydraulic = computeHydraulicNetworkBalance({
    inflowLpm: raw.eventId === 'water_shortage' && !hasHarvesting ? 110 : 720,
    demandLpm: 640,
    leakageLpm: 0,
    tankCapacityLiters: hasHarvesting ? 450000 : 180000,
    currentLevelPct: effectiveTank,
    backupPumpsOnline: hasHarvesting,
  });

  return {
    ...raw,
    runoff,
    electrical,
    hydraulic,
  };
}

export function buildUniversityHumanCharacters(
  state: UniversitySimulationState
): HumanCharacterSpec[] {
  const flooded = state.runoff.estimatedDepthM > 0.25;
  const powerOut = !state.mainGridAvailable;
  const fire = state.fireAlarmActive;
  const waterShort = state.hydraulic.supplyShortage;
  const mitigated =
    state.appliedSolutions.length > 0 &&
    !flooded &&
    state.electrical.criticalLoadPowered &&
    !waterShort;

  return [
    {
      id: 'uni_student_courtyard',
      label: 'Engineering Students (Courtyard)',
      role: 'Undergraduate Students Walking',
      roleType: 'student',
      locationLabel: fire ? 'Sports Ground Assembly Point' : flooded ? 'Elevated Covered Walkway' : 'Central Campus Courtyard',
      floorIndex: 0,
      position: [0.6, 0.2, 3.2],
      targetPosition: fire
        ? [-4.5, 0.2, 13.8]
        : flooded
        ? [-1.4, 0.2, 2.2]
        : [0.6, 0.2, 3.2],
      facingYaw: 0,
      scale: 1.25,
      status: fire
        ? state.appliedSolutions.includes('accessible_evacuation_campus')
          ? 'improved'
          : 'attention'
        : flooded
        ? mitigated
          ? 'improved'
          : 'attention'
        : 'normal',
      statusLabel:
        fire || flooded ? (mitigated ? 'Improved condition after solution' : 'Attention required') : 'Normal',
      situation: fire
        ? 'Evacuating courtyard & academic blocks toward Sports Ground Assembly Point following glowing green route strips.'
        : flooded
        ? `Stormwater pools across quad (${state.runoff.estimatedDepthM}m); walking students step onto the raised accessible walkway.`
        : 'Walking cleanly between Academic Labs Wing and Central Library.',
      staffResponse: 'Campus security & faculty marshal guide students onto elevated dry walkways.',
      recommendedSolution: 'Permeable Courtyard Drainage & Elevated Accessible Routes.',
      affectedSystems: ['Campus Pathways', 'Stormwater Drainage', 'Emergency Lighting'],
      supportAvailable: 'Security marshals and faculty guiding safe accessible paths.',
      animationMode: fire ? 'evacuate' : 'walk',
    },
    {
      id: 'uni_student_seated_1',
      label: 'Seated Students (Lecture Hall)',
      role: 'Classroom Students Sitting at Desks',
      roleType: 'student',
      locationLabel: fire ? 'Sports Ground Assembly Point' : 'Library & Lecture Theatre',
      floorIndex: 0,
      position: [3.8, 0.25, -3.4],
      targetPosition: fire ? [-3.2, 0.2, 13.8] : [3.8, 0.25, -3.4],
      facingYaw: Math.PI,
      scale: 1.2,
      status: fire || powerOut ? (mitigated ? 'improved' : 'attention') : 'normal',
      statusLabel: fire || powerOut ? (mitigated ? 'Improved condition after solution' : 'Attention required') : 'Normal',
      situation: fire
        ? 'Standing from lecture benches and evacuating outside toward Sports Ground assembly.'
        : powerOut
        ? 'Main classroom projectors turn off; students wait calmly under emergency wall lighting.'
        : 'Seated in Lecture Theatre attending morning engineering class.',
      staffResponse: 'Professor leads orderly exit and counts headcount.',
      recommendedSolution: 'Campus Solar Microgrid & Accessible Exit Strips.',
      affectedSystems: ['Lecture Hall Lighting', 'Fire Alarm Public Address', 'Campus Power'],
      supportAvailable: 'Classroom emergency aisle strips and faculty guidance.',
      animationMode: fire ? 'evacuate' : 'sit',
    },
    {
      id: 'uni_faculty_lecture',
      label: 'Professor (Lecture Theatre)',
      role: 'Academic Faculty Member',
      roleType: 'teacher',
      locationLabel: 'Lecture Theatre Podium',
      floorIndex: 0,
      position: [5.4, 0.25, -5.8],
      targetPosition: fire ? [-5.8, 0.2, 13.5] : [5.4, 0.25, -5.8],
      facingYaw: 0,
      scale: 1.25,
      status: powerOut || fire ? (mitigated ? 'improved' : 'attention') : 'normal',
      statusLabel: powerOut || fire ? (mitigated ? 'Improved condition after solution' : 'Attention required') : 'Normal',
      situation: powerOut
        ? 'Main projector and lights lost grid feed; emergency aisle lighting active while faculty guide calm dismissal.'
        : fire
        ? 'Conducting orderly classroom evacuation roll-call at Sports Ground assembly area.'
        : 'Teaching interactive engineering lecture inside glass-walled Lecture Hall.',
      staffResponse: 'Guides seated students safely toward assembly zone.',
      recommendedSolution: 'Campus Solar Microgrid + Illuminated Evacuation Routes.',
      affectedSystems: ['Lecture Hall Lighting', 'Fire Alarm Public Address', 'Campus Wi-Fi'],
      supportAvailable: 'Facility alert system notifies faculty immediately.',
      animationMode: fire ? 'assist' : 'work',
    },
    {
      id: 'uni_lab_tech',
      label: 'AI & Robotics Lab Technician',
      role: 'Laboratory Technical Staff',
      roleType: 'technician',
      locationLabel: 'AI, Robotics & Electronics Lab',
      floorIndex: 0,
      position: [-6.6, 0.32, -3.8],
      facingYaw: 0.4,
      scale: 1.22,
      status: powerOut
        ? state.electrical.criticalLoadPowered
          ? 'improved'
          : 'critical'
        : 'normal',
      statusLabel: powerOut
        ? state.electrical.criticalLoadPowered
          ? 'Improved condition after solution'
          : 'Simulated critical impact'
        : 'Normal',
      situation: powerOut
        ? state.electrical.criticalLoadPowered
          ? 'Campus Solar Microgrid + UPS keeps AI compute racks & robotics arm safely online for controlled shutdown.'
          : 'Unbuffered grid loss interrupts active robotic arm bench and server racks.'
        : 'Operating robotics arm & electronics workbench inside the glazed Academic Block.',
      staffResponse: 'Triggers clean server & robot arm E-stop during outage.',
      recommendedSolution: 'Rooftop Solar + Battery Microgrid for Lab Servers.',
      affectedSystems: ['AI Compute Servers', 'Robotics Arm Bus', 'Campus Substation'],
      supportAvailable: 'UPS monitoring terminal tracks battery hold time.',
      animationMode: 'work',
    },
    {
      id: 'uni_hostel_staff',
      label: 'Hostel Warden & Students',
      role: 'Hostel & Dining Operations',
      roleType: 'resident',
      locationLabel: 'Hostel Plaza & Dining Entrance',
      floorIndex: 0,
      position: [6.4, 0.2, 4.6],
      facingYaw: -Math.PI * 0.4,
      scale: 1.25,
      status: waterShort ? (mitigated ? 'improved' : 'attention') : 'normal',
      statusLabel: waterShort ? (mitigated ? 'Improved condition after solution' : 'Attention required') : 'Normal',
      situation: waterShort
        ? `Water storage tank pressure fell to ${Math.round(state.hydraulic.pressurePSI)} PSI; dining kitchens switch to conservation schedule.`
        : 'Supervising student hostels and dining hall courtyard comfortably.',
      staffResponse: 'Switches kitchen taps to emergency rainwater-fed storage cistern.',
      recommendedSolution: 'Rooftop Rainwater Harvesting & Filtration Storage.',
      affectedSystems: ['Hostel Water Tanks', 'Kitchen Plumbing', 'Sewage Treatment'],
      supportAvailable: 'Emergency water cisterns and conservation notices issued.',
      animationMode: 'walk',
    },
    {
      id: 'uni_engineer_security',
      label: 'Campus Maintenance Engineer',
      role: 'Facilities & Utility Maintenance Staff',
      roleType: 'engineer',
      locationLabel: flooded ? 'Basement Drainage Sump' : 'Campus Utility Yard',
      floorIndex: 0,
      position: [-10.8, 0.2, 6.2],
      targetPosition: flooded ? [-13.2, 0.2, 4.5] : powerOut ? [12.5, 0.2, -1.2] : [-10.8, 0.2, 6.2],
      facingYaw: 0,
      scale: 1.25,
      status: flooded || powerOut || fire ? (mitigated ? 'improved' : 'attention') : 'normal',
      statusLabel:
        flooded || powerOut || fire ? (mitigated ? 'Improved condition after solution' : 'Attention required') : 'Normal',
      situation: flooded
        ? 'Blocking flooded basement parking ramp and engaging storm drain sump pumps.'
        : powerOut
        ? 'Checking campus substation backup generator startup and lab feeder breakers.'
        : 'Monitoring campus utilities, sump pumps, and main gate access.',
      staffResponse: 'Deploys pump barriers at basement ramp and inspects electrical substation.',
      recommendedSolution: 'Permeable Campus Drainage & Basement Pump Automation.',
      affectedSystems: ['Basement Parking Ramp', 'Storm Culverts', 'Campus Substation', 'CCTV Network'],
      supportAvailable: 'Campus maintenance crew and emergency vehicle corridor cleared.',
      animationMode: flooded || powerOut ? 'work' : 'assist',
    },
  ];
}

export function buildUniversityEngineeringReport(
  state: UniversitySimulationState
): EngineeringAnalysisReport {
  const ev = UNIVERSITY_EVENTS.find((e) => e.id === state.eventId);
  const flood = state.runoff.isDrainageOverloaded;
  const severity: EngineeringAnalysisReport['severity'] =
    state.eventId === 'normal'
      ? 'Normal'
      : (flood && state.runoff.estimatedDepthM > 0.7) || state.fireAlarmActive || !state.electrical.criticalLoadPowered
      ? 'High'
      : 'Moderate';

  return {
    event: ev ? ev.title : 'Normal Campus Operations',
    cause:
      state.eventId === 'heavy_rain'
        ? `High rainfall (${state.rainfallMMHr} mm/hr) over 18 ha paved campus exceeded stormwater channel conveyance.`
        : state.eventId === 'power_failure'
        ? 'Campus ring-main electrical feeder interrupted.'
        : state.eventId === 'fire_alert'
        ? 'Workshop smoke detector triggered campus evacuation protocol.'
        : state.eventId === 'water_shortage'
        ? 'Municipal water supply drop depleted campus tank reserves.'
        : 'Nominal academic, hostel, laboratory, and utility operations.',
    affectedInfrastructure: [
      flood ? `Courtyard & Basement Ramp (${state.runoff.estimatedDepthM}m depth)` : 'Walkways & Basement Parking Clear',
      !state.electrical.nonEssentialLoadPowered ? 'Lecture Hall & Workshop Heavy Loads Shed' : 'Campus Substation Nominal',
      state.hydraulic.supplyShortage ? `Hostel/Dining Low Water (${state.hydraulic.pressurePSI} PSI)` : `Water Tanks & Mains Nominal (${state.hydraulic.pressurePSI} PSI)`,
    ],
    physicalImpact:
      state.eventId === 'heavy_rain'
        ? `Rational Method Q = ${state.runoff.peakRunoffM3s} m³/s exceeds drain capacity, pooling water in courtyard and threatening basement parking.`
        : state.eventId === 'power_failure'
        ? 'Academic lights dim to emergency strips while critical lab servers rely on campus microgrid/UPS.'
        : 'Campus environment updates visibly to reflect event status.',
    humanImpactSummary:
      'Students, faculty, lab technicians, hostel staff, and campus engineers respond with accessible walkway rerouting, safe lab shutdowns, or organized sports-ground assembly.',
    severity,
    severityExplanation:
      'Derived from calculated peak runoff surplus (m³/s), electrical critical-bus continuity, and water mains PSI.',
    engineeringSolution:
      state.appliedSolutions.length > 0
        ? `Installed: ${state.appliedSolutions.join(', ').replace(/_/g, ' ')}.`
        : 'Apply permeable courtyard drainage, rooftop rainwater harvesting, solar backup microgrid, or accessible egress ramps.',
    limitations:
      'Educational campus scale model; does not model individual pipe junction minor losses or structural fire spread kinetics.',
    beforeAfterSummary: {
      beforeMetricLabel: 'Runoff & Infrastructure Continuity',
      beforeValue: `${state.runoff.estimatedDepthM}m flood | ${state.electrical.activeSource.replace('_', ' ')}`,
      afterValue:
        state.appliedSolutions.length > 0
          ? `${state.runoff.estimatedDepthM}m flood | ${state.electrical.criticalLoadPowered ? 'Labs Powered' : 'At Risk'}`
          : 'Apply Solutions to Compare',
      netChangeExplanation:
        'Permeable pavers drop C from 0.86 to 0.52 and retention cisterns store roof volume, eliminating basement flood exposure.',
    },
    calculatedMetrics: [
      {
        label: 'Peak Storm Runoff (Q)',
        value: `${state.runoff.peakRunoffM3s} m³/s`,
        formulaUsed: state.runoff.formulaString,
        provenance: 'ESTIMATED',
      },
      {
        label: 'Courtyard Water Depth',
        value: `${state.runoff.estimatedDepthM} m`,
        provenance: 'SIMULATED',
      },
      {
        label: 'Critical Lab Bus',
        value: state.electrical.criticalLoadPowered ? 'POWERED' : 'OFFLINE',
        provenance: 'SIMULATED',
      },
      {
        label: 'Hostel Water Pressure',
        value: `${state.hydraulic.pressurePSI} PSI`,
        provenance: 'ESTIMATED',
      },
    ],
    assumptions: state.runoff.assumptions,
  };
}
