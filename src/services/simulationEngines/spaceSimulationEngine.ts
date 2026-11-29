import {
  EngineeringAnalysisReport,
  EngineeringEventOption,
  EngineeringSolutionSpec,
  HumanCharacterSpec,
  HumanImpactStage,
  InteriorFloorSpec,
} from '../../types/digitalTwin';

export type SpaceEventId =
  | 'normal'
  | 'power_disruption'
  | 'comms_disruption'
  | 'thermal_failure'
  | 'solar_degradation'
  | 'orbital_debris';

export interface SpaceSimulationState {
  eventId: SpaceEventId;
  stage: HumanImpactStage;
  appliedSolutions: string[];
  activeZone: number; // 0=Launch Complex, 1=Satellites & Orbit, 2=Space Station, 3=Lunar Base
  // Physical modeled telemetry
  solarOutputPercent: number;
  batteryReservePercent: number;
  lifeSupportPowered: boolean;
  nonEssentialLabsPaused: boolean;
  primaryCommsOnline: boolean;
  backupRelayActive: boolean;
  moduleInternalTempC: number;
  radiatorLoopHealthy: boolean;
  debrisAlertActive: boolean;
}

export const SPACE_ZONES: InteriorFloorSpec[] = [
  {
    floorNumber: 0,
    label: 'Zone 1: Launch Complex & Mission Control',
    rooms: ['Launch Pad', 'Umbilical Tower', 'Rocket Assembly (VAB)', 'Mission Control', 'Tracking Dish'],
    cameraPosition: [18, 12, 20],
    cameraTarget: [0, 2, 0],
  },
  {
    floorNumber: 1,
    label: 'Zone 2: Earth Orbit Satellites & Debris',
    rooms: ['Comms Sat', 'Weather Sat', 'Earth Observation Sat', 'Nav Sat', 'Ground Relay'],
    cameraPosition: [0, 5, 11],
    cameraTarget: [0, 0, 0],
  },
  {
    floorNumber: 2,
    label: 'Zone 3: Modular Space Station',
    rooms: ['Research Module', 'Crew Living', 'Docking Node', 'Solar Arrays', 'Thermal Radiators'],
    cameraPosition: [10, 7, 13],
    cameraTarget: [0, 0, 0],
  },
  {
    floorNumber: 3,
    label: 'Zone 4: Lunar Research Base',
    rooms: ['Habitation Modules', 'Science Lab', 'Rover Garage', 'Solar Farm', 'Landing Pad'],
    cameraPosition: [14, 9, 15],
    cameraTarget: [0, 0.5, 0],
  },
];

export const SPACE_EVENTS: EngineeringEventOption[] = [
  {
    id: 'power_disruption',
    title: 'Space Simulation 1: Station / Module Power Disruption',
    category: 'Orbital Power Allocation',
    shortDescription:
      'Power bus drops in Station Research Module. Life support switches to battery storage while non-essential science payloads are shed.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'power_disruption' },
  },
  {
    id: 'comms_disruption',
    title: 'Space Simulation 2: Primary Ground-Space Link Loss',
    category: 'Telemetry & Relay',
    shortDescription:
      'Atmospheric storm or antenna tracking error interrupts direct ground station downlink; system evaluates backup orbital relay links.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'comms_disruption' },
  },
  {
    id: 'thermal_failure',
    title: 'Space Simulation 3: Thermal Control Radiator Loop Fault',
    category: 'Thermal Regulation',
    shortDescription:
      'Ammonia cooling loop flow reduction elevates Space Station internal temperature above safe astronaut comfort limits.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'thermal_failure' },
  },
  {
    id: 'solar_degradation',
    title: 'Space Simulation 4: Solar Array Performance Reduction',
    category: 'Energy Redundancy',
    shortDescription:
      'Lunar dust accumulation or micrometeoroid cell degradation drops array yield from 100% to 45%, draining battery buffers.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'solar_degradation' },
  },
  {
    id: 'orbital_debris',
    title: 'Space Simulation 5: Hypothetical Orbital Debris Conjunction',
    category: 'Orbital Safety Concepts',
    shortDescription:
      'Educational visualization using clearly labelled HYPOTHETICAL debris fragments to explain conjunction risk and avoidance concepts.',
    provenance: 'HYPOTHETICAL',
    initialParameters: { eventId: 'orbital_debris' },
  },
];

export const SPACE_SOLUTIONS: EngineeringSolutionSpec[] = [
  {
    id: 'redundant_power_bus',
    title: 'Cross-Strapped Redundant Power & Regenerative Fuel Cells',
    category: 'Power Architecture',
    description:
      'Links standby busbars and high-density lithium/regenerative storage across modules to prevent single-point life-support drops.',
    whatChangesIn3D: 'Power conduits glow green across Station & Lunar pods; battery reserve stabilizes above 82%.',
    limitations: 'Increases spacecraft wet launch mass and battery thermal dissipation load.',
  },
  {
    id: 'backup_relay_link',
    title: 'Dual-Frequency Optical + Ka-Band Relay Satellite Handover',
    category: 'Communications',
    description:
      'Establishes automatic handover from direct ground dish to GEO relay constellation when regional weather attenuates direct link.',
    whatChangesIn3D: 'Activates crisp green backup communication arc bridging Spacecraft → GEO Relay → Mission Control.',
    limitations: 'Adds ~240 ms speed-of-light propagation latency through geostationary hops.',
  },
  {
    id: 'redundant_thermal_radiators',
    title: 'Dual-Loop Thermal Radiator & Phase-Change Heat Sink',
    category: 'Thermal Control',
    description:
      'Engages secondary radiator wing and internal phase-change thermal buffers to dump metabolic and avionics heat to deep space.',
    whatChangesIn3D: 'Secondary thermal panels illuminate cyan-cool; module internal temperature cools from ~37°C to 22°C.',
    limitations: 'Radiator panels must orient edge-on to sunlight to reject heat efficiently.',
  },
  {
    id: 'solar_shield_and_maneuver',
    title: 'Whipple Debris Shielding & Automated RCS Avoidance Burn',
    category: 'Orbital Protection & Solar',
    description:
      'Deploys Whipple bumper shields, electrostatic lunar dust mitigation on solar wings, and delta-V collision avoidance planning.',
    whatChangesIn3D: 'Highlights Station orbital safety corridor clear of debris band and boosts solar recovery to 88%.',
    limitations: 'Avoidance maneuvers expend non-renewable propellant and briefly pause microgravity experiments.',
  },
];

export function createInitialSpaceState(): SpaceSimulationState {
  return computeSpaceState({
    eventId: 'normal',
    stage: 'NORMAL',
    appliedSolutions: [],
    activeZone: 2, // Start at Space Station or allow jumping cleanly across Launch / Orbit / Station / Lunar
    solarOutputPercent: 100,
    batteryReservePercent: 92,
    lifeSupportPowered: true,
    nonEssentialLabsPaused: false,
    primaryCommsOnline: true,
    backupRelayActive: false,
    moduleInternalTempC: 21,
    radiatorLoopHealthy: true,
    debrisAlertActive: false,
  });
}

export function applySpaceEvent(
  prev: SpaceSimulationState,
  eventId: SpaceEventId
): SpaceSimulationState {
  return computeSpaceState({
    ...prev,
    eventId,
    stage: eventId === 'normal' ? 'NORMAL' : prev.appliedSolutions.length > 0 ? 'SOLUTION' : 'EVENT',
    solarOutputPercent: eventId === 'solar_degradation' ? 42 : eventId === 'power_disruption' ? 50 : 100,
    batteryReservePercent: eventId === 'power_disruption' ? 46 : eventId === 'solar_degradation' ? 52 : 92,
    nonEssentialLabsPaused: eventId === 'power_disruption',
    primaryCommsOnline: eventId !== 'comms_disruption',
    radiatorLoopHealthy: eventId !== 'thermal_failure',
    moduleInternalTempC: eventId === 'thermal_failure' ? 38 : 21,
    debrisAlertActive: eventId === 'orbital_debris',
  });
}

export function computeSpaceState(raw: SpaceSimulationState): SpaceSimulationState {
  const sols = raw.appliedSolutions || [];
  const hasPowerFix = sols.includes('redundant_power_bus');
  const hasCommsFix = sols.includes('backup_relay_link');
  const hasThermalFix = sols.includes('redundant_thermal_radiators');
  const hasDebrisSolarFix = sols.includes('solar_shield_and_maneuver');

  const solarOutputPercent = hasDebrisSolarFix
    ? Math.max(88, raw.solarOutputPercent)
    : raw.solarOutputPercent;
  const batteryReservePercent = hasPowerFix
    ? Math.max(84, raw.batteryReservePercent)
    : raw.batteryReservePercent;
  const moduleInternalTempC = hasThermalFix
    ? Math.min(22, raw.moduleInternalTempC)
    : raw.moduleInternalTempC;
  const backupRelayActive = !raw.primaryCommsOnline && hasCommsFix;

  return {
    ...raw,
    solarOutputPercent,
    batteryReservePercent,
    lifeSupportPowered: batteryReservePercent > 15,
    nonEssentialLabsPaused: raw.eventId === 'power_disruption' && !hasPowerFix,
    backupRelayActive,
    moduleInternalTempC,
    radiatorLoopHealthy: raw.radiatorLoopHealthy || hasThermalFix,
  };
}

export function buildSpaceHumanCharacters(state: SpaceSimulationState): HumanCharacterSpec[] {
  const powerAlert = state.eventId === 'power_disruption' || state.eventId === 'solar_degradation';
  const thermalAlert = state.moduleInternalTempC >= 32;
  const commsAlert = !state.primaryCommsOnline && !state.backupRelayActive;
  const debrisAlert = state.debrisAlertActive && !state.appliedSolutions.includes('solar_shield_and_maneuver');

  const zone0Chars: HumanCharacterSpec[] = [
    {
      id: 'space_flight_director',
      label: 'Mission Control Flight Director',
      role: 'Mission-Control Telemetry Officer',
      roleType: 'engineer',
      locationLabel: 'Launch Complex — Mission Control Room',
      floorIndex: 0,
      position: [4.4, 0.25, 3.8],
      facingYaw: Math.PI,
      scale: 1.05,
      status: commsAlert || powerAlert || thermalAlert ? 'attention' : 'normal',
      statusLabel: commsAlert || powerAlert || thermalAlert ? 'Attention required' : 'Normal',
      situation: commsAlert
        ? 'Primary S-band ground signal dropped; initiating backup orbital relay satellite handover.'
        : 'Seated at Mission Control desk monitoring rocket umbilical status and orbital crew telemetry.',
      staffResponse: 'Directs backup GEO relay handover and crew checklists.',
      recommendedSolution: 'Backup GEO Data Relay & Dual Ground Dish Link.',
      affectedSystems: ['Mission Control Consoles', 'Telemetry Dish', 'Weather Station'],
      supportAvailable: 'Dual ground station network & automated fault checklists active.',
      animationMode: 'sit',
    },
    {
      id: 'space_telemetry_eng',
      label: 'Systems Operations Engineer',
      role: 'Propulsion & Comms Controller',
      roleType: 'technician',
      locationLabel: 'Mission Control Desk',
      floorIndex: 0,
      position: [6.8, 0.25, 3.8],
      facingYaw: Math.PI,
      scale: 1.05,
      status: commsAlert || powerAlert ? 'attention' : 'normal',
      statusLabel: commsAlert || powerAlert ? 'Attention required' : 'Normal',
      situation: 'Operating live telemetry consoles inside glazed Mission Control center.',
      staffResponse: 'Confirms orbital power budget and thermal loops.',
      recommendedSolution: 'Redundant Station Power Bus & Thermal Radiators.',
      affectedSystems: ['Mission Control Wall', 'Telemetry Dish'],
      supportAvailable: 'Dual console redundancy active.',
      animationMode: 'sit',
    },
    {
      id: 'space_ground_tech',
      label: 'Pad & Tracking Technician',
      role: 'Launch Complex Engineer',
      roleType: 'worker',
      locationLabel: 'Launch Pad Perimeter',
      floorIndex: 0,
      position: [-3.2, 0.2, 5.2],
      facingYaw: 0.4,
      scale: 1.15,
      status: state.backupRelayActive ? 'improved' : commsAlert ? 'attention' : 'normal',
      statusLabel: state.backupRelayActive
        ? 'Improved condition after solution'
        : commsAlert
        ? 'Attention required'
        : 'Normal',
      situation: 'Inspecting launch pad power cabling and ground station antenna azimuth.',
      staffResponse: 'Verifies antenna alignment toward relay corridor.',
      recommendedSolution: 'Dual Dish Ground Network Backup.',
      affectedSystems: ['Ground Tracking Antenna', 'Vehicle Integration Facility'],
      supportAvailable: 'Site safety perimeter and weather radar monitoring.',
      animationMode: 'work',
    },
  ];

  const isLunar = state.activeZone === 3;
  const zone23Chars: HumanCharacterSpec[] = [
    {
      id: 'space_astronaut_cmd',
      label: isLunar ? 'Lunar Habitat Commander' : 'Station Commander Astronaut',
      role: 'Orbital & Lunar Crew Astronaut',
      roleType: 'astronaut',
      locationLabel: isLunar ? 'Lunar Geodesic Habitat' : 'Station Habitation & ECLSS Module',
      floorIndex: state.activeZone,
      position: isLunar ? [-2.5, 0.05, 0.2] : [-1.8, -0.35, 0.2],
      facingYaw: 0.2,
      scale: isLunar ? 0.95 : 0.72,
      status: thermalAlert || debrisAlert
        ? 'critical'
        : powerAlert || commsAlert
        ? 'attention'
        : state.appliedSolutions.length > 0
        ? 'improved'
        : 'normal',
      statusLabel:
        thermalAlert || debrisAlert
          ? 'Simulated critical impact'
          : state.appliedSolutions.length > 0
          ? 'Improved condition after solution'
          : powerAlert || commsAlert
          ? 'Attention required'
          : 'Normal',
      situation: thermalAlert
        ? `Cabin temperature rose to ${state.moduleInternalTempC}°C after radiator loop fault; throttling avionics inside module.`
        : powerAlert
        ? `Monitoring battery reserve (${state.batteryReservePercent}%) inside Habitat Module while science racks pause.`
        : debrisAlert
        ? 'Reviewing hypothetical conjunction advisory and safe-haven shelter check inside Habitat.'
        : 'Working inside glass-bay orbital/lunar habitation module with nominal O2 pressure.',
      staffResponse: 'Audits ECLSS O2 scrubber & closes backup valve loops.',
      recommendedSolution: 'Redundant Power Bus + Rotating Thermal Radiators.',
      affectedSystems: ['ECLSS Life Support', 'Solar Array Bus', 'Thermal Control Loop'],
      supportAvailable: 'Supported continuously by Ground Mission Control flight team.',
      animationMode: 'work',
    },
    {
      id: 'space_astronaut_eng',
      label: isLunar ? 'Lunar Rover Astronaut' : 'Research Module Astronaut',
      role: 'Payload & EVA Specialist',
      roleType: 'astronaut',
      locationLabel: isLunar ? 'Lunar Rover & Solar Array' : 'Station Research Lab Module',
      floorIndex: state.activeZone,
      position: isLunar ? [2.6, 0.05, 3.2] : [2.2, -0.35, 0.2],
      facingYaw: -0.4,
      scale: isLunar ? 0.95 : 0.72,
      status: state.appliedSolutions.length > 0 ? 'improved' : powerAlert ? 'attention' : 'normal',
      statusLabel:
        state.appliedSolutions.length > 0
          ? 'Improved condition after solution'
          : powerAlert
          ? 'Attention required'
          : 'Normal',
      situation: powerAlert
        ? 'Switching microgravity science racks into safe low-power standby cleanly.'
        : 'Conducting microgravity & surface exploration research.',
      staffResponse: 'Coordinates payload standby with Ground Mission Control.',
      recommendedSolution: 'Solar Array Electrostatic Dust Shielding + Bus Tie.',
      affectedSystems: ['Science Racks', 'Thermal Radiators', 'Solar Arrays'],
      supportAvailable: 'Mission flight team & automated safing.',
      animationMode: 'work',
    },
    ...(!isLunar
      ? [
          {
            id: 'space_astronaut_eva',
            label: 'EVA Truss Astronaut',
            role: 'Orbital Maintenance Specialist',
            roleType: 'astronaut' as const,
            locationLabel: 'Exterior Solar Array Truss',
            floorIndex: 2,
            position: [4.2, 0.25, 1.4] as [number, number, number],
            facingYaw: -0.5,
            scale: 0.78,
            status: (debrisAlert || powerAlert ? 'attention' : state.appliedSolutions.length > 0 ? 'improved' : 'normal') as HumanCharacterSpec['status'],
            statusLabel: debrisAlert || powerAlert ? 'Attention required' : 'Normal',
            situation: debrisAlert
              ? 'Pausing exterior EVA inspection and transitioning inside airlock ahead of hypothetical orbital avoidance burn.'
              : 'Inspecting photovoltaic solar wing gimbal and radiator joints on truss.',
            staffResponse: 'Retracts toward airlock during debris avoidance burn.',
            recommendedSolution: 'Whipple Debris Shielding & Automated RCS Avoidance Burn.',
            affectedSystems: ['Solar Array Wings', 'Airlock Hatch', 'Integrated Truss'],
            supportAvailable: 'Continuous S-band voice tether to Commander & Ground Control.',
            animationMode: (debrisAlert ? 'evacuate' : 'assist') as HumanCharacterSpec['animationMode'],
          },
        ]
      : []),
  ];

  return [...zone0Chars, ...zone23Chars];
}

export function buildSpaceEngineeringReport(state: SpaceSimulationState): EngineeringAnalysisReport {
  const ev = SPACE_EVENTS.find((e) => e.id === state.eventId);
  const thermalCrit = state.moduleInternalTempC >= 32;
  const severity: EngineeringAnalysisReport['severity'] =
    state.eventId === 'normal'
      ? 'Normal'
      : thermalCrit || (!state.primaryCommsOnline && !state.backupRelayActive)
      ? 'High'
      : 'Moderate';

  return {
    event: ev ? ev.title : 'Nominal Multi-Zone Space Operations',
    cause:
      state.eventId === 'power_disruption'
        ? 'Main distribution bus drop triggers load-shedding controller to isolate ECLSS from experimental payloads.'
        : state.eventId === 'comms_disruption'
        ? 'Direct S-band ground-to-orbit radio link interrupted by simulated storm fade / pointing loss.'
        : state.eventId === 'thermal_failure'
        ? 'Heat-rejection radiator circulation drop lowers thermal dumping rate in vacuum environment.'
        : state.eventId === 'solar_degradation'
        ? 'Reduced photovoltaic output (42%) stresses eclipse battery reserve margins.'
        : state.eventId === 'orbital_debris'
        ? 'Hypothetical non-operational debris stream enters nearby orbital shell.'
        : 'Nominal solar generation, ground-space telemetry, thermal rejection, and life support.',
    affectedInfrastructure: [
      state.nonEssentialLabsPaused ? 'Science Payload Racks Paused (Life-Support Prioritized)' : 'Station Payloads Powered',
      !state.primaryCommsOnline
        ? state.backupRelayActive
          ? 'Primary Link Out -> Backup GEO Relay Handover ACTIVE'
          : 'Primary Ground Telemetry Interrupted'
        : 'Ground-Orbit S/Ka-Band Nominal',
      thermalCrit ? `Module Cabin Elevated (${state.moduleInternalTempC}°C)` : `Thermal Regulation Nominal (${state.moduleInternalTempC}°C)`,
    ],
    physicalImpact:
      'Visible status changes on Space Station solar arrays, thermal radiator louvers, ground antenna links, and orbital debris band.',
    humanImpactSummary:
      'Educational disclaimer: All personnel are simulated. Shows how astronauts monitor ECLSS reserves and thermal alerts while Mission Control engineers restore redundant links.',
    severity,
    severityExplanation:
      'Severity accounts for ECLSS life-support margin, thermal equilibrium (<27°C safe comfort), and active telemetry availability.',
    engineeringSolution:
      state.appliedSolutions.length > 0
        ? `Deployed: ${state.appliedSolutions.join(', ').replace(/_/g, ' ')}.`
        : 'Deploy cross-strapped battery redundancy, GEO relay comms handover, dual radiator loops, or Whipple shields.',
    limitations:
      'Educational illustrative space environment. Does not claim real NASA/ESA flight dynamics, orbital ephemeris predictions, or radiation dosing accuracy.',
    beforeAfterSummary: {
      beforeMetricLabel: 'Power / Thermal / Comms Continuity',
      beforeValue: `${state.solarOutputPercent}% Solar | ${state.moduleInternalTempC}°C`,
      afterValue:
        state.appliedSolutions.length > 0
          ? `${state.solarOutputPercent}% Solar | ${state.moduleInternalTempC}°C (${state.backupRelayActive || state.primaryCommsOnline ? 'Comms Active' : 'No Link'})`
          : 'Apply Redundancy Solutions',
      netChangeExplanation:
        'Cross-strapped buses, relay handovers, and secondary radiator loops eliminate single points of failure in harsh vacuum conditions.',
    },
    calculatedMetrics: [
      {
        label: 'Solar Output',
        value: `${state.solarOutputPercent}%`,
        provenance: 'SIMULATED',
      },
      {
        label: 'Battery Reserve',
        value: `${state.batteryReservePercent}%`,
        provenance: 'SIMULATED',
      },
      {
        label: 'Cabin Thermal State',
        value: `${state.moduleInternalTempC} °C`,
        provenance: 'SIMULATED',
      },
      {
        label: 'Debris Model',
        value: state.debrisAlertActive ? 'Hypothetical Alert' : 'Clear Corridor',
        provenance: 'HYPOTHETICAL',
      },
    ],
    assumptions: [
      'Orbital rings and distances are scaled visually for clear inspection rather than 1:1 earth-radius ratios.',
      'Does NOT claim real mission trajectory predictions or operational spaceflight telemetry.',
    ],
  };
}
