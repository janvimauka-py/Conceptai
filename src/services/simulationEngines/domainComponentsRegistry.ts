import { TwinEnvironmentId } from '../../types/digitalTwin';

export interface TwinComponentSpec {
  id: string;
  name: string;
  category: string;
  purpose: string;
  material: string;
  engineeringFunction: string;
}

export interface TwinLearnTopic {
  title: string;
  beginnerExplanation: string;
  advancedEngineering: string;
  equation: string;
  equationMeaning: string;
}

export interface TwinKnowledgeBundle {
  exploreOverview: string;
  components: TwinComponentSpec[];
  learnTopics: TwinLearnTopic[];
}

export const TWIN_KNOWLEDGE_BUNDLES: Partial<Record<TwinEnvironmentId, TwinKnowledgeBundle>> = {
  space_mission: {
    exploreOverview:
      'Navigate across the Solar System, deep-space nebulae, a relativistic 3D Black Hole laboratory, Orbital Space Station, Satellites, and Lunar Research Base. Zoom smoothly around the accretion disk or click any spacecraft subsystem.',
    components: [
      {
        id: 'black_hole_core',
        name: 'Black Hole Event Horizon & Accretion Disk',
        category: 'Relativistic Astrophysics',
        purpose: 'Visualizes extreme spacetime curvature where escape velocity exceeds the speed of light.',
        material: 'Superheated relativistic ionized plasma accretion disk surrounding gravitational singularity.',
        engineeringFunction: 'Produces gravitational lensing halo and relativistic synchrotron radiation jets.',
      },
      {
        id: 'space_station_core',
        name: 'Modular Orbital Research Station',
        category: 'Orbital Habitat',
        purpose: 'Sustains crew life support (ECLSS), microgravity science, and orbital telemetry.',
        material: 'Whipple-shielded aluminum-lithium alloy pressure hulls & Kevlar thermal blankets.',
        engineeringFunction: 'Maintains 101.3 kPa breathable cabin atmosphere and active thermal rejection.',
      },
      {
        id: 'solar_wings',
        name: 'Articulating Photovoltaic Solar Wings',
        category: 'Space Power',
        purpose: 'Generates electrical power for life support, avionics, and science payloads.',
        material: 'Triple-junction GaInP/GaAs/Ge photovoltaic cells on flexible carbon-fiber booms.',
        engineeringFunction: 'Sun-tracking gimbals convert solar irradiance (1,361 W/m²) into regulated DC bus voltage.',
      },
      {
        id: 'sat_comms',
        name: 'GEO Optical & Ka-Band Relay Satellite',
        category: 'Communications',
        purpose: 'Maintains continuous Earth-to-orbit telemetry when ground stations are blocked.',
        material: 'Beryllium parabolic reflectors, gold MLI thermal foil, and xenon Hall thrusters.',
        engineeringFunction: 'Relays laser optical crosslinks and high-gain microwave beams to Mission Control.',
      },
      {
        id: 'radiator_panels',
        name: 'Ammonia Thermal Control Radiators',
        category: 'Thermal Control',
        purpose: 'Rejects metabolic and electronic waste heat into the vacuum of deep space.',
        material: 'Titanium-clad aluminum honeycomb heat-pipe panels with high-emissivity white coating.',
        engineeringFunction: 'Radiates thermal energy via Stefan-Boltzmann fourth-power infrared emission.',
      },
    ],
    learnTopics: [
      {
        title: 'Gravitational Lensing & Schwarzschild Radius',
        beginnerExplanation:
          'A black hole packs so much mass into a tiny space that even light cannot escape once it crosses the event horizon. Light passing nearby bends around it like a cosmic magnifying glass.',
        advancedEngineering:
          'The event horizon boundary occurs at the Schwarzschild radius, while orbital photon trajectories follow null geodesics in the Kerr/Schwarzschild metric producing a glowing Einstein ring.',
        equation: 'r_s = (2 * G * M) / c^2',
        equationMeaning: 'Schwarzschild radius (r_s) scales linearly with black hole mass (M).',
      },
      {
        title: 'Orbital Velocity & Station-Keeping',
        beginnerExplanation:
          'A space station stays in orbit by moving sideways so fast (~28,000 km/h) that as gravity pulls it down, Earth curves away beneath it.',
        advancedEngineering:
          'Circular orbital speed balances centripetal acceleration against Newton universal gravitation; reaction control thrusters execute delta-V debris avoidance burns.',
        equation: 'v = sqrt((G * M_earth) / r)',
        equationMeaning: 'Orbital speed depends only on gravitational constant, Earth mass, and orbital radius.',
      },
    ],
  },

  disaster_management: {
    exploreOverview:
      'Explore a coastal city with residential blocks, hospital, school, beach, river bridge, fire station, emergency shelter, rescue helicopters, and citizens. Trigger cyclones, earthquakes, or coastal tsunamis to watch city impact and rescue response.',
    components: [
      {
        id: 'eoc_tower',
        name: 'Emergency Operations Centre (EOC)',
        category: 'Command & Telemetry',
        purpose: 'Coordinates weather radar tracking, sirens, rescue helicopters, and evacuation routing.',
        material: 'Base-isolated reinforced concrete core with redundant solar/diesel microgrid & SatCom.',
        engineeringFunction: 'Maintains uninterrupted multi-agency dispatch even when main grid fails.',
      },
      {
        id: 'coastal_barrier',
        name: 'Deployable Coastal Flood Barrier',
        category: 'Coastal Defense',
        purpose: 'Blocks storm surge waves and tsunami run-up from flooding coastal roads and homes.',
        material: 'Marine-grade steel hydraulic floodgates anchored in deep sheet-pile concrete caissons.',
        engineeringFunction: 'Transfers hydrostatic surge load into bedrock foundations.',
      },
      {
        id: 'evac_shelter',
        name: 'Elevated Community Emergency Shelter',
        category: 'Civil Protection',
        purpose: 'Houses evacuated residents safely above flood zones with clean water and medical pods.',
        material: 'Cross-braced seismic steel frame on elevated reinforced concrete pilings.',
        engineeringFunction: 'Provides 72-hour off-grid life support, potable cisterns, and triage beds.',
      },
      {
        id: 'city_hospital',
        name: 'Coastal District General Hospital',
        category: 'Critical Healthcare',
        purpose: 'Delivers continuous trauma and emergency care during cyclones and earthquakes.',
        material: 'Seismic shear-wall concrete with automatic transfer switch (ATS) backup generators.',
        engineeringFunction: 'Maintains critical ICU/ER circuits within 8 seconds of utility grid blackout.',
      },
      {
        id: 'warning_sirens',
        name: 'Coastal Early Warning Siren & Evacuation Beacon',
        category: 'Alert Systems',
        purpose: 'Broadcasts directional acoustic alerts and illuminates green safe evacuation corridors.',
        material: 'Battery-backed omnidirectional horn arrays and solar LED smart-route gantries.',
        engineeringFunction: 'Guides citizens inland toward elevated ground before surge arrival.',
      },
    ],
    learnTopics: [
      {
        title: 'Base Isolation & Seismic Damping',
        beginnerExplanation:
          'During an earthquake, the ground shakes sideways. Flexible rubber-and-steel bearings under modern buildings absorb that shake so the building moves gently instead of cracking.',
        advancedEngineering:
          'Lead-rubber base isolators decouple the superstructure natural period from dominant seismic ground frequencies, reducing inter-story drift and peak floor acceleration by 60–80%.',
        equation: 'F_inertia = m * a_ground * (T_0 / T_isolated)^2',
        equationMeaning: 'Lengthening structural period (T_isolated) dramatically lowers lateral earthquake force.',
      },
      {
        title: 'Coastal Storm Surge & Flood Hydrostatics',
        beginnerExplanation:
          'Cyclone winds push ocean water onto shore like a giant wall. Flood barriers and elevated shelters keep people safe above rising water.',
        advancedEngineering:
          'Inverse barometer pressure drop (~1 cm rise per hPa drop) combines with wind shear stress proportional to U^2 over shallow bathymetry.',
        equation: 'P_hydrostatic = rho * g * h',
        equationMeaning: 'Hydrostatic pressure against seawalls increases linearly with flood depth (h).',
      },
    ],
  },

  infrastructure_bridge: {
    exploreOverview:
      'Inspect a grand cable-stayed suspension bridge spanning a mountain river valley with pine forests, hillside road tunnels, moving vehicles, streetlights, pedestrian walkways, and bridge engineers.',
    components: [
      {
        id: 'bridge_pylons',
        name: 'Main Reinforced Pylon Towers',
        category: 'Primary Compression',
        purpose: 'Carry the total vertical weight of cables, roadway deck, and live vehicle traffic down to bedrock.',
        material: 'High-strength post-tensioned marine concrete (M60) with internal structural steel cores.',
        engineeringFunction: 'Transfers suspended cable tension purely into vertical axial compression.',
      },
      {
        id: 'main_cables',
        name: 'Parabolic Main Suspension & Stay Cables',
        category: 'Primary Tension',
        purpose: 'Suspend the central roadway span safely across the deep river valley without mid-river pillars.',
        material: 'Galvanized ultra-high-tensile parallel steel wire strands (1,860 MPa) with HDPE sheathing.',
        engineeringFunction: 'Carries deck dead + live loads through pure tensile catenary force to anchorages.',
      },
      {
        id: 'bridge_deck',
        name: 'Aerodynamic Steel Box-Girder Deck',
        category: 'Trafficway & Wind Stability',
        purpose: 'Carries multi-lane vehicle traffic and pedestrian walkways while resisting crosswind uplift.',
        material: 'Orthotropic welded weathering steel box girder with epoxy-asphalt wearing surface.',
        engineeringFunction: 'Streamlined winged cross-section prevents von Kármán vortex flutter.',
      },
      {
        id: 'expansion_joints',
        name: 'Modular Steel Expansion Joints',
        category: 'Thermal Movement',
        purpose: 'Allow the bridge deck to expand in summer heat and contract in winter cold without buckling.',
        material: 'Interlocking forged stainless steel finger plates with elastomeric neoprene seals.',
        engineeringFunction: 'Accommodates +/- 450 mm axial thermal expansion and seismic displacement.',
      },
      {
        id: 'concrete_piers',
        name: 'River Foundation Piers & Caissons',
        category: 'Substructure',
        purpose: 'Anchor pylon towers into deep bedrock beneath the flowing mountain river.',
        material: 'Sulfate-resistant reinforced underwater tremie concrete with rip-rap scour aprons.',
        engineeringFunction: 'Resists river scour erosion, hydrostatic flow pressure, and seismic overturning.',
      },
      {
        id: 'tuned_dampers',
        name: 'Tuned Mass Dampers (TMD)',
        category: 'Vibration Control',
        purpose: 'Cancel wind-induced resonance and seismic sway inside towers and deck.',
        material: 'Suspended 40-ton steel pendulum blocks coupled to hydraulic viscous dampers.',
        engineeringFunction: 'Oscillates out of phase with deck vibration to dissipate kinetic energy as heat.',
      },
    ],
    learnTopics: [
      {
        title: 'Suspension Cable Tension & Equilibrium',
        beginnerExplanation:
          'Think of a bridge cable like a tightly stretched clothesline holding heavy coats. Tall towers push straight up so the cables hold the road safely in mid-air.',
        advancedEngineering:
          'Horizontal cable tension H equals (w * L^2) / (8 * sag), requiring deep gravity anchor blocks and low-friction pylon saddles.',
        equation: 'H = (w * L^2) / (8 * d)',
        equationMeaning: 'Horizontal tension (H) grows with span squared (L^2) and inversely with cable sag (d).',
      },
    ],
  },

  earth_climate: {
    exploreOverview:
      'Explore a rotating 3D Earth with continents, oceans, clouds, polar ice, and day-night illumination. Smoothly zoom into all 5 atmospheric shells, inspect the Antarctic Ozone Hole in the stratosphere, and test climate change scenarios.',
    components: [
      {
        id: 'troposphere_layer',
        name: 'Troposphere (0–12 km)',
        category: 'Atmospheric Shell 1',
        purpose: 'Contains ~80% of atmospheric mass, breathable oxygen, clouds, rain, and daily weather.',
        material: '78% N2, 21% O2, Argon, CO2, and variable water vapor.',
        engineeringFunction: 'Drives planetary convection, greenhouse infrared trapping, and hydrological cycle.',
      },
      {
        id: 'stratosphere_ozone',
        name: 'Stratosphere & Ozone Layer (12–50 km)',
        category: 'Atmospheric Shell 2',
        purpose: 'Absorbs 97–99% of harmful solar UV-B and UV-C radiation via O3 photochemical cycles.',
        material: 'Stratospheric O3 molecules (~300 Dobson Units global average).',
        engineeringFunction: 'Protects terrestrial DNA and marine phytoplankton; depleted by catalytic Cl radicals.',
      },
      {
        id: 'mesosphere_layer',
        name: 'Mesosphere (50–85 km)',
        category: 'Atmospheric Shell 3',
        purpose: 'Coldest atmospheric layer (-90°C) where incoming meteoroids burn up from friction.',
        material: 'Rarefied mesospheric gases and noctilucent ice crystals.',
        engineeringFunction: 'Acts as Earth natural kinetic shield against micrometeoroids.',
      },
      {
        id: 'thermosphere_layer',
        name: 'Thermosphere & Ionosphere (85–600 km)',
        category: 'Atmospheric Shell 4',
        purpose: 'Absorbs high-energy X-rays/EUV; hosts Aurora Borealis/Australis and Low Earth Orbit stations.',
        material: 'Ionized oxygen/nitrogen plasma driven by solar geomagnetic wind.',
        engineeringFunction: 'Reflects HF radio waves and creates orbital atmospheric drag.',
      },
      {
        id: 'exosphere_layer',
        name: 'Exosphere (600+ km)',
        category: 'Atmospheric Shell 5',
        purpose: 'Outermost transition shell merging Earth atmosphere into interplanetary vacuum.',
        material: 'Ballistic hydrogen and helium atoms.',
        engineeringFunction: 'Hosts navigation/weather satellites and marks atmospheric escape boundary.',
      },
    ],
    learnTopics: [
      {
        title: 'Ozone Depletion vs. Climate Change (Key Distinction!)',
        beginnerExplanation:
          'Ozone depletion lets harmful UV rays through a thinning shield high up in the stratosphere (fixed by banning CFCs). Climate change traps heat lower down using greenhouse gases like CO2.',
        advancedEngineering:
          'Stratospheric O3 absorbs 200–315 nm UV photons; halogen radicals (Cl• from CFCs on Polar Stratospheric Clouds) destroy O3 catalytically. Global warming involves long-wave IR radiative forcing (4–50 µm) by CO2/CH4 in the troposphere.',
        equation: 'Cl + O3 -> ClO + O2 ;  ClO + O -> Cl + O2',
        equationMeaning: 'One chlorine atom catalytically destroys tens of thousands of ozone molecules.',
      },
      {
        title: 'Planetary Radiative Energy Balance',
        beginnerExplanation:
          'Earth stays warm because sunlight enters and greenhouse gases hold some heat inside like a blanket. Adding too much CO2 thickens the blanket, warming oceans and melting glaciers.',
        advancedEngineering:
          'Equilibrium temperature depends on incoming solar irradiance (S0 = 1361 W/m²), planetary albedo (alpha ~ 0.30), and effective emissivity.',
        equation: 'F_net = (S0 * (1 - alpha)) / 4 - sigma * epsilon * T^4',
        equationMeaning: 'Positive radiative forcing shifts Earth toward higher mean equilibrium temperature and sea level rise.',
      },
    ],
  },

  water_management: {
    exploreOverview:
      'Explore an integrated water universe: a concrete hydroelectric Dam & Reservoir, a complete 9-stage visible-flow Water Treatment Plant, and a residential Rainwater Harvesting House with rooftop gutters, filtration, and groundwater recharge.',
    components: [
      {
        id: 'hydro_dam',
        name: 'Concrete Hydroelectric Dam & Spillways',
        category: 'Impoundment & Energy',
        purpose: 'Stores seasonal river water, regulates downstream flood crests, and drives Francis turbines.',
        material: 'Mass structural roller-compacted concrete with radial steel spillway tainter gates.',
        engineeringFunction: 'Converts hydraulic head potential energy (rho * g * H) into clean electricity.',
      },
      {
        id: 'water_treatment_9stage',
        name: '9-Stage Water Treatment Train',
        category: 'Purification Process',
        purpose: 'Transforms raw turbid river water into safe drinking water across 9 visible stages.',
        material: 'Bar screens, flash-mix alum dosing, paddle flocculators, clarifiers, sand/GAC filters, UV/chlorine.',
        engineeringFunction: 'Sequentially executes Intake -> Screening -> Coagulation -> Flocculation -> Sedimentation -> Filtration -> Disinfection -> Storage -> Distribution.',
      },
      {
        id: 'rainwater_house',
        name: 'Rooftop Rainwater Harvesting System',
        category: 'Decentralized Conservation',
        purpose: 'Captures roof rain via gutters and downpipes into a filter, storage tank, and groundwater recharge pit.',
        material: 'Pitched roof, PVC/aluminum gutters, vortex first-flush sand/gravel filter, cistern, recharge well.',
        engineeringFunction: 'Reduces urban storm runoff while replenishing local depleted aquifers.',
      },
      {
        id: 'booster_pumps',
        name: 'Variable-Speed Booster Pump & Overhead Tank',
        category: 'Distribution Hydraulics',
        purpose: 'Maintains stable municipal water network pressure (55–65 PSI) across neighborhoods.',
        material: 'Duplex centrifugal stainless steel impellers with VFD pressure transducers.',
        engineeringFunction: 'Modulates pump RPM automatically to compensate for peak demand or leaks.',
      },
      {
        id: 'sewage_plant',
        name: 'Biological Sewage & Wastewater Treatment Basin',
        category: 'Sanitation & Reuse',
        purpose: 'Treats municipal wastewater cleanly before safe environmental river discharge or industrial reuse.',
        material: 'Aeration diffused-air activated sludge basins and secondary clarifiers.',
        engineeringFunction: 'Reduces Biochemical Oxygen Demand (BOD) by >95% using aerobic microbes.',
      },
    ],
    learnTopics: [
      {
        title: '9 Stages of Drinking Water Purification',
        beginnerExplanation:
          'Dirty river water passes through screens for leaves, sticky alum clumps dirt so it sinks in calm basins, sand filters trap tiny grains, and safe disinfection removes germs before reaching taps.',
        advancedEngineering:
          'Coagulation neutralizes colloidal zeta potential (Al2(SO4)3); Stokes Law governs sedimentation velocity; rapid sand filtration + Ct chlorine/UV achieves >4-log pathogen inactivation.',
        equation: 'P_hydro = rho * g * H * Q * eta',
        equationMeaning: 'Hydroelectric dam power scales with head height (H) and volumetric discharge (Q).',
      },
    ],
  },

  smart_agriculture: {
    exploreOverview:
      'Step into a peaceful Indian village smart farm featuring green crop fields, a traditional farmer house with courtyard & charpai (खाट), neem trees, village pond, smart tractor, solar irrigation, hovering agri-drone, and live IoT field sensors.',
    components: [
      {
        id: 'soil_sensors',
        name: 'IoT Soil Moisture, Temperature & pH Probes',
        category: 'Precision Sensing',
        purpose: 'Measure root-zone volumetric water content, soil temperature, and nutrient pH in real time.',
        material: 'Corrosion-proof stainless steel capacitance prongs with solar LoRaWAN telemetry.',
        engineeringFunction: 'Triggers automated irrigation only when moisture falls below crop threshold.',
      },
      {
        id: 'drip_irrigation',
        name: 'Solar-Powered Drip & Sprinkler Network',
        category: 'Precision Irrigation',
        purpose: 'Delivers exact drops directly to plant roots, cutting water evaporation waste by ~45%.',
        material: 'UV-stabilized HDPE manifolds, pressure-compensating emitters, solar DC submersible pump.',
        engineeringFunction: 'Maintains optimal root hydration without flooding or leaching soil nutrients.',
      },
      {
        id: 'agri_drone',
        name: 'Multispectral Crop Monitoring Drone',
        category: 'Aerial Scouting',
        purpose: 'Scans crop leaves using NDVI infrared imaging to spot pest attacks and nutrient stress early.',
        material: 'Lightweight carbon-fiber hexacopter with multispectral camera & targeted micro-sprayer.',
        engineeringFunction: 'Maps field stress zones so farmers apply organic fertilizer or treatment only where needed.',
      },
      {
        id: 'weather_station',
        name: 'Village Micro-Weather Station',
        category: 'Climate Telemetry',
        purpose: 'Tracks air humidity, wind speed, rainfall, and solar radiation to predict evapotranspiration.',
        material: 'Ultrasonic anemometer, tipping-bucket rain gauge, Stevenson temperature/humidity shield.',
        engineeringFunction: 'Schedules irrigation ahead of heatwaves and alerts farmers before heavy rain.',
      },
      {
        id: 'village_home_charpai',
        name: 'Farmer Homestead, Courtyard & Village Pond',
        category: 'Rural Ecosystem',
        purpose: 'Demonstrates sustainable village living integrating rooftop water catchment, grain storage, livestock, and pond recharge.',
        material: 'Brick & terracotta roof homestead, traditional woven charpai (खाट), earthen recharge pond.',
        engineeringFunction: 'Village pond harvests monsoon overflow to sustain groundwater during dry summer months.',
      },
    ],
    learnTopics: [
      {
        title: 'Evapotranspiration & Precision Drip Efficiency',
        beginnerExplanation:
          'Flooding an entire field wastes water to sunlight evaporation. Drip pipes place water right next to plant roots while moisture sensors turn pumps off automatically when soil is happy.',
        advancedEngineering:
          'Penman-Monteith evapotranspiration models combine net irradiance, vapor pressure deficit, and wind speed to dose exact root-zone replenishment.',
        equation: 'Efficiency = (Water Transpired by Crops / Total Water Applied) * 100%',
        equationMeaning: 'Subsurface drip boosts irrigation efficiency from ~45% (flood) to >90%.',
      },
    ],
  },

  ocean_port: {
    exploreOverview:
      'Explore a deepwater international seaport beside moving ocean waves featuring container cargo ships, ship-to-shore gantry cranes, container yards, trucks, harbour control tower, lighthouse, customs gate, and floating buoys.',
    components: [
      {
        id: 'container_ship',
        name: 'Deepwater Container Vessel (Bridge, Holds, Radar, Propellers)',
        category: 'Maritime Vessel',
        purpose: 'Transports thousands of intermodal TEU containers safely across oceans.',
        material: 'High-tensile marine hull steel, navigation bridge, stern bronze propeller, bow anchor.',
        engineeringFunction: 'Ballast tanks and stability trim keep cargo stacks balanced in heavy ocean swells.',
      },
      {
        id: 'gantry_cranes',
        name: 'Ship-to-Shore (STS) Gantry Cranes',
        category: 'Cargo Handling',
        purpose: 'Lift 40-ton steel shipping containers smoothly between vessel holds and dockside trucks.',
        material: 'Box-girder structural steel boom with regenerative hoist drives and anti-sway spreaders.',
        engineeringFunction: 'Achieves 30–40 container moves/hour with automated laser alignment.',
      },
      {
        id: 'harbour_lighthouse',
        name: 'Harbour Control Tower & Coastal Lighthouse',
        category: 'Navigation & Safety',
        purpose: 'Guides vessels cleanly through harbour channels using marine radar, VHF, and rotating light beams.',
        material: 'Reinforced concrete tower with Fresnel beacon and X-band vessel traffic radar.',
        engineeringFunction: 'Coordinates berth schedules, pilot tugs, and rough-sea channel closures.',
      },
      {
        id: 'customs_warehouse',
        name: 'Customs Inspection, Container Yard & Seawall',
        category: 'Port Logistics',
        purpose: 'Inspects cargo manifests, stores refrigerated containers, and shields docks from storm surges.',
        material: 'Reinforced concrete quay apron, X-ray portal scanners, deployable floodwall.',
        engineeringFunction: 'Prevents port bottlenecks while protecting yard electrical substations from flooding.',
      },
    ],
    learnTopics: [
      {
        title: 'Ship Buoyancy & Metacentric Stability',
        beginnerExplanation:
          'A giant steel ship floats because its hollow hull pushes aside a weight of water equal to the whole ship + cargo. Keeping heavy containers low keeps the ship from tipping.',
        advancedEngineering:
          'Archimedes buoyancy balances displacement weight; positive metacentric height (GM > 0) creates a restoring righting moment against ocean wave roll.',
        equation: 'F_buoyancy = rho_seawater * V_submerged * g',
        equationMeaning: 'Displaced seawater weight must equal total vessel + container mass.',
      },
    ],
  },

  railway_network: {
    exploreOverview:
      'Explore a bustling multi-platform railway station with moving multi-coach electric trains, overhead catenary wires, LED signals, track switches, foot overbridge, ticket hall, working simulated timetable display board, passengers, and staff.',
    components: [
      {
        id: 'electric_locomotive',
        name: 'Electric Locomotive, Pantograph, Bogies & Couplings',
        category: 'Rolling Stock',
        purpose: 'Draws 25 kV AC power from overhead wires to haul passenger coaches smoothly and cleanly.',
        material: 'Steel monocoque body, spring-loaded carbon pantograph, forged steel wheels & bogies.',
        engineeringFunction: 'AC traction inverters convert catenary power into high-torque regenerative wheel drive.',
      },
      {
        id: 'rail_signals',
        name: 'Automated Block Signals & Track Switches',
        category: 'Railway Safety',
        purpose: 'Ensure two trains never occupy the same track block and safely route trains across platforms.',
        material: 'Fail-safe electro-mechanical point motors, axle counters, and high-visibility LED masts.',
        engineeringFunction: 'Interlocking logic automatically drops signals to RED if a track obstruction or fault occurs.',
      },
      {
        id: 'station_board',
        name: 'Simulated Station Timetable & Platform Info Board',
        category: 'Passenger Information',
        purpose: 'Displays simulated train number, name, platform, arrival/departure, delay, and coach position.',
        material: 'Weatherproof outdoor LED concourse matrix (explicitly labeled Simulated Data).',
        engineeringFunction: 'Updates passenger guidance immediately during delays, signal faults, or platform changes.',
      },
      {
        id: 'foot_overbridge',
        name: 'Station Concourse, Foot Overbridge & Platforms',
        category: 'Station Architecture',
        purpose: 'Moves passengers safely between platforms above live 25 kV electrified tracks.',
        material: 'Covered structural steel truss bridge, anti-slip platform paving, yellow tactile safety strips.',
        engineeringFunction: 'Separates pedestrian foot traffic cleanly from high-speed rail corridors.',
      },
    ],
    learnTopics: [
      {
        title: 'Fail-Safe Block Signaling & Braking Distance',
        beginnerExplanation:
          'Heavy trains need over a kilometer to stop! Colored track signals divide tracks into safe zones so a train never enters a block that already has another train or blockage.',
        advancedEngineering:
          'Track circuits detect wheel axle shunting; any wire break or obstruction defaults relays by gravity to RED (fail-safe principle). Braking distance scales with velocity squared.',
        equation: 'd_stop = v^2 / (2 * a_brake)',
        equationMeaning: 'Doubling train speed quadruples required emergency stopping distance.',
      },
    ],
  },

  airport_hub: {
    exploreOverview:
      'Inspect a complete international airport featuring a long runway, taxiways, parked & moving commercial jets, modern terminal with check-in & baggage carousels, tall Air Traffic Control tower with radar, and airport vehicles.',
    components: [
      {
        id: 'commercial_aircraft',
        name: 'Commercial Jet (Cockpit, Wings, Turbofans, Landing Gear)',
        category: 'Aircraft Systems',
        purpose: 'Carries passengers and cargo efficiently using aerodynamic lift and high-bypass turbofan thrust.',
        material: 'Carbon-fiber composite fuselage & swept wings, titanium fan blades, oleo-pneumatic gear.',
        engineeringFunction: 'Flaps and slats increase wing camber for safe low-speed takeoffs and landings.',
      },
      {
        id: 'atc_tower',
        name: 'Air Traffic Control (ATC) Tower & Surface Radar',
        category: 'Airspace & Ground Control',
        purpose: 'Coordinates runway clearances, takeoff intervals, taxiway routing, and low-visibility fog landings.',
        material: 'Cantilevered acoustic glass cab, rotating primary/secondary radar dome, backup UPS.',
        engineeringFunction: 'Maintains safe separation distances even in heavy rain or dense fog via ILS beacons.',
      },
      {
        id: 'terminal_baggage',
        name: 'Terminal Concourse, Check-In & Baggage Handling Belts',
        category: 'Passenger & Cargo Flow',
        purpose: 'Processes passengers through security and automatically sorts luggage onto aircraft.',
        material: 'Long-span glazed steel spaceframe terminal and RFID-guided high-speed conveyor trays.',
        engineeringFunction: 'Tracks every bag barcode from check-in desk to cargo bay loader.',
      },
      {
        id: 'main_runway',
        name: 'Grooved Asphalt Runway & Approach Lighting',
        category: 'Airfield Pavement',
        purpose: 'Provides high-friction braking surface and bright visual alignment in rain or night.',
        material: 'Transversely grooved polymer-modified asphalt with inset LED centerline & touchdown lights.',
        engineeringFunction: 'Runway grooves channel rainwater rapidly away from tyres to prevent hydroplaning.',
      },
    ],
    learnTopics: [
      {
        title: 'Runway Aquaplaning & Grooved Drainage',
        beginnerExplanation:
          'In heavy rain, fast airplane tyres can ski on top of water puddles instead of gripping the runway. Tiny grooves cut across the runway drain water immediately so tyres grip safely.',
        advancedEngineering:
          'Dynamic hydroplaning speed (knots) approximates 9 * sqrt(tyre_PSI); transverse pavement grooving maintains macrotexture water escape paths.',
        equation: 'V_hydroplane (knots) ~ 9 * sqrt(P_tyre_PSI)',
        equationMeaning: 'Higher tyre pressure and grooved drainage raise the threshold speed against water skimming.',
      },
    ],
  },

  automotive_ev: {
    exploreOverview:
      'Enter an Electric Vehicle Engineering Laboratory! Inspect the sleek electric car exterior and toggle EXPLODED VIEW to separate body, interior, 800V battery pack, BMS, inverter, electric motor, cooling loop, and DC fast charger.',
    components: [
      {
        id: 'ev_battery_pack',
        name: 'Underfloor Lithium-Ion Battery Pack & BMS',
        category: 'Energy Storage',
        purpose: 'Stores electrical energy safely and balances voltage/temperature across hundreds of cells.',
        material: 'Lithium Nickel Manganese Cobalt / LFP prismatic modules in armored aluminum crash frame.',
        engineeringFunction: 'Battery Management System (BMS) prevents over-charge, deep discharge, and thermal runaway.',
      },
      {
        id: 'ev_inverter_motor',
        name: 'Silicon-Carbide Inverter & Permanent Magnet Motor',
        category: 'Electric Drivetrain',
        purpose: 'Converts DC battery electricity into variable-frequency 3-phase AC to spin the wheels.',
        material: 'SiC MOSFET power electronics, copper hairpin stator windings, neodymium rotor.',
        engineeringFunction: 'Operates in reverse during braking (Regenerative Braking) to recharge the battery.',
      },
      {
        id: 'ev_cooling_loop',
        name: 'Liquid Thermal Cooling Loop & Radiator',
        category: 'Thermal Management',
        purpose: 'Keeps battery cells and motor inverter within their ideal 25–40°C efficiency window.',
        material: 'Glycol-water cold plates, electric coolant pump, chiller heat exchanger.',
        engineeringFunction: 'Dissipates rapid I^2*R heat during 350 kW DC fast charging and hill climbs.',
      },
      {
        id: 'ev_fast_charger',
        name: 'DC Fast Charger Station & Charging Port',
        category: 'Charging Infrastructure',
        purpose: 'Delivers high-voltage DC power directly to the battery bypassing slower onboard AC conversion.',
        material: 'Liquid-cooled CCS2 high-current cable, isolated power conversion cabinet.',
        engineeringFunction: 'Communicates continuously with the vehicle BMS to taper current safely as charge nears 100%.',
      },
      {
        id: 'ev_cabin_body',
        name: 'Aerodynamic Body, Cabin, Dashboard & Steering',
        category: 'Chassis & UX',
        purpose: 'Minimizes air drag to extend driving range while displaying live SoC and regen telemetry.',
        material: 'Stamped lightweight aluminum/steel unibody with panoramic acoustic glass.',
        engineeringFunction: 'Low 0.21 drag coefficient reduces highway aerodynamic power demand dramatically.',
      },
    ],
    learnTopics: [
      {
        title: 'Regenerative Braking & Energy Recovery',
        beginnerExplanation:
          'When you lift off the accelerator or brake an EV, the electric motor acts backward like a generator—slowing the car down smoothly while putting electricity back into the battery!',
        advancedEngineering:
          'Bidirectional SiC inverter switches phase angle so back-EMF generates negative motor torque, feeding kinetic energy (0.5 * m * v^2) back through the DC bus at ~75–85% round-trip efficiency.',
        equation: 'E_kinetic = 0.5 * m * v^2',
        equationMeaning: 'Up to ~70% of urban braking kinetic energy can be recaptured into the battery pack.',
      },
    ],
  },

  data_center: {
    exploreOverview:
      'Step inside a hyperscale Data Centre featuring 42U server racks, routers, glowing fibre-optic cables, Hot/Cold Aisle containment, raised floors, CRAC cooling chillers, UPS, backup generators, security gates, and animated Data Flow!',
    components: [
      {
        id: 'server_racks',
        name: '42U Compute Server Racks & Storage Arrays',
        category: 'Compute & Storage',
        purpose: 'Host thousands of CPU/GPU blades processing cloud requests, AI models, and databases.',
        material: 'Perforated steel enclosures with hot-swappable dual-PSU server blades & NVMe SAN arrays.',
        engineeringFunction: 'Convert electrical power into computation and heat, requiring continuous cooling.',
      },
      {
        id: 'network_fibre',
        name: 'Core Routers, Switches & Fibre-Optic Patch Trays',
        category: 'Networking',
        purpose: 'Route User Requests -> Server -> Database -> Response at multi-terabit speeds.',
        material: 'Single-mode yellow/cyan optical glass fibres and non-blocking leaf-spine switches.',
        engineeringFunction: 'Redundant dual-homed rings maintain <1 ms switching failover if any fibre link breaks.',
      },
      {
        id: 'crac_cooling',
        name: 'CRAC Units, Raised Floor & Cold/Hot Aisles',
        category: 'Precision Cooling',
        purpose: 'Deliver chilled air beneath the raised floor up into server fronts while isolating hot exhaust.',
        material: 'Chilled-water heat-exchanger coils, EC variable fans, cold-aisle containment doors.',
        engineeringFunction: 'Prevents hot exhaust air from recirculating into server intakes (optimizing PUE ~ 1.2).',
      },
      {
        id: 'ups_generators',
        name: 'Battery UPS, PDUs & Backup Diesel Generators',
        category: 'Power Redundancy',
        purpose: 'Guarantee zero-millisecond power continuity even during utility grid blackouts.',
        material: 'Online double-conversion lithium UPS banks, automatic transfer switches (ATS), diesel gensets.',
        engineeringFunction: 'UPS carries full IT load instantaneously until backup generators reach sync speed.',
      },
      {
        id: 'dc_security_control',
        name: 'Biometric Mantrap, VESDA Fire & NOC Control Room',
        category: 'Security & Monitoring',
        purpose: 'Protects physical server halls from unauthorized access, smoke, or thermal anomalies.',
        material: 'Biometric scanners, CCTV dome array, aspirating laser smoke detectors.',
        engineeringFunction: 'Detects microscopic combustion particles minutes before visible smoke or flame.',
      },
    ],
    learnTopics: [
      {
        title: 'Power Usage Effectiveness (PUE) & Hot/Cold Aisles',
        beginnerExplanation:
          'Servers get very hot like laptops working hard. Cold Aisle containment blows cool air straight onto server fronts and traps hot air behind them so cooling fans do not waste electricity.',
        advancedEngineering:
          'PUE = Total Facility Power / IT Equipment Power. Lowering recirculation via raised-floor static pressure plenum and containment brings PUE from ~2.0 down toward ~1.18.',
        equation: 'PUE = P_total_facility / P_IT_equipment',
        equationMeaning: 'Ideal PUE approaches 1.0 when cooling and electrical conversion overhead are minimized.',
      },
    ],
  },

  smart_factory: {
    exploreOverview:
      'Observe a modern automated Smart Factory production line! Watch products travel through Raw Material -> CNC Processing -> Robotic Assembly & Welding -> Optical Quality Inspection -> Packaging -> Finished Product.',
    components: [
      {
        id: 'conveyor_line',
        name: 'Automated Multi-Stage Conveyor Belt Line',
        category: 'Material Transport',
        purpose: 'Moves workpieces precisely across CNC machining, robotic assembly, quality gate, and packaging.',
        material: 'Modular low-friction acetal belt links driven by brushless VFD servo motors.',
        engineeringFunction: 'Optical encoder feedback synchronizes belt indexing to millimeter accuracy.',
      },
      {
        id: 'robotic_arms',
        name: '6-Axis Articulating Assembly & Welding Robots',
        category: 'Industrial Robotics',
        purpose: 'Perform repeatable high-speed spot welding, precision pick-and-place, and assembly tasks.',
        material: 'Cast aluminum hollow-wrist arms with harmonic-drive servos and safety light curtains.',
        engineeringFunction: 'Inverse kinematics controllers coordinate 6 degrees of freedom along weld paths.',
      },
      {
        id: 'cnc_hydraulic',
        name: 'CNC Machining Center & Hydraulic Press',
        category: 'Precision Forming',
        purpose: 'Shapes raw metal billets into precision housings using computer-controlled cutting tools.',
        material: 'Damped cast-iron machine bed, high-RPM liquid-cooled spindle, hydraulic ram.',
        engineeringFunction: 'Closed-loop thermal and vibration sensors protect micron tolerances.',
      },
      {
        id: 'quality_packaging',
        name: 'Optical Quality Inspection Gate & Packaging Robot',
        category: 'QA & Dispatch',
        purpose: 'Scans every finished product for dimensional defects before sealing and palletizing.',
        material: 'Laser line profilometers, high-speed vision cameras, automated carton sealer.',
        engineeringFunction: 'Diverts non-conforming parts automatically so defective products never ship.',
      },
    ],
    learnTopics: [
      {
        title: 'Closed-Loop Industrial Automation & OEE',
        beginnerExplanation:
          'Sensors along the conveyor belt tell robots and CNC machines exactly when a part arrives. If a machine gets too hot or spots a faulty part, the control panel alerts technicians immediately.',
        advancedEngineering:
          'Overall Equipment Effectiveness (OEE = Availability * Performance * Quality) measures line productivity. Predictive thermal/vibration monitoring prevents unplanned conveyor downtime.',
        equation: 'OEE = Availability * Performance * Quality',
        equationMeaning: 'World-class automated manufacturing lines target >= 85% OEE.',
      },
    ],
  },

  smart_city: {
    exploreOverview:
      'Explore an integrated Smart City digital twin connecting solar & wind microgrids, metro transit hubs, cable-stayed bridges, municipal schools, underground potable water trunks, smart parking, and environmental monitoring sensors.',
    components: [
      {
        id: 'grid_substation',
        name: '400kV District Substation & Microgrid BESS',
        category: 'Power & Energy',
        purpose: 'Steps down high-voltage transmission power and coordinates rooftop solar, wind, and battery energy storage.',
        material: 'Gas-insulated switchgear, mineral-oil step-down transformers, and LiFePO4 BESS racks.',
        engineeringFunction: 'Maintains feeder voltage stability and shaves heatwave HVAC peak load.',
      },
      {
        id: 'metro_transit_hub',
        name: 'Automated Metro Station & Electric Bus Hub',
        category: 'Urban Mobility',
        purpose: 'Moves thousands of commuters reliably via electrified rail and adaptive traffic corridors.',
        material: 'Precast concourse deck, 750V DC third-rail traction feeder, V2G EV bus bays.',
        engineeringFunction: 'Reduces private-vehicle congestion index and urban PM2.5 emissions.',
      },
      {
        id: 'water_tower',
        name: 'Municipal Reservoir, Drainage & Water Mains',
        category: 'Hydrology & Utilities',
        purpose: 'Supplies pressurized potable water while draining intense cloudburst stormwater runoff.',
        material: '400mm ductile-iron buried trunk mains, permeable bioswales, and automated SCADA gate valves.',
        engineeringFunction: 'Balances potable supply pressure (PSI) and floodwater conveyance (Q = C × I × A).',
      },
      {
        id: 'env_monitor_station',
        name: 'IoT Air Quality & Weather Telemetry Network',
        category: 'Sensing & Governance',
        purpose: 'Continuously logs PM2.5 particulate AQI, ambient temperature, rainfall intensity, and wind speed.',
        material: 'Laser nephelometer sensors, ultrasonic anemometers, solar LoRaWAN telemetry nodes.',
        engineeringFunction: 'Triggers early urban heat, flood, and pollution alerts across schools and transit networks.',
      },
    ],
    learnTopics: [
      {
        title: 'Rational Urban Storm Runoff & Microgrid Resilience',
        beginnerExplanation:
          'Smart cities pair permeable roads and drainage channels with battery energy storage so heavy rain does not flood underpasses and summer AC demand does not black out transformers.',
        advancedEngineering:
          'Peak stormwater flow obeys Q = 0.00278 * C * I * A. Lowering runoff coefficient C via permeable pavements cuts peak discharge downstream while microgrid BESS lowers substation I²R copper heating.',
        equation: 'Q = 0.00278 * C * I * A',
        equationMeaning: 'Peak storm runoff Q (m³/s) drops proportionally with permeable surface runoff coefficient C.',
      },
    ],
  },

  hospital_facility: {
    exploreOverview:
      'Inspect a multi-floor 3D Hospital & ICU Digital Twin with life-safety circuit separation, double-conversion UPS banks, N+1 backup generators, cryogenic O2 manifold, HVAC chillers, MRI/CT imaging suites, and emergency intake.',
    components: [
      {
        id: 'hosp_icu_bed',
        name: 'ICU Ventilators, ECG Monitors & Critical Branch Circuits',
        category: 'Life-Safety Clinical',
        purpose: 'Sustains continuous patient ventilation and real-time cardiac telemetry without interruption.',
        material: 'Isolated hospital-grade branch panels, online double-conversion UPS, medical gas outlets.',
        engineeringFunction: 'Zero-millisecond transfer prevents bedside life-support drop during utility outage.',
      },
      {
        id: 'hosp_o2_plant',
        name: 'Cryogenic Liquid Oxygen Storage & Dual Manifold',
        category: 'Medical Gas Infrastructure',
        purpose: 'Delivers continuous high-purity medical oxygen at regulated 55 PSI to ICU and OR walls.',
        material: 'Vacuum-jacketed LOX pressure vessel, finned ambient vaporizers, brass changeover manifold.',
        engineeringFunction: 'Automatic secondary high-pressure cylinder switchover protects patient oxygenation.',
      },
      {
        id: 'hosp_imaging_pharmacy_wing',
        name: 'Radiology Suite (MRI/CT/X-Ray/Ultrasound) & Blood Bank',
        category: 'Diagnostics & Cold Chain',
        purpose: 'Supports high-power diagnostic imaging alongside temperature-critical blood products and pharmacy.',
        material: 'RF-shielded copper MRI enclosure, harmonic-filtered 480V isolation feeder, 4°C monitored fridges.',
        engineeringFunction: 'Prevents voltage transients from interrupting acute trauma imaging or spoiling blood stock.',
      },
      {
        id: 'hosp_backup_power',
        name: 'Automatic Transfer Switch (ATS) & N+1 Diesel Generators',
        category: 'Critical Backup Power',
        purpose: 'Automatically detects utility blackout and restores full critical & semi-critical load in under 10 seconds.',
        material: 'Dual turbocharged diesel gensets, paralleling switchgear, 72-hour sub-base fuel tank.',
        engineeringFunction: 'Prioritizes ICU, Operating Rooms, and Emergency Bay ahead of non-essential corridor loads.',
      },
    ],
    learnTopics: [
      {
        title: 'Essential vs. Non-Essential Healthcare Microgrid Architecture',
        beginnerExplanation:
          'A hospital splits electricity into critical circuits (ICU, ventilators, surgery lights) and general circuits. Batteries cover the first seconds of a blackout until backup generators spin up.',
        advancedEngineering:
          'NFPA 99 Type 1 Essential Electrical Systems segregate Life Safety, Critical, and Equipment branches behind dedicated ATS panels so generator overload never trips ICU life support.',
        equation: 't_UPS = (E_kWh * eta_inv * SoH) / P_critical_kW',
        equationMeaning: 'Battery autonomy scales with UPS usable capacity, inverter efficiency, and state-of-health (SoH).',
      },
    ],
  },
};
