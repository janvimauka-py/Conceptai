import {
  EngineeringAnalysisReport,
  EngineeringEventOption,
  EngineeringSolutionSpec,
  HumanCharacterSpec,
  HumanImpactStage,
  InteriorFloorSpec,
  TwinEnvironmentId,
} from '../../types/digitalTwin';
import {
  computeElectricalCircuitBalance,
  computeHydraulicNetworkBalance,
  computeRationalRunoff,
  computeThermalHVACBalance,
  ElectricalCircuitResult,
  HydraulicNetworkResult,
  RationalRunoffResult,
  ThermalHVACResult,
} from './engineeringMathEngine';

export type ManagedDomainEnvId = Exclude<
  TwinEnvironmentId,
  'smart_city' | 'hospital_facility' | 'smart_university' | 'space_mission'
>;

export interface DomainConfigSpec {
  id: ManagedDomainEnvId;
  title: string;
  hasInterior: boolean;
  floors: InteriorFloorSpec[];
  events: EngineeringEventOption[];
  solutions: EngineeringSolutionSpec[];
  characterTemplates: Array<{
    id: string;
    label: string;
    role: string;
    roleType: HumanCharacterSpec['roleType'];
    locationLabel: string;
    position: [number, number, number];
    eventTargetPosition?: [number, number, number];
    facingYaw?: number;
    animationMode?: HumanCharacterSpec['animationMode'];
    eventAnimationMode?: HumanCharacterSpec['animationMode'];
    dependentSystems: string[];
    normalMsg: string;
    eventMsg: string;
    solutionMsg: string;
    staffResponse?: string;
    recommendedSolution?: string;
  }>;
  limitationsText: string;
}

export interface DomainSimulationState {
  envId: ManagedDomainEnvId;
  eventId: string;
  stage: HumanImpactStage;
  appliedSolutions: string[];
  // Physical driver values derived from event + solutions
  rainfallMMHr: number;
  windSpeedKmh: number;
  ambientTempC: number;
  earthquakeMag: number;
  mainGridAvailable: boolean;
  waterLeakActive: boolean;
  commsCutActive: boolean;
  coolingFault: boolean;
  // Computed transparent physics results
  runoff: RationalRunoffResult;
  electrical: ElectricalCircuitResult;
  hydraulic: HydraulicNetworkResult;
  thermal: ThermalHVACResult;
}

export const DOMAIN_CONFIGS: Record<ManagedDomainEnvId, DomainConfigSpec> = {
  // =========================================================================
  // E. INDUSTRIAL INFRASTRUCTURE (Factory, Mining, Automotive EV)
  // =========================================================================
  smart_factory: {
    id: 'smart_factory',
    title: 'Industrial Manufacturing, Assembly & Warehouse Facility',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'Floor: Robotics, Conveyors, Boiler & Cooling Plant',
        rooms: ['Robotic Assembly Line', 'Automated Warehouse', 'Boiler & Cooling Room', 'Loading Dock'],
        cameraPosition: [16, 12, 18],
        cameraTarget: [0, 1, 0],
      },
    ],
    events: [
      {
        id: 'cooling_overheat',
        title: 'Industrial Cooling Loop Failure & Machine Overheating',
        category: 'Thermal & Equipment Safety',
        shortDescription: 'Cooling pump trips; CNC spindles overheat, triggering automated thermal safety interlock shutdown.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
      {
        id: 'warehouse_flood',
        title: 'Loading Bay Flash Flooding & Warehouse Exposure',
        category: 'Hydrology',
        shortDescription: 'Heavy rain exceeds loading dock trench capacity, flooding ground-level pallet bays.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
      {
        id: 'power_disruption',
        title: 'Plant Electrical Outage & Safe Evacuation',
        category: 'Industrial Safety',
        shortDescription: 'Utility outage trips assembly lines; emergency lighting guides operators out of hazard bays.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'cooling_redundancy',
        title: 'N+1 Closed-Loop Chiller Redundancy & Safety Interlocks',
        category: 'Process Safety',
        description: 'Installs standby chilled-water heat exchangers and thermal vibration interlock sensors.',
        whatChangesIn3D: 'Secondary cyan cooling manifold activates; CNC machinery returns from red thermal state to nominal green.',
        limitations: 'Requires clean coolant make-up supply to sustain heat rejection.',
      },
      {
        id: 'plant_drainage_backup',
        title: 'Flood Barrier Gates, Sump Pumps & Backup Power Transfer',
        category: 'Infrastructure Continuity',
        description: 'Adds storm flood barriers at warehouse docks, permeable loading aprons, and emergency safety generator.',
        whatChangesIn3D: 'Loading dock floodwater clears; aisle egress lights and safety ventilation stay powered.',
        limitations: 'Full heavy robotics production pauses if bulk utility feeder stays offline.',
      },
    ],
    characterTemplates: [
      {
        id: 'fac_worker',
        label: 'Assembly Line Operator',
        role: 'Manufacturing Worker',
        roleType: 'worker',
        locationLabel: 'Conveyor & CNC Bay',
        position: [-2.5, 0.15, 2.2],
        eventTargetPosition: [-2.5, 0.15, 4.8],
        facingYaw: Math.PI,
        animationMode: 'work',
        eventAnimationMode: 'evacuate',
        dependentSystems: ['Conveyor Safety Interlocks', 'Cooling Loop', 'Emergency Lighting'],
        normalMsg: 'Operating automated assembly inspection station normally.',
        eventMsg: 'Machine thermal alarm / outage activates safety E-stop; stepping clear of hazard bay.',
        solutionMsg: 'Redundant chiller & emergency safety lighting stabilize workfloor.',
        staffResponse: 'Engages machine E-stop and moves toward green floor safety zone.',
        recommendedSolution: 'N+1 Closed-Loop Chiller Redundancy & Safety Interlocks.',
      },
      {
        id: 'fac_tech',
        label: 'Robotics & CNC Technician',
        role: 'Industrial Automation Technician',
        roleType: 'technician',
        locationLabel: 'CNC Machining Station',
        position: [-4.2, 0.15, -0.8],
        facingYaw: -0.4,
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['CNC Cooling Manifold', 'PLC Bus', 'Safety Relay'],
        normalMsg: 'Inspecting CNC spindle temperature & robotic end-effector alignment.',
        eventMsg: 'Checking thermal safety interlock fault on PLC HMI.',
        solutionMsg: 'Chiller redundancy clears spindle alarm.',
      },
      {
        id: 'fac_eng',
        label: 'Plant Maintenance Engineer',
        role: 'Controls & Boiler Engineer',
        roleType: 'engineer',
        locationLabel: 'Boiler & Cooling Room',
        position: [4.2, 0.15, -2.5],
        eventTargetPosition: [5.0, 0.15, -3.5],
        facingYaw: Math.PI * 0.5,
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['Chiller Plant', 'Electrical Switchgear', 'Loading Sump'],
        normalMsg: 'Monitoring spindle thermal telemetry and boiler header pressure.',
        eventMsg: 'Switching faulty chiller loop to isolation and verifying lockout safety interlocks.',
        solutionMsg: 'N+1 cooling manifold restored plant temperature to nominal operating band.',
        staffResponse: 'Isolates hot loop and activates standby cooling heat exchanger.',
        recommendedSolution: 'N+1 Closed-Loop Chiller Redundancy & Sump Protection.',
      },
    ],
    limitationsText: 'Simplified thermodynamic heat-rejection and plant flow model.',
  },
  mining_facility: {
    id: 'mining_facility',
    title: 'Subsurface Mining Shaft, Ventilation & Ore Conveyor',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'Surface Headframe, Crusher & Underground Shaft',
        rooms: ['Shaft Ventilation Stack', 'Jaw Crusher', 'Underground Haulage Drift'],
        cameraPosition: [16, 11, 17],
        cameraTarget: [0, 0, 0],
      },
    ],
    events: [
      {
        id: 'vent_power_loss',
        title: 'Primary Ventilation Fan Outage & Subsurface Evacuation',
        category: 'Mine Air Safety',
        shortDescription: 'Surface substation fault stops main shaft blower fans, halting subsurface excavation for air safety.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
      {
        id: 'heavy_rain',
        title: 'Pit & Shaft Dewatering Overload',
        category: 'Hydrology',
        shortDescription: 'Intense rain channels surface runoff toward shaft collar and underground sump pumps.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'redundant_vent_backup',
        title: 'Dual Diesel-Backed Ventilation Fans & Collar Berm',
        category: 'Life Safety & Dewatering',
        description: 'Pairs automatic diesel-backed ventilation fans with surface flood-diversion berms.',
        whatChangesIn3D: 'Surface ventilation fan blades resume spinning on backup power; shaft dewatering pump clears drift water.',
        limitations: 'Diesel ventilation reserves require surface fuel storage monitoring.',
      },
    ],
    characterTemplates: [
      {
        id: 'mine_worker',
        label: 'Underground Haulage Operator',
        role: 'Mining Crew',
        roleType: 'worker',
        locationLabel: 'Shaft Collar / Lift Station',
        position: [-3.2, 0.15, 2.8],
        animationMode: 'work',
        eventAnimationMode: 'evacuate',
        dependentSystems: ['Shaft Ventilation', 'Gas Monitors', 'Subsurface Dewatering'],
        normalMsg: 'Supervising autonomous ore conveyor loading cleanly.',
        eventMsg: 'Ventilation pressure drop triggers ascent to surface fresh-air muster station.',
        solutionMsg: 'Backup ventilation fan restores clean shaft airflow and safe gas dilution.',
      },
      {
        id: 'mine_eng',
        label: 'Mine Ventilation Engineer',
        role: 'Surface Safety & Air Engineer',
        roleType: 'engineer',
        locationLabel: 'Main Ventilation Blower Deck',
        position: [1.4, 0.15, -2.5],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['Ventilation Stack', 'Backup Diesel Drive', 'Collar Pumps'],
        normalMsg: 'Verifying airflow CFM and shaft methane scrubbers.',
        eventMsg: 'Engaging diesel standby drive for main shaft blower stack.',
        solutionMsg: 'Diesel fan drive restores continuous positive ventilation.',
      },
    ],
    limitationsText: 'Educational shaft airflow and collar hydrology model.',
  },
  automotive_ev: {
    id: 'automotive_ev',
    title: 'EV Drivetrain, 800V Battery Lab & Fast-Charging Hub',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'Testbay, BMS Cooling Loop & Fast-Charging Canopy',
        rooms: ['800V Dynamometer', 'Battery Thermal Loop', '350kW Charging Canopy'],
        cameraPosition: [14, 10, 15],
        cameraTarget: [0, 0.5, 0],
      },
    ],
    events: [
      {
        id: 'heatwave_thermal',
        title: 'Heatwave Fast-Charging Thermal Derating',
        category: 'Thermal Management',
        shortDescription: '42°C ambient conditions strain EV battery liquid chiller plates during 350kW charging.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'ev_cool_canopy_bess',
        title: 'Solar-Shaded Charging Canopy & Chilled-Loop Buffer BESS',
        category: 'EV Power & Thermal',
        description: 'Shades vehicles with PV canopy and adds stationary buffer battery + redundant coolant chiller.',
        whatChangesIn3D: 'Shaded PV canopy activates; battery chiller cools EV pack and offloads grid peaks.',
        limitations: 'Battery aging still constrains peak charge rate at extreme ambient temps.',
      },
    ],
    characterTemplates: [
      {
        id: 'ev_tech',
        label: 'EV Testbed Technician',
        role: 'High-Voltage BMS Engineer',
        roleType: 'technician',
        locationLabel: 'EV Charging & Cooling Bay',
        position: [2.8, 0.15, 2.0],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['800V Battery BMS', 'Coolant Chiller', '350kW Charger'],
        normalMsg: 'Testing regenerative braking efficiency and charging curves.',
        eventMsg: 'BMS throttles charging rate to protect cell chemistry against elevated coolant temperature.',
        solutionMsg: 'Shaded canopy + chilled coolant buffer restores fast-charging throughput.',
      },
      {
        id: 'ev_driver',
        label: 'EV Driver & Lounge Occupant',
        role: 'Electric Vehicle Commuter',
        roleType: 'resident',
        locationLabel: 'Fast-Charging Shade Lounge',
        position: [-2.4, 0.15, 2.5],
        facingYaw: 0.4,
        animationMode: 'sit',
        eventAnimationMode: 'idle',
        dependentSystems: ['PV Shade Canopy', 'DC Fast Charger'],
        normalMsg: 'Waiting comfortably under shaded canopy during 800V fast charge.',
        eventMsg: 'Experiencing thermal charge-rate derating during 42°C heatwave.',
        solutionMsg: 'Solar shade canopy & cooled charger restore full 20-minute top-up.',
      },
    ],
    limitationsText: 'Macro-level thermal/power balance; not a cell electrochemical aging FEA model.',
  },

  // =========================================================================
  // J. TELECOMMUNICATION AND DATA CENTRE INFRASTRUCTURE
  // =========================================================================
  data_center: {
    id: 'data_center',
    title: 'Telecom Exchange, Data Centre Campus & Cellular Hub',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'NOC Control Room, 42U Server Hall, CRAC Chillers & UPS',
        rooms: ['Server Rack Hall', 'NOC Control Room', 'CRAC Cooling Yard', 'Mobile 5G Tower'],
        cameraPosition: [15, 11, 17],
        cameraTarget: [0, 1.5, 0],
      },
    ],
    events: [
      {
        id: 'cooling_failure',
        title: 'CRAC Cooling Plant Failure & Server Thermal Surge',
        category: 'Thermal Runaway',
        shortDescription: 'Chilled-water CRAC handler stops, heating blade racks and threatening emergency service throttling.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
      {
        id: 'power_and_fibre_cut',
        title: 'Utility Outage & Underground Fibre-Optic Trunk Cut',
        category: 'Telecom Continuity',
        shortDescription: 'Excavation severs primary fibre link while utility feeder drops, disrupting internet and 5G cellular relays.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'dc_redundancy_suite',
        title: 'N+1 Cooling Redundancy, Flywheel UPS & Diverse Fibre Rings',
        category: 'Telecom Resilience',
        description: 'Activates secondary CRAC chiller, redundant generator transfer, and satellite/ring-diverse fibre rerouting.',
        whatChangesIn3D: 'Server racks return green, backup generator/CRAC units spin up, and redundant fibre tracer restores link.',
        limitations: 'Maintained battery/fuel autonomy still required during extended regional grid failures.',
      },
    ],
    characterTemplates: [
      {
        id: 'dc_net_eng',
        label: 'NOC Operations Engineer',
        role: 'Network Operations Controller',
        roleType: 'technician',
        locationLabel: 'NOC Control Desk',
        position: [-4.5, 0.15, 4.4],
        facingYaw: Math.PI,
        animationMode: 'sit',
        eventAnimationMode: 'work',
        dependentSystems: ['BGP Core Routers', 'Underground Fibre', 'Mobile Cell Tower'],
        normalMsg: 'Monitoring 100 Gbps backbone switches and regional 5G cell handoffs.',
        eventMsg: 'Alerted to optical loss-of-signal / thermal rack threshold; isolating hot compute pods.',
        solutionMsg: 'Traffic seamlessly rerouted onto diverse fibre ring; cooling restored.',
      },
      {
        id: 'dc_crac_tech',
        label: 'Data Center Cooling Technician',
        role: 'HVAC & Power Bus Engineer',
        roleType: 'engineer',
        locationLabel: 'CRAC Cooling Yard',
        position: [-9.2, 0.15, -1.8],
        facingYaw: -Math.PI / 2,
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['CRAC Chiller Units', 'Flywheel UPS', 'Backup Generator'],
        normalMsg: 'Inspecting chilled-water return manifolds outside Data Hall.',
        eventMsg: 'Responding to primary chiller fault and engaging N+1 standby cooling unit.',
        solutionMsg: 'Standby CRAC chiller stabilizes hot aisle temperatures cleanly.',
      },
      {
        id: 'dc_user',
        label: 'Telecom & Emergency Comms User',
        role: 'Community Digital User',
        roleType: 'resident',
        locationLabel: 'Nearby District / 5G Cell Sector',
        position: [11.0, 0.15, 6.2],
        animationMode: 'walk',
        eventAnimationMode: 'idle',
        dependentSystems: ['5G Mobile Tower', 'Internet Exchange'],
        normalMsg: 'Accessing online classes and municipal alert portals reliably.',
        eventMsg: 'Cellular & broadband connection degraded during unmitigated exchange disruption.',
        solutionMsg: 'Redundant fibre ring and backup tower microgrid restore mobile service.',
      },
    ],
    limitationsText: 'Simplified PUE and link availability simulation.',
  },

  // =========================================================================
  // F. TRANSPORT INFRASTRUCTURE (Airport, Railway, Roads/Bridge, Seaport)
  // =========================================================================
  airport_hub: {
    id: 'airport_hub',
    title: 'International Airport: Runways, Terminal, ATC & Baggage',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'Runway Apron, Terminal Baggage Hall & ATC Tower',
        rooms: ['Main Runway', 'Passenger Terminal', 'Automated Baggage Handling', 'ATC Control Tower', 'Hangar'],
        cameraPosition: [18, 13, 20],
        cameraTarget: [0, 1, 0],
      },
    ],
    events: [
      {
        id: 'storm_flood',
        title: 'Severe Crosswind Storm & Taxiway Drainage Overload',
        category: 'Aviation Weather',
        shortDescription: 'Heavy storm reduces visibility, pools water near terminal apron drains, and pauses baggage tugs.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
      {
        id: 'power_disruption',
        title: 'Terminal & Baggage Sorter Electrical Interruption',
        category: 'Terminal Power',
        shortDescription: 'Grid interruption slows baggage carousels and requires ATC tower backup power switchover.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'airport_resilience',
        title: 'Grooved Runway Drainage & CAT-III ATC Backup Microgrid',
        category: 'Aviation Resilience',
        description: 'Adds high-capacity apron storm culverts, dual ATS backup power for ATC/baggage, and covered passenger boarding guidance.',
        whatChangesIn3D: 'Apron floodwater clears; terminal concourse & ATC beacon light bright green under backup power.',
        limitations: 'Severe crosswinds exceeding aircraft certification still constrain landing slots.',
      },
    ],
    characterTemplates: [
      {
        id: 'air_passenger',
        label: 'Terminal Passengers',
        role: 'Air Travelers',
        roleType: 'resident',
        locationLabel: 'Departure Concourse & Gate',
        position: [4.8, 0.2, 2.8],
        animationMode: 'walk',
        eventAnimationMode: 'idle',
        dependentSystems: ['Terminal Concourse', 'Baggage Handling', 'Passenger Information'],
        normalMsg: 'Boarding smoothly through passenger concourse gates.',
        eventMsg: 'Experiencing baggage wait & gate re-allocation updates on terminal displays.',
        solutionMsg: 'Backup power & sheltered terminal guidance keep passenger boarding orderly.',
      },
      {
        id: 'air_baggage',
        label: 'Apron Baggage Staff',
        role: 'Airport Ground Handling Crew',
        roleType: 'worker',
        locationLabel: 'Apron & Jetbridge Yard',
        position: [1.0, 0.15, 4.2],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['Baggage Carousel Bus', 'Taxiway Drains'],
        normalMsg: 'Loading luggage carts onto airport baggage conveyors.',
        eventMsg: 'Securing electric tugs clear of pooled storm runoff on apron.',
        solutionMsg: 'Grooved runway drainage clears taxiway cleanly.',
      },
      {
        id: 'air_atc',
        label: 'ATC & Ground Operations Staff',
        role: 'Air Traffic & Apron Crew',
        roleType: 'engineer',
        locationLabel: 'ATC Control Tower Base',
        position: [-8.5, 0.15, -3.5],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['ATC Radar Tower', 'Runway Edge Lighting', 'Ground Tugs'],
        normalMsg: 'Sequencing arrivals and taxiway traffic safely.',
        eventMsg: 'Engaging tower backup UPS/generator and checking runway surface drainage.',
        solutionMsg: 'Runway lighting & radar remain continuously energized via CAT-III backup.',
      },
    ],
    limitationsText: 'Illustrative airport layout; does not perform real airspace separation or wake-turbulence modeling.',
  },
  railway_network: {
    id: 'railway_network',
    title: 'Electric Railway: Stations, Signaling, Bridge & Tunnel',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'Station Concourse, Electrified Tracks, Tunnel & Depot',
        rooms: ['Passenger Platforms', 'Signaling Box', 'Catenary Substation', 'Maintenance Depot'],
        cameraPosition: [16, 11, 18],
        cameraTarget: [0, 1, 0],
      },
    ],
    events: [
      {
        id: 'track_flood',
        title: 'Heavy Rainfall & Track/Tunnel Portal Flooding',
        category: 'Rail Hydrology',
        shortDescription: 'Stormwater submerges low-lying rail ballast and disrupts automatic signaling circuits.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
      {
        id: 'power_disruption',
        title: '25kV Catenary Traction Power Interruption',
        category: 'Rail Electrification',
        shortDescription: 'Traction substation trips, stalling electric commuter trains between platforms.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'rail_resilience',
        title: 'Elevated Ballast French Drains & Redundant Signaling UPS',
        category: 'Rail Continuity',
        description: 'Improves trackside French drainage, raises tunnel portal sump pumps, and connects backup traction feeder.',
        whatChangesIn3D: 'Track ballast clears of standing water, signals flash green, and electric train glides smoothly.',
        limitations: 'Severe rail washouts require physical track geometry inspection before full-speed resumption.',
      },
    ],
    characterTemplates: [
      {
        id: 'rail_commuter',
        label: 'Station Platform Passengers',
        role: 'Rail Commuters',
        roleType: 'resident',
        locationLabel: 'Central Rail Platform',
        // Platform box sits at y=0.4 with height 0.8 => surface y = 0.80!
        position: [-2.2, 0.82, 3.5],
        facingYaw: Math.PI,
        animationMode: 'idle',
        eventAnimationMode: 'walk',
        dependentSystems: ['Platform Lighting', 'Passenger Info Displays', 'Accessible Ramps'],
        normalMsg: 'Waiting safely behind yellow platform edges for commuter train arrival.',
        eventMsg: 'Delayed due to traction outage / flood caution; guided via station announcements.',
        solutionMsg: 'Signaling & backup rail shuttle bus corridor restore passenger flow.',
      },
      {
        id: 'rail_driver',
        label: 'Platform Seated Commuter',
        role: 'Passenger Waiting on Bench',
        roleType: 'resident',
        locationLabel: 'East Rail Platform Bench',
        position: [3.2, 0.82, 3.8],
        facingYaw: Math.PI,
        animationMode: 'sit',
        eventAnimationMode: 'idle',
        dependentSystems: ['Station Announcements', 'Traction Feeder'],
        normalMsg: 'Seated comfortably under covered railway canopy.',
        eventMsg: 'Monitors train delay countdown and follows platform safety announcements.',
        solutionMsg: 'Backup traction feeder restores scheduled headway.',
      },
      {
        id: 'rail_operator',
        label: 'Rail Signal & Train Operator',
        role: 'Transport Control Staff',
        roleType: 'engineer',
        locationLabel: 'Signal Box & Maintenance Depot',
        position: [5.0, 0.15, -3.5],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['Block Signaling', '25kV Catenary Feed', 'Tunnel Drainage'],
        normalMsg: 'Monitoring block signal intervals and catenary voltage.',
        eventMsg: 'Enforcing fail-safe red signal blocks and coordinating depot rerouting.',
        solutionMsg: 'Redundant traction feeder & cleared tunnel pumps restore timetable.',
      },
    ],
    limitationsText: 'Illustrative block-signaling physics.',
  },
  infrastructure_bridge: {
    id: 'infrastructure_bridge',
    title: 'Highways, Flyovers, Cable-Stayed Bridge & Tunnels',
    hasInterior: false,
    floors: [],
    events: [
      {
        id: 'cyclone_quake',
        title: 'High-Wind Gale & Educational Seismic Vibration Scenario',
        category: 'Structural Dynamics',
        shortDescription: 'Tests wind vortex sway and controlled educational ground vibration on bridge pylons, tunnel portals, and buried pipes.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
      {
        id: 'heavy_rain',
        title: 'Roadway Deck & Underpass Flash Flooding',
        category: 'Highway Drainage',
        shortDescription: 'Intense rain exceeds road catch-basin capacity, flooding lower approach lanes.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'bridge_maintenance_upgrade',
        title: 'Tuned Mass Dampers, Base-Isolation Bearings & Culvert Catch Basins',
        category: 'Structural & Drainage',
        description: 'Installs hydraulic bridge dampers, seismic elastomeric bearings, and enlarged underpass storm drains.',
        whatChangesIn3D: 'Pylon dampers engage in green; underpass road flooding clears and bridge oscillation steadies.',
        limitations: 'Extreme seismic events still require post-event visual/NDT structural bridge inspection.',
      },
    ],
    characterTemplates: [
      {
        id: 'br_driver',
        label: 'Highway Motorists & Pedestrians',
        role: 'Bridge Deck Commuters',
        roleType: 'resident',
        locationLabel: 'Bridge Deck Sidewalk',
        // Bridge deck box sits at y=1.2 with height 0.45 => surface y = 1.43!
        position: [-2.2, 1.44, 1.8],
        animationMode: 'walk',
        eventAnimationMode: 'evacuate',
        dependentSystems: ['Bridge Structural Bearings', 'Highway Drainage', 'Traffic Cameras'],
        normalMsg: 'Crossing multi-lane river bridge smoothly.',
        eventMsg: 'Speed restricted or rerouted via elevated flyover away from swaying/flooded approach.',
        solutionMsg: 'Structural dampers and cleared culverts reopen normal lanes safely.',
      },
      {
        id: 'br_eng',
        label: 'Structural Monitoring Engineer',
        role: 'Civil / Bridge Inspector',
        roleType: 'engineer',
        locationLabel: 'North Pylon Inspection Pad',
        position: [8.5, 0.15, 4.5],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['Fiber Strain Gauges', 'Tuned Mass Dampers', 'Underground Mains'],
        normalMsg: 'Reviewing real-time cable tension and accelerometer drift.',
        eventMsg: 'Inspecting pier bearings and coordinating traffic closure gates during peak stress.',
        solutionMsg: 'Dampers and cleared catch basins stabilize dynamic stress indices.',
      },
    ],
    limitationsText: 'Educational structural visualization; not an engineering finite-element (FEA) certification.',
  },
  ocean_port: {
    id: 'ocean_port',
    title: 'Deepwater Ocean Seaport: Cranes, Berths & Coastal Seawall',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'Quayside Cranes, Container Ship, Warehouse & Coastal Barrier',
        rooms: ['Ship Berth', 'Gantry Cranes', 'Storage Warehouse', 'Coastal Surge Seawall'],
        cameraPosition: [18, 12, 20],
        cameraTarget: [0, 1, 0],
      },
    ],
    events: [
      {
        id: 'coastal_surge',
        title: 'Storm Surge Water-Level Rise & Quayside Flooding',
        category: 'Coastal Hydrology',
        shortDescription: 'Elevated harbor water + heavy wind swells over quay edge, halting container gantry cranes.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'port_seawall_drainage',
        title: 'Deployable Coastal Floodwall & Elevated Reefer Power Bus',
        category: 'Coastal Protection',
        description: 'Constructs heightened harbor surge barrier wall, elevated transformer kiosks, and quayside drainage.',
        whatChangesIn3D: 'Coastal seawall barrier rises along harbor berth; crane yards remain dry and operational.',
        limitations: 'Extreme typhoon waves require vessels to anchor offshore until storm clears.',
      },
    ],
    characterTemplates: [
      {
        id: 'port_worker',
        label: 'Quayside Crane & Yard Workers',
        role: 'Maritime Logistics Crew',
        roleType: 'worker',
        locationLabel: 'Container Terminal Berth',
        // Quay concrete deck sits at y=0.35, height 0.7 => surface y = 0.70!
        position: [-3.5, 0.72, 3.2],
        eventTargetPosition: [2.5, 0.72, 6.2],
        animationMode: 'work',
        eventAnimationMode: 'evacuate',
        dependentSystems: ['Ship-to-Shore Cranes', 'Coastal Seawall', 'Reefer Power'],
        normalMsg: 'Coordinating container transfers cleanly along the quay.',
        eventMsg: 'Evacuating low berth edge toward terminal plaza during coastal storm surge.',
        solutionMsg: 'Coastal floodwall shields yard racks and maintains refrigerated cargo power.',
      },
      {
        id: 'port_eng',
        label: 'Harbor Safety Engineer',
        role: 'Coastal & Port Engineer',
        roleType: 'engineer',
        locationLabel: 'Terminal Yard Plaza',
        position: [2.8, 0.72, 5.2],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['Deployable Seawall', 'Reefer Power Substation'],
        normalMsg: 'Monitoring tide gauges and quay electrical cabinets.',
        eventMsg: 'Engaging deployable surge floodwall panels along harbor berth.',
        solutionMsg: 'Floodwall barrier protects terminal quay cleanly.',
      },
    ],
    limitationsText: 'Illustrative coastal berth geometry; not a hydrodynamic wave-modeling tool.',
  },

  // =========================================================================
  // G. ENERGY INFRASTRUCTURE
  // =========================================================================
  renewable_energy: {
    id: 'renewable_energy',
    title: 'Regional Energy Hub: Wind, Solar, Hydro, Thermal & BESS Grid',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'Generation Field, 400kV Substation, BESS & Grid Control Centre',
        rooms: ['Wind & Solar Field', 'Hydro/Thermal Plant', 'BESS Battery', 'Grid Control Room'],
        cameraPosition: [18, 12, 19],
        cameraTarget: [0, 1.5, 0],
      },
    ],
    events: [
      {
        id: 'demand_and_cloud_drop',
        title: 'Peak Heatwave Demand Surge + Wind/Solar Generation Drop',
        category: 'Grid Balancing',
        shortDescription: 'Solar & wind dips simultaneously as downstream city/hospital demand spikes.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
      {
        id: 'transformer_outage',
        title: 'Main Step-Up Transformer Trip & Cascading Voltage Drop',
        category: 'Grid Reliability',
        shortDescription: 'Transformer fault isolates feeder affecting connected homes, hospitals, and universities.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'grid_bess_redundancy',
        title: '100MWh Utility Battery (BESS) Dispatch & Dual Transformer Tie',
        category: 'Grid Stabilization',
        description: 'Automates instant BESS peak injection and switches load across redundant tie-transformer feeder.',
        whatChangesIn3D: 'BESS battery containers glow bright cyan-green; downstream Home/Hospital transmission towers stay lit.',
        limitations: 'Battery storage bridges short-to-medium deficits and relies on recharge intervals.',
      },
    ],
    characterTemplates: [
      {
        id: 'en_grid_eng',
        label: 'Grid Control Centre Engineer',
        role: 'Dispatch System Operator',
        roleType: 'engineer',
        locationLabel: 'BESS & Grid Dispatch Yard',
        position: [-2.0, 0.15, 5.2],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['BESS Storage', 'HVDC Ties', 'Transformer Substations'],
        normalMsg: 'Balancing wind, solar, and thermal dispatch cleanly at 50.0 Hz.',
        eventMsg: 'Detecting frequency dip and transformer overload; routing emergency BESS response.',
        solutionMsg: 'Battery storage and tie-feeder stabilize downstream hospital & city voltage.',
      },
      {
        id: 'en_field_tech',
        label: 'Solar & Wind Field Technician',
        role: 'Renewable Plant Technician',
        roleType: 'technician',
        locationLabel: 'PV Solar & Turbine Array',
        position: [1.5, 0.15, -0.5],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['Solar Inverters', 'Wind Turbine Pitch'],
        normalMsg: 'Inspecting solar inverter telemetry and turbine brake hydraulics.',
        eventMsg: 'Responding to output drop and switching tie inverter protection.',
        solutionMsg: 'BESS peak discharge offsets solar/wind generation slump.',
      },
      {
        id: 'en_resident',
        label: 'Connected Community Residents',
        role: 'Downstream Grid Consumers',
        roleType: 'resident',
        locationLabel: 'Connected Community Homes',
        position: [7.6, 0.15, 6.2],
        animationMode: 'idle',
        eventAnimationMode: 'walk',
        dependentSystems: ['Distribution Feeder', 'Substation'],
        normalMsg: 'Receiving stable residential electricity and community heating/cooling.',
        eventMsg: 'Voltage brownout affects neighborhood appliances during unmitigated transformer outage.',
        solutionMsg: 'Redundant tie feeder prevents neighborhood blackout.',
      },
    ],
    limitationsText: 'Macro energy balance without transient AC power-flow phase angle calculation.',
  },

  // =========================================================================
  // H. AGRICULTURE AND FOOD INFRASTRUCTURE
  // =========================================================================
  smart_agriculture: {
    id: 'smart_agriculture',
    title: 'Precision Farm, Greenhouses, Reservoir, Pumps & Cold Storage',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'Irrigated Crop Fields, Greenhouse & Cold Storage Interior',
        rooms: ['Center-Pivot & Drip Fields', 'Climate Greenhouse', 'Reservoir & Pump', 'Cold Storage Bay'],
        cameraPosition: [16, 11, 17],
        cameraTarget: [0, 0.5, 0],
      },
    ],
    events: [
      {
        id: 'drought_heat',
        title: 'Severe Drought, Falling Reservoir & Irrigation Stress',
        category: 'Agricultural Water',
        shortDescription: 'Extended heatwave dries topsoil and depletes the farm reservoir below suction pump threshold.',
        provenance: 'ESTIMATED',
        initialParameters: {},
      },
      {
        id: 'cold_storage_outage',
        title: 'Power Outage & Cold Storage Refrigeration Loss',
        category: 'Food Preservation',
        shortDescription: 'Food cold-storage warehouse loses grid power, allowing storage bay temperature to climb.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'precision_drip_solar',
        title: 'Precision Subsurface Drip, Covered Reservoir & Solar Cold-Storage Backup',
        category: 'Climate Resilience',
        description: 'Cuts evaporative spray loss by 45% with targeted drip lines and backs up cold storage chillers with solar+battery.',
        whatChangesIn3D: 'Moisture sensors turn green across green crops; shaded reservoir recovers and cold-storage units stay frosted.',
        limitations: 'Multi-season aquifer depletion still limits regional agricultural acreage.',
      },
    ],
    characterTemplates: [
      {
        id: 'ag_farmer',
        label: 'Precision Farm Agronomist',
        role: 'Farmers & Greenhouse Crew',
        roleType: 'worker',
        locationLabel: 'Greenhouse & Irrigated Crops',
        position: [-2.8, 0.15, 4.2],
        animationMode: 'walk',
        eventAnimationMode: 'assist',
        dependentSystems: ['Soil Moisture Probes', 'Irrigation Pumps', 'Crop Fields'],
        normalMsg: 'Managing greenhouse climate vents and automated irrigation schedules.',
        eventMsg: 'Checking crop root wilting stress during severe reservoir drought.',
        solutionMsg: 'Subsurface drip lines protect crop moisture cleanly.',
      },
      {
        id: 'ag_tech',
        label: 'Cold-Storage Refrigeration Technician',
        role: 'Food Preservation Technician',
        roleType: 'technician',
        locationLabel: 'Harvest Cold Storage Bay',
        position: [2.6, 0.15, 6.2],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['Cold Storage Chillers', 'Solar Microgrid Buffer'],
        normalMsg: 'Monitoring produce storage temperatures (+2°C).',
        eventMsg: 'Responding to compressor power loss to safeguard stored harvest.',
        solutionMsg: 'Solar-backed cold-chain battery stabilizes chilling loops.',
      },
    ],
    limitationsText: 'Illustrative crop moisture & cold-storage heat balance model.',
  },

  // =========================================================================
  // I. WATER AND WASTEWATER INFRASTRUCTURE
  // =========================================================================
  water_management: {
    id: 'water_management',
    title: 'Hydro Dam, Treatment Plant, Underground Mains & Sewage Facility',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'Hydro Dam, Filtration Plant, Pump House & Underground Pipes',
        rooms: ['Concrete Arch Dam', 'Water Treatment Basins', 'Sewage Clarifiers', 'Underground Distribution'],
        cameraPosition: [17, 12, 18],
        cameraTarget: [0, 1, 0],
      },
    ],
    events: [
      {
        id: 'pipe_burst_leak',
        title: 'Trunk Water Main Leakage & Treatment Disruption',
        category: 'Hydraulic Integrity',
        shortDescription: 'Subsurface pipe burst drops network distribution PSI and forces pump shutdown to protect motors.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
      {
        id: 'heavy_rain_spillway',
        title: 'Extreme Basin Inflow & Stormwater Drainage Overload',
        category: 'Flood & Dam Safety',
        shortDescription: 'Heavy catchment runoff fills reservoir and overloads downstream stormwater drains.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'water_leak_redundancy',
        title: 'Acoustic Leak Sensors, Redundant Pumps & Automated Bypass Loop',
        category: 'Water Resilience',
        description: 'Adds real-time acoustic pipe monitoring, automatic gate valves, and N+1 variable-frequency pumps.',
        whatChangesIn3D: 'Spillway gates modulate cleanly; underground bypass line turns green restoring city water PSI.',
        limitations: 'Structural dam crest maintenance and periodic pipeline rehabilitation remain necessary.',
      },
    ],
    characterTemplates: [
      {
        id: 'wat_eng',
        label: 'Water Treatment & Hydraulic Engineer',
        role: 'Water Systems Engineer',
        roleType: 'engineer',
        locationLabel: 'Treatment Clarifier & Pump Gallery',
        position: [0.0, 0.15, 5.2],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['Acoustic Leak Sensors', 'Booster Pumps', 'Chlorination Basins'],
        normalMsg: 'Maintaining distribution pressure and clean turbidity treatment targets.',
        eventMsg: 'Pinpointing broken underground section via acoustic sensors and closing sector valve.',
        solutionMsg: 'Backup booster pumps & bypass main restore municipal water continuity.',
      },
      {
        id: 'wat_resident',
        label: 'Municipal Community Residents',
        role: 'Neighborhood Water Consumers',
        roleType: 'resident',
        locationLabel: 'District Tap Distribution Zone',
        position: [-8.2, 0.15, 6.8],
        animationMode: 'idle',
        eventAnimationMode: 'walk',
        dependentSystems: ['Potable Water Mains', 'Treatment Basins'],
        normalMsg: 'Clean pressurized drinking water flowing reliably to homes.',
        eventMsg: 'Low water pressure prompts conservation advisory until bypass loop closes.',
        solutionMsg: 'Bypass loop & redundant boosters restore full 60+ PSI.',
      },
    ],
    limitationsText: 'Simplified storage/pressure model; not a transient water-hammer EPANET surge simulation.',
  },

  // =========================================================================
  // K. ENVIRONMENTAL INFRASTRUCTURE
  // =========================================================================
  earth_climate: {
    id: 'earth_climate',
    title: 'Flood Embankments, Coastal Seawall, Green Corridors & Retention Basin',
    hasInterior: false,
    floors: [],
    events: [
      {
        id: 'coastal_river_flood',
        title: 'Coastal Surge & Riverine Floodplain Overload',
        category: 'Environmental Protection',
        shortDescription: 'Combined sea surge and river rainfall breach unprotected low banks, flooding adjacent neighborhoods.',
        provenance: 'ESTIMATED',
        initialParameters: {},
      },
      {
        id: 'heatwave_drought',
        title: 'Prolonged Heatwave & Urban Ecosystem Drying',
        category: 'Heat Island Mitigation',
        shortDescription: 'High temperatures heat bare concrete basins while wetlands dry out.',
        provenance: 'ESTIMATED',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'green_corridors_levees',
        title: 'Terraced River Embankments, Retention Basin & Urban Green Corridors',
        category: 'Nature-Based + Civil Defense',
        description: 'Combines engineered floodwalls/embankments with sunken green retention parks and dense canopy shade.',
        whatChangesIn3D: 'Terraced embankments hold river surge safely; green sponge park absorbs storm volume and cools surroundings.',
        limitations: 'Extreme multi-day storm surges exceeding design levee height require early community evacuation.',
      },
    ],
    characterTemplates: [
      {
        id: 'env_eng',
        label: 'Environmental & Coastal Engineer',
        role: 'Watershed Protection Team',
        roleType: 'engineer',
        locationLabel: 'Levee & Flood Gauge Station',
        position: [-3.2, 0.15, 4.5],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['River Stage Gauges', 'Retention Basin', 'Weather Station'],
        normalMsg: 'Tracking watershed moisture, canopy cooling, and river stage.',
        eventMsg: 'Issuing river-crest overflow warnings and opening floodplain retention sluice gates.',
        solutionMsg: 'Green bioswale corridors and floodwalls protect nearby homes safely.',
      },
      {
        id: 'env_resident',
        label: 'Riverside Neighborhood Residents',
        role: 'Community Floodplain Residents',
        roleType: 'resident',
        locationLabel: 'East Riverfront Bank',
        position: [8.5, 0.15, 5.5],
        animationMode: 'walk',
        eventAnimationMode: 'evacuate',
        dependentSystems: ['Coastal Seawall', 'Retention Bioswale'],
        normalMsg: 'Enjoying shaded green corridor parks safely beside riverfront.',
        eventMsg: 'Heeding river crest warning and moving clear of low banks.',
        solutionMsg: 'Terraced flood embankments and sponge corridor keep bank safe.',
      },
    ],
    limitationsText: 'Regional conceptual hydrology and microclimate demonstration model.',
  },

  // =========================================================================
  // L. DISASTER MANAGEMENT INFRASTRUCTURE (NEW CATEGORY)
  // =========================================================================
  disaster_management: {
    id: 'disaster_management',
    title: 'Emergency Operations Centre (EOC), Disaster Shelters & Rescue Corridor',
    hasInterior: true,
    floors: [
      {
        floorNumber: 0,
        label: 'EOC Command Room, Elevated Shelter & Backup Microgrid',
        rooms: ['EOC Dispatch Command', 'Community Disaster Shelter', 'Emergency Access Road', 'Medical Triage Pod'],
        cameraPosition: [16, 11, 18],
        cameraTarget: [0, 1, 0],
      },
    ],
    events: [
      {
        id: 'compound_disaster',
        title: 'Simulated Compound Flood + Grid Blackout Emergency',
        category: 'Multi-Agency Emergency',
        shortDescription: 'Regional utility drops during severe storm flooding; community relies on elevated EOC shelter and rescue vehicles.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ],
    solutions: [
      {
        id: 'eoc_resilience_hub',
        title: 'Elevated Rescue Viaduct, Off-Grid Solar/Water Cistern & SatCom Array',
        category: 'Disaster Resilience',
        description: 'Ensures EOC command room, shelter medical pods, and emergency access corridor stay passable and powered independently.',
        whatChangesIn3D: 'Shelter microgrid lights green, elevated emergency access bridge stays clear of floodwater, and sirens/SatCom link stays active.',
        limitations: 'Shelter capacity has finite beds and stored food/water rations requiring logistics resupply after 72h.',
      },
    ],
    characterTemplates: [
      {
        id: 'dis_coord',
        label: 'Rescue & EOC Commander',
        role: 'Emergency Operations Staff',
        roleType: 'responder',
        locationLabel: 'EOC Elevated Command Room',
        // EOC sits on 0.8m raised concrete plinth => surface y = 0.82!
        position: [-3.5, 0.82, -2.5],
        animationMode: 'work',
        eventAnimationMode: 'assist',
        dependentSystems: ['Public Warning Sirens', 'SatCom Dish', 'Rescue Dispatch'],
        normalMsg: 'Running preparedness drills and checking shelter medical stock inside glazed EOC.',
        eventMsg: 'Activating community sirens, opening dry shelters, and dispatching ambulances along viaduct.',
        solutionMsg: 'Independent solar microgrid & water cistern keep all sheltered residents supported cleanly.',
      },
      {
        id: 'dis_viaduct_medic',
        label: 'Viaduct Rescue Paramedic',
        role: 'Emergency Response Medic',
        roleType: 'responder',
        locationLabel: 'Elevated Rescue Viaduct',
        // Viaduct roadway sits at y=1.1, height 0.35 => top surface = 1.28!
        position: [-2.0, 1.3, 8.2],
        animationMode: 'walk',
        eventAnimationMode: 'assist',
        dependentSystems: ['Elevated Access Viaduct', 'Medical Triage Pod'],
        normalMsg: 'Inspecting elevated rescue road clearance.',
        eventMsg: 'Guiding emergency ambulances safely above floodwaters toward Disaster Shelter.',
        solutionMsg: 'Solar-lit elevated corridor preserves unimpeded rescue routing.',
      },
      {
        id: 'dis_residents',
        label: 'Sheltered Residents',
        role: 'Evacuated Community Members',
        roleType: 'resident',
        locationLabel: 'Elevated Shelter Terrace',
        position: [3.2, 0.2, 6.2],
        eventTargetPosition: [5.0, 0.32, 5.6],
        animationMode: 'idle',
        eventAnimationMode: 'evacuate',
        dependentSystems: ['Elevated Shelter Building', 'Backup Water Cistern', 'Accessible Entry'],
        normalMsg: 'Community members participating in preparedness briefing on shelter plaza.',
        eventMsg: 'Moving calmly onto elevated shelter apron away from flooded streets.',
        solutionMsg: 'Self-contained microgrid lighting, clean drinking water, and triage support active.',
      },
    ],
    limitationsText: 'Hypothetical disaster preparedness educational demonstration.',
  },
};

export function createInitialDomainState(envId: ManagedDomainEnvId): DomainSimulationState {
  return computeDomainState({
    envId,
    eventId: 'normal',
    stage: 'NORMAL',
    appliedSolutions: [],
    rainfallMMHr: 0,
    windSpeedKmh: 18,
    ambientTempC: 24,
    earthquakeMag: 0,
    mainGridAvailable: true,
    waterLeakActive: false,
    commsCutActive: false,
    coolingFault: false,
  });
}

export function applyDomainEvent(
  prev: DomainSimulationState,
  eventId: string
): DomainSimulationState {
  const isNormal = eventId === 'normal';
  return computeDomainState({
    ...prev,
    eventId,
    stage: isNormal ? 'NORMAL' : prev.appliedSolutions.length > 0 ? 'SOLUTION' : 'EVENT',
    rainfallMMHr:
      eventId.includes('flood') || eventId.includes('rain') || eventId.includes('storm') || eventId.includes('surge') || eventId.includes('disaster')
        ? 115
        : 0,
    windSpeedKmh:
      eventId.includes('storm') || eventId.includes('cyclone') || eventId.includes('surge') ? 95 : 18,
    ambientTempC: eventId.includes('heat') || eventId.includes('drought') ? 42 : 24,
    earthquakeMag: eventId.includes('quake') ? 5.8 : 0,
    mainGridAvailable: !(
      eventId.includes('power') ||
      eventId.includes('outage') ||
      eventId.includes('transformer') ||
      eventId.includes('disaster')
    ),
    waterLeakActive: eventId.includes('leak') || eventId.includes('burst') || eventId.includes('drought'),
    commsCutActive: eventId.includes('fibre'),
    coolingFault: eventId.includes('cooling') || eventId.includes('overheat'),
  });
}

export function computeDomainState(
  raw: Omit<DomainSimulationState, 'runoff' | 'electrical' | 'hydraulic' | 'thermal'>
): DomainSimulationState {
  const hasAnyFix = raw.appliedSolutions.length > 0;

  const runoff = computeRationalRunoff({
    runoffCoefficientC: hasAnyFix ? 0.54 : 0.85,
    rainfallIntensityMMHr: raw.rainfallMMHr,
    catchmentAreaHectares: 20,
    drainageCapacityM3s: hasAnyFix ? 5.6 : 2.2,
    durationMinutes: 60,
    retentionVolumeM3: hasAnyFix ? 2500 : 0,
  });

  const electrical = computeElectricalCircuitBalance({
    mainGridAvailable: raw.mainGridAvailable,
    generatorAvailable: hasAnyFix,
    generatorStarted: !raw.mainGridAvailable && hasAnyFix,
    upsInstalled: true,
    upsCapacityKWh: hasAnyFix ? 250 : 60,
    upsHealthPercent: hasAnyFix ? 96 : 75,
    criticalLoadKW: 110,
    semiCriticalLoadKW: 130,
    nonEssentialLoadKW: 180,
    circuitSeparationEnabled: hasAnyFix,
  });

  const hydraulic = computeHydraulicNetworkBalance({
    inflowLpm: raw.waterLeakActive && !hasAnyFix ? 180 : 720,
    demandLpm: 620,
    leakageLpm: raw.waterLeakActive && !hasAnyFix ? 320 : 0,
    tankCapacityLiters: hasAnyFix ? 400000 : 180000,
    currentLevelPct: raw.waterLeakActive && !hasAnyFix ? 22 : 84,
    backupPumpsOnline: hasAnyFix,
  });

  const effectiveCoolingOn =
    electrical.criticalLoadPowered && (!raw.coolingFault || hasAnyFix);
  const thermal = computeThermalHVACBalance({
    ambientTempC: raw.ambientTempC,
    hvacPowered: effectiveCoolingOn,
    redundantChillerOnline: hasAnyFix,
    coolRoofOrShade: hasAnyFix,
    internalHeatGainC: raw.coolingFault ? 12 : 4,
  });

  return {
    ...raw,
    runoff,
    electrical,
    hydraulic,
    thermal,
  };
}

export function buildDomainHumanCharacters(
  state: DomainSimulationState
): HumanCharacterSpec[] {
  const cfg = DOMAIN_CONFIGS[state.envId];
  const isEvent = state.eventId !== 'normal';
  const fixed = isEvent && state.appliedSolutions.length > 0;
  const critical =
    (!state.electrical.criticalLoadPowered || state.runoff.estimatedDepthM > 0.7 || state.thermal.thermalAlert) &&
    !fixed;

  return cfg.characterTemplates.map((tpl) => ({
    id: tpl.id,
    label: tpl.label,
    role: tpl.role,
    roleType: tpl.roleType,
    locationLabel: tpl.locationLabel,
    floorIndex: 0,
    position: tpl.position,
    targetPosition: isEvent && !fixed && tpl.eventTargetPosition ? tpl.eventTargetPosition : tpl.position,
    facingYaw: tpl.facingYaw ?? 0,
    scale: 1.2,
    status: !isEvent ? 'normal' : fixed ? 'improved' : critical ? 'critical' : 'attention',
    statusLabel: !isEvent
      ? 'Normal'
      : fixed
      ? 'Improved condition after solution'
      : critical
      ? 'Simulated critical impact'
      : 'Attention required',
    situation: !isEvent ? tpl.normalMsg : fixed ? tpl.solutionMsg : tpl.eventMsg,
    staffResponse: tpl.staffResponse || 'Engineering & operations crew responding using domain safety protocols.',
    recommendedSolution: tpl.recommendedSolution || cfg.solutions[0]?.title || 'Apply domain engineering upgrade.',
    affectedSystems: tpl.dependentSystems,
    supportAvailable: 'Engineering response crew & automated failover procedures active.',
    animationMode: !isEvent
      ? tpl.animationMode || 'work'
      : fixed
      ? tpl.animationMode || 'work'
      : tpl.eventAnimationMode || 'assist',
  }));
}

export function buildDomainReport(state: DomainSimulationState): EngineeringAnalysisReport {
  const cfg = DOMAIN_CONFIGS[state.envId];
  const ev = cfg.events.find((e) => e.id === state.eventId);
  const isEvent = state.eventId !== 'normal';
  const fixed = isEvent && state.appliedSolutions.length > 0;

  return {
    event: ev ? ev.title : `Normal Operations — ${cfg.title}`,
    cause: ev
      ? ev.shortDescription
      : 'Operating within normal climatic, hydraulic, and electrical tolerances.',
    affectedInfrastructure: isEvent
      ? [
          state.runoff.isDrainageOverloaded
            ? `Stormwater Drainage Surcharged (+${state.runoff.estimatedDepthM}m)`
            : 'Site Drainage Clear',
          !state.electrical.criticalLoadPowered
            ? 'Critical Power Bus Depleted'
            : `Power Supply via ${state.electrical.activeSource.replace('_', ' ')}`,
          state.thermal.thermalAlert
            ? `Equipment/Interior Thermal Alert (${state.thermal.indoorTempC}°C)`
            : `Thermal State (${state.thermal.indoorTempC}°C)`,
        ]
      : ['All primary & utility subsystems operational'],
    physicalImpact: isEvent
      ? 'Physical environment updates in 3D: flood levels rise, lighting changes during outages, and structural/thermal indicators turn alert.'
      : 'No disruption active.',
    humanImpactSummary:
      'Workers, operators, engineers, and community members are modeled as fictional agents showing operational dependencies and protective interventions.',
    severity: !isEvent ? 'Normal' : fixed ? 'Moderate' : 'High',
    severityExplanation:
      'Assessed from calculated Rational runoff excess, electrical critical bus continuity, hydraulic PSI, and thermal equilibrium.',
    engineeringSolution:
      state.appliedSolutions.length > 0
        ? `Deployed ${state.appliedSolutions.length} engineering solution(s).`
        : cfg.solutions[0]?.title || 'Apply domain engineering upgrade.',
    limitations: cfg.limitationsText,
    beforeAfterSummary: {
      beforeMetricLabel: 'Calculated Equilibrium',
      beforeValue: `Depth ${state.runoff.estimatedDepthM}m | ${state.electrical.activeSource.replace('_', ' ')} | ${state.thermal.indoorTempC}°C`,
      afterValue: fixed
        ? `Depth ${state.runoff.estimatedDepthM}m | ${state.electrical.activeSource.replace('_', ' ')} | ${state.thermal.indoorTempC}°C`
        : 'Apply Solutions to Compare',
      netChangeExplanation:
        'Redundant engineering design isolates faults and absorbs external environmental extremes.',
    },
    calculatedMetrics: [
      {
        label: 'Peak Storm Runoff',
        value: `${state.runoff.peakRunoffM3s} m³/s`,
        formulaUsed: state.runoff.formulaString,
        provenance: 'ESTIMATED',
      },
      {
        label: 'Power Continuity',
        value: state.electrical.activeSource.replace('_', ' '),
        provenance: 'SIMULATED',
      },
      {
        label: 'Thermal State',
        value: `${state.thermal.indoorTempC} °C`,
        provenance: 'ESTIMATED',
      },
      {
        label: 'Water Pressure',
        value: `${state.hydraulic.pressurePSI} PSI`,
        provenance: 'ESTIMATED',
      },
    ],
    assumptions: [...state.runoff.assumptions, ...state.electrical.assumptions],
  };
}
