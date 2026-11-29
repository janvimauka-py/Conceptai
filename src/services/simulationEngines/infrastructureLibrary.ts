import {
  InfrastructureCategoryId,
  TwinEnvironmentId,
  DataProvenance,
  InteriorFloorSpec,
  EngineeringEventOption,
  EngineeringSolutionSpec,
} from '../../types/digitalTwin';

export interface InfrastructureCategorySpec {
  id: InfrastructureCategoryId;
  code: string; // 'A'..'L'
  name: string;
  shortLabel: string;
  description: string;
  environmentIds: TwinEnvironmentId[];
  primaryEnvId: TwinEnvironmentId;
  hasInteriors: boolean;
  hasUnderground: boolean;
  defaultProvenance: DataProvenance;
  howBuiltSummary: string;
  howWorksSummary: string;
}

export const INFRASTRUCTURE_CATEGORIES: InfrastructureCategorySpec[] = [
  {
    id: 'urban_city',
    code: 'A',
    name: 'Urban and Smart City Infrastructure',
    shortLabel: 'Urban & Smart City',
    description:
      'Integrated residential, commercial, school, hospital, roadway, flyover, bridge, transit, park, water, drainage, power, and underground utility systems.',
    environmentIds: ['smart_city'],
    primaryEnvId: 'smart_city',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'SIMULATED',
    howBuiltSummary:
      'Constructed in vertical layers: deep pile foundations & buried utility trenches (water, sewage, HV, fiber) under graded asphalt roads, reinforced bridges/flyovers, steel-frame towers, and drainage watersheds.',
    howWorksSummary:
      'Electrical substations transform HV power to district feeders; reservoirs and booster pumps maintain hydraulic head; gravity drainage channels divert surface runoff (`Q = C × I × A`) into river corridors.',
  },
  {
    id: 'university_campus',
    code: 'B',
    name: 'University Digital Twin',
    shortLabel: 'University Campus',
    description:
      'Academic departments (CS, AI/Robotics, Electronics, Mechanical, Civil), library, lecture theatres, hostels, dining halls, sports grounds, and campus utilities.',
    environmentIds: ['smart_university'],
    primaryEnvId: 'smart_university',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'HYPOTHETICAL',
    howBuiltSummary:
      'Organized around zoned academic blocks, specialized engineering lab wings, multi-story student hostels, stormwater courtyard basins, and a ring-main campus substation and chilled-water loop.',
    howWorksSummary:
      'Central substation and rooftop solar supply variable lab & hostel loads; rainwater drains from pitched roofs to courtyard inlets; backup generators isolate high-priority server/research loads.',
  },
  {
    id: 'space_systems',
    code: 'C',
    name: 'Space Infrastructure',
    shortLabel: 'Space Systems',
    description:
      'Space launch complex, orbital satellites (comms, weather, EO, nav), modular Space Station with explorable interiors, and Lunar research infrastructure.',
    environmentIds: ['space_mission'],
    primaryEnvId: 'space_mission',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'HYPOTHETICAL',
    howBuiltSummary:
      'Combines terrestrial reinforced launch pads, umbilical towers, and mission control bunkers with pressure-hulled orbital station trusses, photovoltaic wings, thermal radiator panels, and regolith-shielded lunar habitats.',
    howWorksSummary:
      'Ground telemetry antennas track orbital passes via S/Ka-band relays; solar arrays charge onboard Li-ion batteries for orbital eclipse periods; closed-loop ECLSS regulates O2, CO2 scrubbing, and radiator thermal rejection.',
  },
  {
    id: 'hospital_healthcare',
    code: 'D',
    name: 'Hospital and Healthcare Infrastructure',
    shortLabel: 'Hospital & ICU',
    description:
      'Multi-floor clinical hub featuring Emergency Department, General Wards, ICU, Operation Theatres, Diagnostics (MRI/CT), Medical Gas, Electrical/UPS/Generator rooms, and HVAC.',
    environmentIds: ['hospital_facility'],
    primaryEnvId: 'hospital_facility',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'HYPOTHETICAL',
    howBuiltSummary:
      'Built around strict clinical life-safety zoning: separated Essential (Life-Safety & Critical Branch) vs. Non-Essential electrical busbars, automated transfer switches (ATS), battery UPS banks, medical gas copper manifolds, and positive-pressure OR/ICU HVAC.',
    howWorksSummary:
      'Main utility transformers supply all hospital floors continuously. Upon utility loss, instantaneous battery UPS holds ICU monitors/ventilators for zero transfer interruption while the backup diesel generator synchronizes within ~10–15 seconds to sustain critical clinical loads.',
  },
  {
    id: 'industrial_systems',
    code: 'E',
    name: 'Industrial Infrastructure',
    shortLabel: 'Industry & Factories',
    description:
      'Automated manufacturing assembly lines, robotics, warehouses, boiler rooms, cooling plants, electrical distribution, water/waste treatment, and worker safety systems.',
    environmentIds: ['smart_factory', 'mining_facility', 'automotive_ev'],
    primaryEnvId: 'smart_factory',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'SIMULATED',
    howBuiltSummary:
      'Steel portal-frame industrial halls housing reinforced machine footings, overhead busway trays, closed-loop cooling towers, boiler steam headers, and perimeter fire-suppression/effluent trenches.',
    howWorksSummary:
      'Variable-frequency conveyors synchronize CNC machining and 6-axis robotics while chilled-water heat exchangers dissipate spindle friction and electrical panels trigger safety interlocks on fault.',
  },
  {
    id: 'transport_systems',
    code: 'F',
    name: 'Transport Infrastructure',
    shortLabel: 'Transport Networks',
    description:
      'Dedicated 3D environments for Airports (runways, terminals, ATC), Railways (stations, signaling, tracks), Highways/Bridges/Tunnels, and Ocean Seaports.',
    environmentIds: ['airport_hub', 'railway_network', 'infrastructure_bridge', 'ocean_port'],
    primaryEnvId: 'airport_hub',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'SIMULATED',
    howBuiltSummary:
      'Deep geotechnical foundations supporting runways, high-speed catenary rail corridors, long-span cable-stayed bridges, ventilated rock tunnels, and piled deepwater quay walls.',
    howWorksSummary:
      'Block signaling, air traffic radar, tuned bridge mass dampers, and automated quay cranes regulate multimodal passenger and cargo throughput within strict headway and structural wind/flood margins.',
  },
  {
    id: 'energy_systems',
    code: 'G',
    name: 'Energy Infrastructure',
    shortLabel: 'Energy & Grid',
    description:
      'Thermal/Hydro stations, Solar farms, Wind farms, HV substations, transformers, transmission towers, BESS battery storage, and Grid Control Centre.',
    environmentIds: ['renewable_energy'],
    primaryEnvId: 'renewable_energy',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'SIMULATED',
    howBuiltSummary:
      'Combines generation assets (14MW wind turbines, tracking solar arrays, hydro turbines) wired via step-up transformers and high-voltage pylons into substation switchgear and utility BESS containers.',
    howWorksSummary:
      'Real-time dispatch balances generation against connected city, hospital, and university load demand at nominal frequency (50/60 Hz), using BESS discharge to absorb cloud/wind transients.',
  },
  {
    id: 'agriculture_food',
    code: 'H',
    name: 'Agriculture and Food Infrastructure',
    shortLabel: 'Agriculture & Food',
    description:
      'Farms, climate-controlled greenhouses, precision irrigation pipes, water reservoirs, pump stations, soil sensors, weather stations, grain silos, and cold storage.',
    environmentIds: ['smart_agriculture'],
    primaryEnvId: 'smart_agriculture',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'ESTIMATED',
    howBuiltSummary:
      'Combines graded agricultural plots, subsurface HDPE drip irrigation mains fed by booster pump stations, automated vent-controlled greenhouses, and insulated vapor-compression cold storage buildings.',
    howWorksSummary:
      'Soil capacitance probes trigger automated pivot/drip valves to match crop evapotranspiration, while cold storage chillers keep harvested produce within safe thermal bounds.',
  },
  {
    id: 'water_wastewater',
    code: 'I',
    name: 'Water and Wastewater Infrastructure',
    shortLabel: 'Water & Wastewater',
    description:
      'Dams, reservoirs, potable treatment basins, booster pump stations, pressurized underground distribution pipes, sewage treatment, stormwater drains, and rivers.',
    environmentIds: ['water_management'],
    primaryEnvId: 'water_management',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'SIMULATED',
    howBuiltSummary:
      'Gravity concrete arch dams feeding raw water into coagulation/filtration treatment plants, pumping mains buried 1.5–2.5m underground, and separated stormwater and sanitary sewer networks.',
    howWorksSummary:
      'Centrifugal pumps maintain positive distribution pressure (45–70 PSI) to prevent contamination intrusion while acoustic flow sensors monitor pipes for pressure drops indicating bursts.',
  },
  {
    id: 'telecom_datacenter',
    code: 'J',
    name: 'Telecommunication and Data Centre Infrastructure',
    shortLabel: 'Telecom & Data Centres',
    description:
      'Data centre campus with server halls, CRAC chillers, UPS/diesel generators, NOC control room, underground fibre-optic routes, and 5G cellular towers.',
    environmentIds: ['data_center'],
    primaryEnvId: 'data_center',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'SIMULATED',
    howBuiltSummary:
      'Raised-floor cold-aisle containment server halls backed by N+1 chilled water CRAC handlers, rotary/static UPS banks, backup diesel generators, and armoured underground fibre conduit rings.',
    howWorksSummary:
      'Redundant BGP core routers distribute high-throughput fiber traffic to regional 5G cell towers while continuous CRAC heat rejection keeps PUE optimal and prevents server thermal throttling.',
  },
  {
    id: 'environmental_protection',
    code: 'K',
    name: 'Environmental Infrastructure',
    shortLabel: 'Environmental & Flood',
    description:
      'Flood protection levees, river embankments, coastal seawalls, green bioswale corridors, retention basins, weather monitoring stations, and disaster coordination.',
    environmentIds: ['earth_climate'],
    primaryEnvId: 'earth_climate',
    hasInteriors: false,
    hasUnderground: true,
    defaultProvenance: 'ESTIMATED',
    howBuiltSummary:
      'Engineered earthen/concrete floodwalls, terraced river embankments, permeable green sponges, subsurface retention vaults, and automated ultrasonic river-stage gauges.',
    howWorksSummary:
      'Slows peak storm runoff velocity, absorbs excess surge volume into temporary retention basins, cools urban heat islands via evapotranspiration shade canopies, and issues early stage alerts.',
  },
  {
    id: 'disaster_management',
    code: 'L',
    name: 'Disaster Management Infrastructure',
    shortLabel: 'Disaster Management',
    description:
      'Emergency Operations Centre (EOC), disaster shelters, public sirens/warnings, emergency access roads, medical triage pods, and self-contained power/water backup.',
    environmentIds: ['disaster_management'],
    primaryEnvId: 'disaster_management',
    hasInteriors: true,
    hasUnderground: true,
    defaultProvenance: 'HYPOTHETICAL',
    howBuiltSummary:
      'Base-isolated reinforced EOC command building elevated above 100-year floodplains, linked to redundant satellite communications, elevated emergency access viaducts, and hardened water/fuel cisterns.',
    howWorksSummary:
      'Aggregates multi-hazard alerts, dispatches rescue responders along cleared access corridors, opens stocked community shelters with independent microgrids, and guides vulnerable populations safely.',
  },
];

// Environment readiness registry — strictly factual! Every hub flips to 'ready' once built & verified.
export type TwinImplementationStage = 'ready' | 'upgrading';

export const HUB_IMPLEMENTATION_STAGE: Record<TwinEnvironmentId, TwinImplementationStage> = {
  smart_city: 'ready',
  hospital_facility: 'ready',
  smart_university: 'ready',
  space_mission: 'ready',
  smart_factory: 'ready',
  mining_facility: 'ready',
  automotive_ev: 'ready',
  data_center: 'ready',
  airport_hub: 'ready',
  railway_network: 'ready',
  infrastructure_bridge: 'ready',
  ocean_port: 'ready',
  renewable_energy: 'ready',
  smart_agriculture: 'ready',
  water_management: 'ready',
  earth_climate: 'ready',
  disaster_management: 'ready',
};

export function getCategoryForEnvironment(envId: TwinEnvironmentId): InfrastructureCategorySpec {
  return (
    INFRASTRUCTURE_CATEGORIES.find((c) => c.environmentIds.includes(envId)) ||
    INFRASTRUCTURE_CATEGORIES[0]
  );
}
