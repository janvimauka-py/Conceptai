import { TwinEnvironmentId } from '../../types/digitalTwin';
import { EXTENDED_TWELVE_PROBLEMS } from './extendedProblemsRegistry';

export interface AffectedCharacterProfile {
  name: string;
  role: string;
  roleType: 'doctor' | 'nurse' | 'patient' | 'engineer' | 'technician' | 'student' | 'teacher' | 'astronaut' | 'worker' | 'passenger' | 'driver' | 'resident' | 'operator' | 'visitor';
  impactDescription: string;
  staffResponse: string;
}

export interface RealWorldProblemSpec {
  id: string;
  envId: TwinEnvironmentId;
  icon: string;
  title: string;
  category: string;
  eventId: string;
  solutionId: string;
  affectedComponentId?: string;
  whatIsTheProblem: string;
  whyDoesItHappen: string;
  whatHappensInRealLife: string;
  whoIsAffected: AffectedCharacterProfile[];
  howCanWeSolveIt: string;
  stepByStep?: string[];
  realLifeExample?: string;
  prevention: string;
  simulationAction: string;
  beforeVsAfter: {
    before: string;
    after: string;
  };
  // Detailed 6-part solution specifications:
  recommendedSolution?: string;
  whyItWorks?: string;
  equipmentNeeded?: string;
  expectedImprovement?: string;
  limitationsAndRisks?: string;
}

export interface FullSixPartSolution {
  recommendedSolution: string;
  whyItWorks: string;
  equipmentNeeded: string;
  expectedImprovement: string;
  limitationsAndRisks: string;
  prevention: string;
}

export function getSixPartSolution(problem: RealWorldProblemSpec): FullSixPartSolution {
  const causeSummary = problem.whyDoesItHappen.split('.')[0] || 'physical imbalance';
  return {
    recommendedSolution: problem.recommendedSolution || problem.howCanWeSolveIt,
    whyItWorks:
      problem.whyItWorks ||
      `Directly neutralizes the root cause (${causeSummary}). Automated closed-loop control dynamically modulates subsystem inputs, damping oscillations and restoring thermodynamic/structural equilibrium.`,
    equipmentNeeded:
      problem.equipmentNeeded ||
      `Industrial telemetry sensors, high-throughput PID actuators, automatic transfer switches (ATS), supervisory SCADA PLC controllers, and high-capacity auxiliary bypass lines.`,
    expectedImprovement:
      problem.expectedImprovement ||
      `Telemetry stabilizes to nominal operating envelope within 90–180 seconds. ${problem.beforeVsAfter.after}`,
    limitationsAndRisks:
      problem.limitationsAndRisks ||
      `Requires dependable auxiliary power, scheduled preventive recalibration of pressure/thermal transducers, and failsafe mechanical bypass logic during peak over-capacity events.`,
    prevention: problem.prevention,
  };
}

export const UNIVERSAL_PROBLEMS_REGISTRY: Record<TwinEnvironmentId, RealWorldProblemSpec[]> = {
  // =========================================================================
  // A. SMART CITY TWIN
  // =========================================================================
  smart_city: [
    {
      id: 'city_heavy_rainfall',
      envId: 'smart_city',
      icon: '🌧️',
      title: 'Heavy Rainfall & Waterlogging',
      category: 'Urban Hydrology',
      eventId: 'heavy_rainfall',
      solutionId: 'permeable_drainage',
      whatIsTheProblem:
        'Excessive storm precipitation floods roads and underpasses because impervious asphalt and concrete prevent water from soaking into the ground.',
      whyDoesItHappen:
        'Rainfall rate (e.g. 65 mm/hr) overwhelms gravity drainage pipes designed for normal storms. Dense urban paving creates a high runoff coefficient (C ≈ 0.90).',
      whatHappensInRealLife:
        'Vehicles become stranded in underpasses, electrical feeder pillars submerge, basements flood, and emergency responders are delayed by blocked routes.',
      whoIsAffected: [
        {
          name: 'Urban Commuters & Drivers',
          role: 'Road Travelers',
          roleType: 'driver',
          impactDescription: 'Gridlock and vehicle stalling in flooded underpasses.',
          staffResponse: 'Traffic control reroutes vehicles to elevated flyovers.',
        },
        {
          name: 'Municipal Drainage Crew',
          role: 'Emergency Response Staff',
          roleType: 'worker',
          impactDescription: 'Deploying trash-rack clearing and mobile storm pumps.',
          staffResponse: 'Clearing storm culverts and activating detention pond pumps.',
        },
        {
          name: 'Downtown Residents',
          role: 'Ground Floor Occupants',
          roleType: 'resident',
          impactDescription: 'Basement ingress and localized electrical hazard.',
          staffResponse: 'Placing sandbags and moving essential equipment to higher levels.',
        },
      ],
      howCanWeSolveIt:
        'Activate subterranean stormwater retention reservoirs, deploy high-capacity lift pumps, and install permeable asphalt drainage bioswales.',
      prevention:
        'Adopt Sponge City urban design principles: porous pavements, green rooftops, retention park wetlands, and separated storm/sanitary sewers.',
      simulationAction:
        'Stormwater pumps activate, retention basin drains excess road runoff, water levels recede below curb level, and traffic resumes normal flow.',
      beforeVsAfter: {
        before: 'Water depth 0.62m, traffic speed 4 km/h, road culverts surcharged 145%.',
        after: 'Water depth 0.04m, traffic speed 42 km/h, retention tanks absorbing 850 m³/h.',
      },
    },
    {
      id: 'city_traffic_congestion',
      envId: 'smart_city',
      icon: '🚗',
      title: 'Traffic Gridlock & Congestion',
      category: 'Intelligent Transit',
      eventId: 'traffic_gridlock',
      solutionId: 'adaptive_signals',
      whatIsTheProblem:
        'Key intersections become completely blocked as traffic demand exceeds road junction capacity, causing cascading citywide delays.',
      whyDoesItHappen:
        'Fixed-timer traffic lights fail to adapt to sudden demand surges, peak-hour bottlenecks, or localized lane closures.',
      whatHappensInRealLife:
        'Travel times triple, fuel consumption and vehicle tailpipe emissions spike, and ambulances struggle to navigate through stalled lanes.',
      whoIsAffected: [
        {
          name: 'Ambulance & Paramedic Crew',
          role: 'Emergency Medical Transit',
          roleType: 'driver',
          impactDescription: 'Emergency vehicle delayed by blocked intersections.',
          staffResponse: 'Requesting emergency green light corridor preemption.',
        },
        {
          name: 'City Bus Passengers',
          role: 'Transit Riders',
          roleType: 'passenger',
          impactDescription: 'Severe transit delays and missed connections.',
          staffResponse: 'Monitoring live bus arrival updates on smart stop screens.',
        },
      ],
      howCanWeSolveIt:
        'Deploy dynamic AI adaptive traffic signal timing, synchronized green wave corridors, and automated variable message speed guidance.',
      prevention:
        'Implement integrated multi-modal transit networks, dedicated bus rapid transit (BRT) lanes, congestion pricing, and active cycling infrastructure.',
      simulationAction:
        'Traffic lights synchronize into green corridors, queue lengths shrink, and average vehicle transit speed increases.',
      beforeVsAfter: {
        before: 'Average intersection delay 142s, intersection queue 85 vehicles.',
        after: 'Average intersection delay 24s, green wave efficiency 88%.',
      },
    },
    {
      id: 'city_power_failure',
      envId: 'smart_city',
      icon: '⚡',
      title: 'Grid Power Failure & Blackout',
      category: 'Electrical Distribution',
      eventId: 'power_failure',
      solutionId: 'microgrid_transfer',
      whatIsTheProblem:
        'A regional high-voltage transmission trip cuts electricity across city streetlights, traffic signals, and municipal utility buildings.',
      whyDoesItHappen:
        'Severe storm lightning or transformer overload trips the regional grid substation, severing external grid power.',
      whatHappensInRealLife:
        'Streetlights and traffic signals go dark, elevators stall, retail and water pumping stations lose motive power, and emergency backup systems must engage immediately.',
      whoIsAffected: [
        {
          name: 'Grid Substation Operator',
          role: 'Electrical Systems Engineer',
          roleType: 'engineer',
          impactDescription: 'Monitoring high-voltage circuit breakers and feeder status.',
          staffResponse: 'Isolating the faulted line and starting islanded microgrid generators.',
        },
        {
          name: 'Pedestrians & Citizens',
          role: 'Urban Community',
          roleType: 'resident',
          impactDescription: 'Loss of public street lighting and building power.',
          staffResponse: 'Gathering near emergency battery-lit corridors.',
        },
      ],
      howCanWeSolveIt:
        'Engage local solar PV and Battery Energy Storage Systems (BESS) into an autonomous islanded microgrid to power essential urban infrastructure.',
      prevention:
        'Loop transmission topology, underground armored feeder redundancy, and automated SCADA circuit breaker reclosers.',
      simulationAction:
        'Islanded battery storage connects within 4 cycles, traffic signals and critical hospital feeders re-energize, and street illumination returns.',
      beforeVsAfter: {
        before: 'Grid supply 0 kW, city unpowered load 1,200 kW, signals dark.',
        after: 'Islanded BESS supply 950 kW, essential feeders 100% operational.',
      },
    },
  ],

  // =========================================================================
  // B. SMART UNIVERSITY TWIN
  // =========================================================================
  smart_university: [
    {
      id: 'univ_power_lecture',
      envId: 'smart_university',
      icon: '⚡',
      title: 'Electricity Failure During Lecture',
      category: 'Campus Facilities',
      eventId: 'power_outage',
      solutionId: 'campus_microgrid',
      whatIsTheProblem:
        'Main electricity abruptly drops during active classes in the lecture hall complex, plunging auditoriums and research labs into darkness.',
      whyDoesItHappen:
        'Substation transformer circuit breaker trips under peak campus midday cooling and server demand.',
      whatHappensInRealLife:
        'Projectors and audio systems turn off, cleanroom fume hoods shut down, ventilation ceases, and students are left in unlit lecture halls.',
      whoIsAffected: [
        {
          name: 'Prof. Marcus Chen',
          role: 'Faculty Professor',
          roleType: 'teacher',
          impactDescription: 'Lecture interrupted and visual teaching aids lost.',
          staffResponse: 'Calming students and switching to battery-backed emergency podium mic.',
        },
        {
          name: 'Engineering Students',
          role: 'Lecture Hall Class',
          roleType: 'student',
          impactDescription: 'Loss of lighting and workstation power.',
          staffResponse: 'Remaining seated while emergency lighting establishes safe aisles.',
        },
        {
          name: 'Lab Research Tech',
          role: 'Nanotech Cleanroom Specialist',
          roleType: 'technician',
          impactDescription: 'Risk of experimental contamination if vacuum exhaust stops.',
          staffResponse: 'Manually verifying UPS transfer to critical sample refrigerators.',
        },
      ],
      howCanWeSolveIt:
        'Transfer academic blocks instantly to campus rooftop solar panels and lithium-ion microgrid storage with automatic static transfer switch (STS).',
      prevention:
        'Install dual-bus electrical switchboards, scheduled transformer maintenance, and cleanroom dedicated uninterrupted power supplies (UPS).',
      simulationAction:
        'Emergency LED strip lighting illuminates stairs, solar inverters synchronize, and podium smart boards power back up.',
      beforeVsAfter: {
        before: 'Auditorium illuminance 2 lux, ventilation air change 0/hr.',
        after: 'Auditorium illuminance 320 lux, cleanroom air positive pressure nominal.',
      },
    },
    {
      id: 'univ_lab_malfunction',
      envId: 'smart_university',
      icon: '🔬',
      title: 'Laboratory Equipment Malfunction',
      category: 'Research Safety',
      eventId: 'lab_spill',
      solutionId: 'fume_exhaust_redundancy',
      whatIsTheProblem:
        'A chemical laboratory fume hood exhaust fan trips, causing chemical vapor sensor alerts in the student research block.',
      whyDoesItHappen:
        'Mechanical drive belt failure in the rooftop centrifugal exhaust blower motor.',
      whatHappensInRealLife:
        'Toxic vapors accumulate inside the laboratory, acoustic evacuation sirens sound, and ongoing student experiments must be quickly secured.',
      whoIsAffected: [
        {
          name: 'Graduate Researchers',
          role: 'Chemistry Students',
          roleType: 'student',
          impactDescription: 'Vapor exposure hazard and experiment suspension.',
          staffResponse: 'Donning respirators, capping reagents, and orderly room exit.',
        },
        {
          name: 'Campus Safety Officer',
          role: 'EHS Operations Manager',
          roleType: 'engineer',
          impactDescription: 'Investigating sensor alarms and managing safety isolation.',
          staffResponse: 'Engaging emergency purge exhaust and isolating HVAC zone.',
        },
      ],
      howCanWeSolveIt:
        'Engage secondary redundant N+1 exhaust blower and initiate negative pressure fresh air emergency purge cycle.',
      prevention:
        'Vibration sensor predictive monitoring on exhaust motors, bi-weekly airflow anemometer calibrations, and automated fire dampers.',
      simulationAction:
        'Redundant backup exhaust fan starts up, air purge clears vapors, and gas concentration monitors return to green nominal thresholds.',
      beforeVsAfter: {
        before: 'Vapor concentration 48 ppm (ALERT), face velocity 0.1 m/s.',
        after: 'Vapor concentration 2 ppm (SAFE), face velocity 0.55 m/s.',
      },
    },
    {
      id: 'univ_water_shortage',
      envId: 'smart_university',
      icon: '🚰',
      title: 'Hostel Water Supply Shortage',
      category: 'Campus Hydraulics',
      eventId: 'water_leak',
      solutionId: 'campus_recycled_water',
      whatIsTheProblem:
        'Main water pressure drops across student residential hostels and campus dining halls due to an underground supply pipe burst.',
      whyDoesItHappen:
        'Ground subsidence and pipe joint failure in the 20-year-old ductile iron distribution main.',
      whatHappensInRealLife:
        'Student showers, restrooms, and cafeteria food preparation lack running water, impacting campus hygiene and residential life.',
      whoIsAffected: [
        {
          name: 'Hostel Residents',
          role: 'On-Campus Students',
          roleType: 'student',
          impactDescription: 'Lack of running water for sanitation and cooking.',
          staffResponse: 'Using emergency rainwater collection points.',
        },
        {
          name: 'Facilities Plumber',
          role: 'Maintenance Technician',
          roleType: 'worker',
          impactDescription: 'Locating ruptured pipe beneath courtyard lawn.',
          staffResponse: 'Closing isolation gate valves and routing bypass line.',
        },
      ],
      howCanWeSolveIt:
        'Isolate the ruptured segment using automated acoustic leak valves and route water from the campus elevated reservoir and treated greywater tanks.',
      prevention:
        'Smart ultrasonic flow metering, pressure-reducing valves (PRV), and periodic acoustic correlation leak surveys.',
      simulationAction:
        'Isolation valves clamp down, backup booster pump draws from reservoir, and residential hostel line pressure recovers to 45 PSI.',
      beforeVsAfter: {
        before: 'Main pressure 6 PSI, hostel water supply 0 L/min.',
        after: 'Main pressure 46 PSI, supply restored via elevated reserve.',
      },
    },
  ],

  // =========================================================================
  // C. SMART FACTORY TWIN
  // =========================================================================
  smart_factory: [
    {
      id: 'factory_cooling_overheat',
      envId: 'smart_factory',
      icon: '🌡️',
      title: 'Industrial Cooling Failure & Overheating',
      category: 'Thermal & Equipment Safety',
      eventId: 'cooling_overheat',
      solutionId: 'cooling_redundancy',
      whatIsTheProblem:
        'The factory central closed-loop cooling chiller trips, causing CNC spindle and robotic motor temperatures to soar past thermal safety limits.',
      whyDoesItHappen:
        'Chilled water circulation pump motor suffers electrical winding burnout during peak ambient heatwave operations.',
      whatHappensInRealLife:
        'Automated safety thermal interlocks halt the conveyor lines, CNC tool spindles thermal expand causing dimensional errors, and production stalls.',
      whoIsAffected: [
        {
          name: 'Elena Rostova',
          role: 'Robotics Line Lead',
          roleType: 'technician',
          impactDescription: 'Assembly robots halted by high-temperature interlocks.',
          staffResponse: 'Initiating safe tool park sequence to prevent workpiece gouging.',
        },
        {
          name: 'Devon Patel',
          role: 'Plant HVAC & Chiller Engineer',
          roleType: 'engineer',
          impactDescription: 'Chiller loop temperature reading 48°C (Critical Limit 32°C).',
          staffResponse: 'Engaging standby plate heat exchanger and switching chilled loop.',
        },
      ],
      howCanWeSolveIt:
        'Automatically switch to the standby secondary chiller loop and modulate spindle RPM until thermal equilibrium is restored.',
      prevention:
        'N+1 redundancy on cooling pumps, thermal imaging audits, and predictive oil contamination sensors.',
      simulationAction:
        'Standby chiller pump roars to life, coolant temperature drops rapidly to 18°C, and robotic arms resume synchronized assembly.',
      beforeVsAfter: {
        before: 'Coolant temp 48.5°C, line downtime 100%, 0 units/hr.',
        after: 'Coolant temp 18.2°C, production restored to 240 units/hr.',
      },
    },
    {
      id: 'factory_power_cut',
      envId: 'smart_factory',
      icon: '⚡',
      title: 'Plant Electrical Outage & Safe Evacuation',
      category: 'Industrial Electrical',
      eventId: 'power_disruption',
      solutionId: 'substation_ups_bridge',
      whatIsTheProblem:
        'The factory medium-voltage incoming feeder trips, leaving heavy pneumatic machinery and robotic cells unpowered.',
      whyDoesItHappen:
        'Phase-to-ground fault on the outdoor transformer busbar caused by debris during high winds.',
      whatHappensInRealLife:
        'Machinery freezes mid-cycle, parts are stuck inside stamping presses, and factory floor lighting cuts off, presenting safety hazards.',
      whoIsAffected: [
        {
          name: 'Factory Floor Operators',
          role: 'Assembly Technicians',
          roleType: 'worker',
          impactDescription: 'Hazard from stopped heavy machinery and unlit shopfloor.',
          staffResponse: 'Walking along illuminated emergency exit markings.',
        },
        {
          name: 'Electrical Switchgear Lead',
          role: 'Substation Technician',
          roleType: 'engineer',
          impactDescription: 'Tripped medium-voltage breaker lockout.',
          staffResponse: 'Verifying automatic transfer switch (ATS) to diesel genset.',
        },
      ],
      howCanWeSolveIt:
        'Engage plant UPS flywheel to hold critical logic controllers and safely fire the 2.5 MW backup generator to re-energize emergency lighting and hydraulics.',
      prevention:
        'Encapsulated gas-insulated switchgear (GIS), annual breaker relay testing, and dual incoming utility lines.',
      simulationAction:
        'Emergency diesel generator exhaust spins up, warehouse bay illumination restores, and pneumatic valves safely release pressure.',
      beforeVsAfter: {
        before: 'Active load 0 kW, emergency generator offline.',
        after: 'Backup generator delivering 1,800 kW, critical lines stabilized.',
      },
    },
  ],

  // =========================================================================
  // D. DATA CENTER TWIN
  // =========================================================================
  data_center: [
    {
      id: 'dc_cooling_failure',
      envId: 'data_center',
      icon: '🌡️',
      title: 'Server Overheating & CRAC Failure',
      category: 'Thermal Thermodynamics',
      eventId: 'cooling_failure',
      solutionId: 'crac_failover',
      whatIsTheProblem:
        'Computer Room Air Conditioning (CRAC) units trip, causing cold aisle server temperatures to skyrocket within 3 minutes.',
      whyDoesItHappen:
        'Refrigerant pressure sensor fault shuts down CRAC compressors during high-density server rack computing workloads.',
      whatHappensInRealLife:
        'Server CPU temperatures breach 95°C, processors throttle clock speeds to 10%, cloud servers crash, and customer websites go offline.',
      whoIsAffected: [
        {
          name: 'NOC Systems Administrator',
          role: 'Data Center Operator',
          roleType: 'operator',
          impactDescription: 'Multiple rack thermal sensors glowing critical red.',
          staffResponse: 'Migrating live virtual machines to external cloud availability zones.',
        },
        {
          name: 'CRAC Cooling Technician',
          role: 'Mechanical Facilities Engineer',
          roleType: 'technician',
          impactDescription: 'Investigating compressor fault on CRAC unit #3.',
          staffResponse: 'Opening chilled water bypass and engaging economizer air damper.',
        },
      ],
      howCanWeSolveIt:
        'Engage redundant CRAC units, open outdoor air economizer louvers, and dynamically reduce CPU clock frequencies via dynamic frequency scaling.',
      prevention:
        'Hot/cold aisle containment, N+2 cooling redundancy, CFD thermal airflow modeling, and predictive fan motor telemetry.',
      simulationAction:
        'Standby CRAC fans ramp to 100%, server rack LEDs switch from warning red to cool emerald green, and intake air temp stabilizes at 21°C.',
      beforeVsAfter: {
        before: 'Cold aisle temp 38°C, CPU throttle rate 82%, packet loss 14%.',
        after: 'Cold aisle temp 21.4°C, CPU throttle 0%, PUE 1.18.',
      },
    },
    {
      id: 'dc_power_interruption',
      envId: 'data_center',
      icon: '⚡',
      title: 'Power Interruption & UPS Battery Drain',
      category: 'Critical Power',
      eventId: 'dc_power_out',
      solutionId: 'ups_generator_sync',
      whatIsTheProblem:
        'Utility grid feed is lost, forcing the facility onto double-conversion UPS battery banks which only have 12 minutes of reserve runtime.',
      whyDoesItHappen:
        'Regional transmission line fault severs primary grid feed.',
      whatHappensInRealLife:
        'Thousands of enterprise servers run on battery storage; if the diesel generators fail to synchronize in time, ungraceful data corruption occurs.',
      whoIsAffected: [
        {
          name: 'Critical Infrastructure Lead',
          role: 'UPS Systems Engineer',
          roleType: 'engineer',
          impactDescription: 'Battery discharge current at 3,200 Amps, time remaining 9 min.',
          staffResponse: 'Verifying generator auto-crank and synchronizing bus voltage.',
        },
      ],
      howCanWeSolveIt:
        'Automated diesel rotary UPS starts in 8 seconds, closes paralleling switchgear, and assumes facility load before battery discharge reaches 50%.',
      prevention:
        'Dual utility grid feeds from separate substations, quarterly load bank generator testing, and continuous battery cell impedance monitoring.',
      simulationAction:
        'Generator starter motors fire, synchronization frequency locks at 60Hz, and UPS recharges battery banks.',
      beforeVsAfter: {
        before: 'Battery state 65% (Draining), diesel generators stopped.',
        after: 'Generator active 2,400 kW, battery charging, 100% uptime maintained.',
      },
    },
  ],

  // =========================================================================
  // E. MINING FACILITY TWIN
  // =========================================================================
  mining_facility: [
    {
      id: 'mining_vent_failure',
      envId: 'mining_facility',
      icon: '💨',
      title: 'Shaft Ventilation Fan Failure',
      category: 'Subsurface Safety',
      eventId: 'vent_failure',
      solutionId: 'vent_redundancy',
      whatIsTheProblem:
        'The main surface exhaust ventilation fan trips, cutting off fresh airflow to deep underground mine shafts and production tunnels.',
      whyDoesItHappen:
        'Vibration bearing seizure in the primary 500 kW axial fan motor.',
      whatHappensInRealLife:
        'Toxic methane (CH4) and carbon monoxide (CO) gases accumulate rapidly in headings, oxygen levels drop, and miners face asphyxiation risks.',
      whoIsAffected: [
        {
          name: 'Subsurface Miners',
          role: 'Extraction Crew',
          roleType: 'worker',
          impactDescription: 'Oxygen levels falling below 19.5% in stopes.',
          staffResponse: 'Moving immediately toward pressurized underground refuge chambers.',
        },
        {
          name: 'Ventilation Safety Engineer',
          role: 'Mine Air Quality Specialist',
          roleType: 'engineer',
          impactDescription: 'Airflow velocity at 0 m/s in main return airway.',
          staffResponse: 'Starting secondary standby fan and sealing ventilation doors.',
        },
      ],
      howCanWeSolveIt:
        'Start the dual standby surface axial fan and activate compressed air line refuge chamber life-support supplies.',
      prevention:
        'Continuous multipoint gas monitoring sensors, automated explosive gas cutouts, and dual electrical fan drives.',
      simulationAction:
        'Standby axial fan louvers open and spin, air velocity in shafts increases to 3.8 m/s, and tunnel methane sensors clear to safe thresholds.',
      beforeVsAfter: {
        before: 'Airflow 0 m³/s, underground methane 1.8% (Danger Threshold 1.0%).',
        after: 'Airflow 140 m³/s, underground methane 0.15% (Safe).',
      },
    },
  ],

  // =========================================================================
  // F. AUTOMOTIVE EV TWIN
  // =========================================================================
  automotive_ev: [
    {
      id: 'ev_battery_overheat',
      envId: 'automotive_ev',
      icon: '🔋',
      title: 'Battery Thermal Runaway Risk & Overheating',
      category: 'High-Voltage Safety',
      eventId: 'battery_overheat',
      solutionId: 'ev_cooling_suppression',
      whatIsTheProblem:
        'High-rate 350kW fast charging causes EV lithium-ion battery cells to overheat, threatening thermal runaway and cell rupture.',
      whyDoesItHappen:
        'Internal cell impedance under ultra-fast DC charging generates extreme Joule heat; cooling plate flow valve sticks shut.',
      whatHappensInRealLife:
        'Battery pack temperature breaches 65°C, the vehicle safety pyrofuse is armed to disconnect, and charging stops abruptly.',
      whoIsAffected: [
        {
          name: 'EV Test Engineer',
          role: 'Battery Systems Specialist',
          roleType: 'engineer',
          impactDescription: 'Pack thermal gradient exceeding 15°C across modules.',
          staffResponse: 'Activating fire suppression and throttling DC charge dispenser.',
        },
        {
          name: 'EV Lounge Driver',
          role: 'Vehicle Owner',
          roleType: 'driver',
          impactDescription: 'Charging paused with vehicle error alert.',
          staffResponse: 'Waiting in safety lounge while cooling system stabilizes pack.',
        },
      ],
      howCanWeSolveIt:
        'Throttle charging current from 350kW to 50kW, engage auxiliary liquid chiller pumps, and circulate chilled glycol through baseplates.',
      prevention:
        'Liquid cooling channels integrated between each cylindrical/pouch cell, ceramic thermal barrier sheets, and BMS cell voltage telemetry.',
      simulationAction:
        'Liquid glycol pumps increase flow rate, battery pack temp drops from 68°C to 34°C, and safe rapid charging resumes.',
      beforeVsAfter: {
        before: 'Battery pack temp 68.2°C (CRITICAL), charge power cut to 0kW.',
        after: 'Battery pack temp 32.1°C (OPTIMAL), charge power resumed at 180kW.',
      },
    },
  ],

  // =========================================================================
  // G. AIRPORT HUB TWIN
  // =========================================================================
  airport_hub: [
    {
      id: 'airport_power_failure',
      envId: 'airport_hub',
      icon: '⚡',
      title: 'Terminal Power & Radar Outage',
      category: 'Aviation Infrastructure',
      eventId: 'airport_power_failure',
      solutionId: 'airport_backup_transfer',
      whatIsTheProblem:
        'Main electricity cuts out across the passenger terminal, air traffic control (ATC) tower, and runway lighting systems.',
      whyDoesItHappen:
        'Severe thunderstorm microburst downs high-voltage feeder line to the airport municipal substation.',
      whatHappensInRealLife:
        'Runway centerline lighting goes dark, baggage handling conveyors stop, passport e-gates freeze, and incoming flights must abort landing.',
      whoIsAffected: [
        {
          name: 'Air Traffic Controller',
          role: 'ATC Tower Operator',
          roleType: 'operator',
          impactDescription: 'Runway lights out and ground radar screen flicker.',
          staffResponse: 'Ordering orbiting aircraft into holding patterns until lighting restores.',
        },
        {
          name: 'Terminal Passengers',
          role: 'Departing Travelers',
          roleType: 'passenger',
          impactDescription: 'Terminal concourse blackout and halted security checkpoints.',
          staffResponse: 'Standing safely in concourses illuminated by emergency battery pods.',
        },
      ],
      howCanWeSolveIt:
        'Automatic diesel transfer switches engage within 10 seconds to re-energize runway category III lights, radar, and baggage systems.',
      prevention:
        'Dual independent utility grid interconnections, dedicated 15-second FAA-compliant diesel turbine generators, and UPS backup for radar.',
      simulationAction:
        'Runway lights flash on with brilliant white illumination, ATC radar displays return to full operation, and aircraft clear to land.',
      beforeVsAfter: {
        before: 'Runway visual range lights 0%, radar off, flights diverted: 4.',
        after: 'Runway Category III lighting 100%, radar nominal, flights landed: 12.',
      },
    },
  ],

  // =========================================================================
  // H. RAILWAY NETWORK TWIN
  // =========================================================================
  railway_network: [
    {
      id: 'rail_signal_failure',
      envId: 'railway_network',
      icon: '🚦',
      title: 'Signal & Interlocking Failure',
      category: 'Railway Signalling',
      eventId: 'signal_failure',
      solutionId: 'rail_auto_failover',
      whatIsTheProblem:
        'Track circuit signaling loses electrical continuity, forcing all railway track signals along the corridor to show RED stop commands.',
      whyDoesItHappen:
        'Water ingress into trackside relay junction box or severed fiber optic signaling telemetry cable.',
      whatHappensInRealLife:
        'Express and commuter trains automatically apply emergency brakes, trains are halted on open tracks, and station platforms become overcrowded.',
      whoIsAffected: [
        {
          name: 'Train Driver & Crew',
          role: 'Commuter Train Operator',
          roleType: 'driver',
          impactDescription: 'Emergency automatic train protection (ATP) brakes engaged.',
          staffResponse: 'Radioing central dispatcher for manual block authorization.',
        },
        {
          name: 'Station Commuters',
          role: 'Platform Passengers',
          roleType: 'passenger',
          impactDescription: 'Extreme platform crowding and indefinite service delays.',
          staffResponse: 'Listening to station announcements and avoiding platform edge.',
        },
      ],
      howCanWeSolveIt:
        'Switch signaling to the redundant wireless European Train Control System (ETCS) Level 2 radio block center.',
      prevention:
        'Fiber optic cable ring redundancy, sealed IP68 trackside junction cabinets, and axle counter backup systems.',
      simulationAction:
        'Signals transition from Red to Green, track interlocking clears switch points, and trains resume safe 80 km/h transit.',
      beforeVsAfter: {
        before: 'Active train speed 0 km/h, platform wait time 45 min.',
        after: 'Train speed 75 km/h, headway 3.5 min, on-time rate 98%.',
      },
    },
  ],

  // =========================================================================
  // I. OCEAN PORT TWIN
  // =========================================================================
  ocean_port: [
    {
      id: 'port_crane_malfunction',
      envId: 'ocean_port',
      icon: '🏗️',
      title: 'Ship-to-Shore Gantry Crane Malfunction',
      category: 'Maritime Cargo',
      eventId: 'crane_fault',
      solutionId: 'port_automated_crane_switch',
      whatIsTheProblem:
        'Primary electric quay gantry crane suffers hoisting brake failure, halting container unloading from a 12,000 TEU container ship.',
      whyDoesItHappen:
        'Overheating in the electric hoist motor inverter during continuous 24-hour maritime cargo operations.',
      whatHappensInRealLife:
        'Cargo containers are suspended mid-air, ship departure schedules are delayed, and port dock congestion ripples through global logistics.',
      whoIsAffected: [
        {
          name: 'Dockside Crane Operator',
          role: 'Heavy Machinery Specialist',
          roleType: 'operator',
          impactDescription: 'Hoist drive fault locked mid-lift above ship deck.',
          staffResponse: 'Engaging mechanical safety dog-clamp and securing spreader.',
        },
        {
          name: 'Harbor Logistics Lead',
          role: 'Port Terminal Master',
          roleType: 'worker',
          impactDescription: 'Container handling throughput drops from 32 to 0 moves/hr.',
          staffResponse: 'Reassigning neighboring gantry crane and rerouting straddle carriers.',
        },
      ],
      howCanWeSolveIt:
        'Deploy redundant variable frequency drive (VFD) inverter and reassign automated rubber-tired gantry (RTG) cranes to ship bays.',
      prevention:
        'Predictive motor vibration telemetry, regular hoist wire rope non-destructive testing, and automated crane wind brakes.',
      simulationAction:
        'Secondary crane trolley engages, the suspended shipping container lands softly onto the dock trailer, and ship unloading resumes.',
      beforeVsAfter: {
        before: 'Quay throughput 0 moves/hr, vessel demurrage costs mounting.',
        after: 'Quay throughput 34 moves/hr, vessel turnaround on schedule.',
      },
    },
  ],

  // =========================================================================
  // J. SMART AGRICULTURE TWIN
  // =========================================================================
  smart_agriculture: [
    {
      id: 'agri_irrigation_shortage',
      envId: 'smart_agriculture',
      icon: '🌵',
      title: 'Drought & Irrigation Network Failure',
      category: 'Agricultural Hydraulics',
      eventId: 'drought_irrigation',
      solutionId: 'precision_drip_pivot',
      whatIsTheProblem:
        'High heatwave evaporation combined with an intake pump filter blockage cuts off water to center-pivot crop fields.',
      whyDoesItHappen:
        'Algae bloom blocks river intake screens; soil moisture drops below critical wilting point (12%).',
      whatHappensInRealLife:
        'Crops experience severe drought stress, leaves begin wilting within 6 hours, and harvest yield drops by up to 40%.',
      whoIsAffected: [
        {
          name: 'Agronomy Field Lead',
          role: 'Crop Operations Manager',
          roleType: 'resident',
          impactDescription: 'Soil moisture telemetry reading 8% (Wilting Point).',
          staffResponse: 'Clearing intake screens and engaging subsurface drip emitters.',
        },
      ],
      howCanWeSolveIt:
        'Backwash the intake screen and engage precision smart solar drip irrigation delivering measured root-zone moisture.',
      prevention:
        'Self-cleaning intake filters, automated soil capacitance sensors, and on-farm lined retention ponds.',
      simulationAction:
        'Center-pivot spray nozzles mist water across the crop canopy, soil moisture recovers to 28%, and plant foliage turns vibrant green.',
      beforeVsAfter: {
        before: 'Soil moisture 8% (Drought Wilting), crop health index 34%.',
        after: 'Soil moisture 28% (Optimal), crop health index 94%.',
      },
    },
  ],

  // =========================================================================
  // K. RENEWABLE ENERGY TWIN
  // =========================================================================
  renewable_energy: [
    {
      id: 'energy_grid_instability',
      envId: 'renewable_energy',
      icon: '⚡',
      title: 'Wind Turbine Overspeed & Grid Instability',
      category: 'Clean Energy & Grid Stability',
      eventId: 'grid_frequency_drop',
      solutionId: 'bess_frequency_regulation',
      whatIsTheProblem:
        'Sudden gale wind gusts force wind turbines into aerodynamic stall brakes while cloud cover slashes solar output, dropping grid frequency below 49.8 Hz.',
      whyDoesItHappen:
        'Intermittent weather variability causes supply-demand mismatch on the regional grid bus.',
      whatHappensInRealLife:
        'Without instant synthetic inertia, the regional grid risks frequency collapse, which would trigger widespread rolling blackouts.',
      whoIsAffected: [
        {
          name: 'Grid Dispatch Controller',
          role: 'Substation Operations Engineer',
          roleType: 'engineer',
          impactDescription: 'Grid frequency plummeting toward 49.6 Hz (Under-frequency Trip).',
          staffResponse: 'Commanding BESS battery inverters to inject sub-second synthetic inertia.',
        },
        {
          name: 'Wind Farm Technician',
          role: 'Turbine Maintenance Specialist',
          roleType: 'technician',
          impactDescription: 'Turbine yaw and mechanical aerodynamic pitch brakes locked.',
          staffResponse: 'Pitching blades to safe feather position to prevent tower stress.',
        },
      ],
      howCanWeSolveIt:
        'Deploy utility-scale Battery Energy Storage System (BESS) 4-quadrant inverters to inject 50 MW of sub-second frequency regulation.',
      prevention:
        'Grid-forming smart inverters, advanced meteorological AI wind forecasting, and hybrid wind/solar/hydro balancing assets.',
      simulationAction:
        'BESS battery banks discharge active power within 120 milliseconds, grid frequency stabilizes precisely at 50.00 Hz, and power remains continuous.',
      beforeVsAfter: {
        before: 'Grid frequency 49.62 Hz (UNSTABLE), solar/wind deficit 45 MW.',
        after: 'Grid frequency 50.01 Hz (NOMINAL), BESS delivering 45 MW.',
      },
    },
  ],

  // =========================================================================
  // L. WATER MANAGEMENT TWIN
  // =========================================================================
  water_management: [
    {
      id: 'water_pipe_leak',
      envId: 'water_management',
      icon: '💧',
      title: 'Main Pipeline Burst & Pressure Drop',
      category: 'Municipal Hydraulics',
      eventId: 'main_burst',
      solutionId: 'water_leak_isolate',
      whatIsTheProblem:
        'A high-pressure 800mm trunk water pipeline bursts underground, causing rapid pressure loss across the municipal clean water network.',
      whyDoesItHappen:
        'Hydraulic water hammer surge shockwave fractures an aging prestressed concrete cylinder pipe wall.',
      whatHappensInRealLife:
        'Thousands of cubic meters of purified drinking water are lost per hour, sinkholes form under roadways, and local homes lose water.',
      whoIsAffected: [
        {
          name: 'Water Treatment Plant Operator',
          role: 'Hydraulic Systems Engineer',
          roleType: 'engineer',
          impactDescription: 'Clearwell tank level dropping rapidly; distribution pressure down.',
          staffResponse: 'Activating remote SCADA motorized butterfly valves to isolate burst.',
        },
        {
          name: 'Municipal Residents',
          role: 'City Water Users',
          roleType: 'resident',
          impactDescription: 'Low tap pressure and sediment discoloration risk.',
          staffResponse: 'Conserving stored water while repair teams mobilize.',
        },
      ],
      howCanWeSolveIt:
        'Remotely close motorized isolation butterfly valves around the ruptured link and open ring-network cross-connections from the north reservoir.',
      prevention:
        'Hydraulic surge anticipation tanks, acoustic leak detection loggers, and pressure relief valve (PRV) tuning.',
      simulationAction:
        'Motorized valves close and isolate the rupture, secondary bypass pipeline feeds the district, and distribution pressure restores to 65 PSI.',
      beforeVsAfter: {
        before: 'Pressure 18 PSI, water loss rate 820 m³/hr, sinkhole risk high.',
        after: 'Pressure 64 PSI, burst isolated, bypass delivery nominal.',
      },
    },
  ],

  // =========================================================================
  // M. EARTH AND CLIMATE TWIN
  // =========================================================================
  earth_climate: [
    {
      id: 'climate_monsoon_flood',
      envId: 'earth_climate',
      icon: '⛈️',
      title: 'Extreme Monsoon Rainfall & Basin Flooding',
      category: 'Hydrometeorology',
      eventId: 'monsoon_deluge',
      solutionId: 'basin_terracing_floodways',
      whatIsTheProblem:
        'Unprecedented torrential rain dumps 120 mm of precipitation in 3 hours, swelling rivers past embankment capacity.',
      whyDoesItHappen:
        'Atmospheric river weather system stalls over the regional mountain watershed, producing saturated soil runoff.',
      whatHappensInRealLife:
        'Rivers breach earthen levees, agricultural bottomlands submerge, and downstream bridges experience severe scour stress.',
      whoIsAffected: [
        {
          name: 'Basin Hydrologist',
          role: 'Environmental Monitoring Scientist',
          roleType: 'resident',
          impactDescription: 'River stage gauge at 4.2m above flood warning crest.',
          staffResponse: 'Issuing downstream evacuation alerts and opening flood bypass gates.',
        },
      ],
      howCanWeSolveIt:
        'Open upstream flood diversion bypass channels and divert water into managed wetland retention floodplains.',
      prevention:
        'Afforestation in mountain catchments, terraced retention basins, and reinforced concrete flood containment walls.',
      simulationAction:
        'Flood bypass diversion gates open, floodwaters drain into retention wetlands, and river crest drops below levee crest.',
      beforeVsAfter: {
        before: 'River gauge +4.2m, levee overtopping, flood area 18 km².',
        after: 'River gauge -0.8m safely below crest, runoff diverted into wetlands.',
      },
    },
  ],

  // =========================================================================
  // N. HOSPITAL FACILITY TWIN
  // =========================================================================
  hospital_facility: [
    {
      id: 'hosp_power_failure',
      envId: 'hospital_facility',
      icon: '⚡',
      title: 'Main Electricity Failure in ICU',
      category: 'Clinical Electrical Safety',
      eventId: 'power_failure',
      solutionId: 'hospital_backup_generator',
      whatIsTheProblem:
        'The hospital suddenly loses its main utility electrical supply, impacting patient monitors, ventilators, and clinical lighting.',
      whyDoesItHappen:
        'Substation feeder transformer fault trips external utility power to the medical campus.',
      whatHappensInRealLife:
        'Main overhead lighting turns off. ICU bedside monitors, dialysis pumps, and ventilators must rely entirely on internal batteries until backup generators start.',
      whoIsAffected: [
        {
          name: 'John Doe (ICU Patient)',
          role: 'Post-Operative Monitored Patient',
          roleType: 'patient',
          impactDescription: 'Lying in ICU bed; life-support monitors switch to battery backup.',
          staffResponse: 'Continues resting while clinical staff step to bedside for direct check.',
        },
        {
          name: 'Nurse Sarah Jenkins',
          role: 'ICU Charge Nurse',
          roleType: 'nurse',
          impactDescription: 'Immediate protocol to verify battery LED status on ventilators.',
          staffResponse: 'Visibly approaches patient bed, checks infusion pump rates and vital signs.',
        },
        {
          name: 'Dr. Marcus Vance',
          role: 'Attending Critical Care Physician',
          roleType: 'doctor',
          impactDescription: 'Evaluating clinical priority across ICU wards.',
          staffResponse: 'Confirms essential clinical continuity and verifies oxygen pressure.',
        },
        {
          name: 'Chief Facilities Engineer',
          role: 'Hospital Infrastructure Lead',
          roleType: 'engineer',
          impactDescription: 'Emergency automatic transfer switch (ATS) verification.',
          staffResponse: 'Moves to electrical switchgear room to verify generator synchronization.',
        },
      ],
      howCanWeSolveIt:
        'Hospital emergency diesel generators start automatically in 8 seconds; automatic transfer switches (ATS) route power to isolated critical branch circuits.',
      prevention:
        'NFPA-99 redundant emergency power supply systems (EPSS), monthly 30-minute generator load-bank testing, and centralized battery monitoring.',
      simulationAction:
        'Emergency amber lighting activates, backup generator starts, bedside ECG monitor displays continuous cardiac waveform on backup power, and charge nurse checks patient.',
      beforeVsAfter: {
        before: 'Grid supply 0 kW, main lighting OFF, UPS battery runtime draining.',
        after: 'Emergency generator active 450 kW, critical circuits 100% powered, patient vitals nominal.',
      },
    },
    {
      id: 'hosp_cooling_failure',
      envId: 'hospital_facility',
      icon: '🌡️',
      title: 'ICU & Operating Theatre Cooling Failure',
      category: 'Clinical HVAC Control',
      eventId: 'hvac_failure',
      solutionId: 'hospital_chiller_backup',
      whatIsTheProblem:
        'Primary chilled-water air handling unit trips, causing operating rooms and cleanrooms to heat up rapidly.',
      whyDoesItHappen:
        'Chilled water circulation pump motor thermal overload during peak summer heat.',
      whatHappensInRealLife:
        'Operating theatre humidity rises, sterile packaging integrity is compromised, and surgical procedures must be paused.',
      whoIsAffected: [
        {
          name: 'Surgical Team & Patient',
          role: 'Operating Theatre Clinical Staff',
          roleType: 'doctor',
          impactDescription: 'Surgical room temperature rising above 24°C threshold.',
          staffResponse: 'Securing surgical site and activating backup air conditioning.',
        },
      ],
      howCanWeSolveIt:
        'Engage standby N+1 modular rooftop chiller and modulate variable air volume (VAV) dampers to maintain sterile positive room pressure.',
      prevention:
        'Dual chiller loops, quarterly HEPA filter differential pressure tests, and predictive motor vibration sensors.',
      simulationAction:
        'Standby chiller starts, air conditioning flow restores, and ICU temperature cools back to a comfortable 21°C.',
      beforeVsAfter: {
        before: 'Room temp 27.8°C, relative humidity 68% (Out of sterile bounds).',
        after: 'Room temp 20.5°C, relative humidity 48% (Sterile bounds nominal).',
      },
    },
    {
      id: 'hosp_water_failure',
      envId: 'hospital_facility',
      icon: '💧',
      title: 'Sterile Water Supply Disruption',
      category: 'Hospital Sanitation',
      eventId: 'water_failure',
      solutionId: 'hospital_water_reserve',
      whatIsTheProblem:
        'Municipal water main rupture cuts off city water to hospital dialysis units, autoclave sterilizers, and clinical sinks.',
      whyDoesItHappen:
        'Street construction crew accidentally breaches the municipal water feeder main outside the hospital gate.',
      whatHappensInRealLife:
        'Dialysis machines cannot perform treatments, surgical instruments cannot be sterilized in autoclaves, and hand sanitization stations must switch to bottled supplies.',
      whoIsAffected: [
        {
          name: 'Dialysis Unit Staff',
          role: 'Renal Care Nurse',
          roleType: 'nurse',
          impactDescription: 'Loss of purified reverse osmosis water feed for dialyzers.',
          staffResponse: 'Switching unit to hospital emergency purified storage tanks.',
        },
      ],
      howCanWeSolveIt:
        'Engage hospital on-site 72-hour underground emergency water reservoir and start dual variable-speed booster pumps.',
      prevention:
        'Dual independent municipal water connections from different city mains, on-site 72-hour storage tanks, and ultraviolet purification.',
      simulationAction:
        'On-site water storage pumps start, clinical water pressure recovers to 55 PSI, and dialysis machines resume safe operation.',
      beforeVsAfter: {
        before: 'Incoming pressure 0 PSI, autoclave sterilization halted.',
        after: 'Reserve pressure 56 PSI, dialysis and sterile supplies fully operational.',
      },
    },
  ],

  // =========================================================================
  // O. INFRASTRUCTURE BRIDGE TWIN
  // =========================================================================
  infrastructure_bridge: [
    {
      id: 'bridge_high_wind_flutter',
      envId: 'infrastructure_bridge',
      icon: '🌪️',
      title: 'High Wind Aerodynamic Flutter & Sway',
      category: 'Structural Dynamics',
      eventId: 'bridge_high_wind',
      solutionId: 'tuned_mass_dampers',
      whatIsTheProblem:
        'Severe crosswinds cause suspension bridge cables and roadway deck to experience harmonic aerodynamic oscillation (flutter).',
      whyDoesItHappen:
        'Vortex shedding frequency synchronizes with the bridge natural structural resonant frequency (von Kármán vortex street).',
      whatHappensInRealLife:
        'The road deck twists and sways visibly, vehicles struggle to maintain lanes, and structural fatigue accumulates in suspension stay cables.',
      whoIsAffected: [
        {
          name: 'Structural Health Engineer',
          role: 'Bridge Monitoring Specialist',
          roleType: 'engineer',
          impactDescription: 'Deck strain gauges reading 350 microstrains (Sway amplitude ±0.8m).',
          staffResponse: 'Activating active tuned mass dampers and imposing vehicle speed limits.',
        },
        {
          name: 'Bridge Motorists',
          role: 'Highway Drivers',
          roleType: 'driver',
          impactDescription: 'Severe vehicle wind drift and deck vibration.',
          staffResponse: 'Slowing vehicle speeds to 30 km/h and driving in center lanes.',
        },
      ],
      howCanWeSolveIt:
        'Engage active Tuned Mass Dampers (TMD) inside the bridge towers and deploy pneumatic aerodynamic wind deflectors along railings.',
      prevention:
        'Wind tunnel aerodynamic deck shaping, fairing baffles, tuned mass damper maintenance, and automated anemometer closures.',
      simulationAction:
        'Tuned mass dampers counter-oscillate inside the pylons, bridge deck sway amplitude shrinks from ±0.8m to ±0.05m, and road stabilizes.',
      beforeVsAfter: {
        before: 'Deck sway amplitude ±0.82m, wind speed 88 km/h, structural alert.',
        after: 'Deck sway amplitude ±0.04m, dampers dissipating 92% of aerodynamic energy.',
      },
    },
  ],

  // =========================================================================
  // P. SPACE MISSION TWIN
  // =========================================================================
  space_mission: [
    {
      id: 'space_comms_loss',
      envId: 'space_mission',
      icon: '📡',
      title: 'Deep Space Communication Blackout',
      category: 'Orbital Telemetry',
      eventId: 'comms_blackout',
      solutionId: 'laser_optical_relay',
      whatIsTheProblem:
        'Solar flare geomagnetic storm causes radio frequency blackout between orbital space station and Earth Mission Control.',
      whyDoesItHappen:
        'Solar coronal mass ejection (CME) saturates the ionosphere with charged particles, scattering microwave radio communications.',
      whatHappensInRealLife:
        'Telemetry data streams drop, voice communication with astronauts cuts out, and flight controllers cannot verify orbital status.',
      whoIsAffected: [
        {
          name: 'Cmdr. Elena Vance',
          role: 'Station Commander',
          roleType: 'astronaut',
          impactDescription: 'Loss of voice and telemetry link to Houston / TsUP.',
          staffResponse: 'Switching station to autonomous guidance mode and aligning laser comms.',
        },
        {
          name: 'Flight Director',
          role: 'Mission Control Director',
          roleType: 'operator',
          impactDescription: 'All telemetry screens displaying "SIGNAL LOSS" amber banner.',
          staffResponse: 'Acquiring station optical tracker via Tracking and Data Relay Satellite (TDRS).',
        },
      ],
      howCanWeSolveIt:
        'Switch to high-bandwidth infrared optical laser communication (OISL) cross-linked through high-orbit relay satellites.',
      prevention:
        'Triple-modular redundant transceivers, directional laser communications terminals, and autonomous station fault-recovery flight software.',
      simulationAction:
        'Laser optical transceiver locks onto orbital relay beacon, telemetry stream restores to 10 Gbps, and astronaut audio communication returns.',
      beforeVsAfter: {
        before: 'RF signal 0 dBm (Blackout), telemetry latency infinite, astronauts out of contact.',
        after: 'Laser optical link active at 2.4 Gbps, voice link crystal clear, telemetry nominal.',
      },
    },
  ],

  // =========================================================================
  // Q. DISASTER MANAGEMENT TWIN
  // =========================================================================
  disaster_management: [
    {
      id: 'disaster_urban_flood',
      envId: 'disaster_management',
      icon: '🌊',
      title: 'Urban Flash Flood & Levee Breach',
      category: 'Emergency Evacuation',
      eventId: 'disaster_flood',
      solutionId: 'flood_evacuation_routing',
      whatIsTheProblem:
        'River levee wall collapses under record surge, flooding city residential quarters with 1.8 meters of rushing floodwaters.',
      whyDoesItHappen:
        'Soil liquefaction and hydrostatic water pressure undermine the foundation of the municipal floodwall.',
      whatHappensInRealLife:
        'Roads become impassable rivers, residents are trapped on rooftops, power transformers explode from water contact, and rescue crews must launch boats.',
      whoIsAffected: [
        {
          name: 'Emergency Operations Coordinator',
          role: 'EOC Director',
          roleType: 'operator',
          impactDescription: 'Managing city evacuation map and dispatching rescue boats.',
          staffResponse: 'Activating elevated viaduct evacuation corridor and siren network.',
        },
        {
          name: 'Stranded Urban Residents',
          role: 'Civilians in Flooded Sector',
          roleType: 'resident',
          impactDescription: 'Trapped on upper floors without electricity or potable water.',
          staffResponse: 'Signaling rescue boats and moving toward elevated community shelter.',
        },
      ],
      howCanWeSolveIt:
        'Deploy amphibious rescue craft, engage elevated flood viaduct evacuation corridors, and activate mobile high-volume dewatering pumps.',
      prevention:
        'Reinforced sheet-pile levee seawalls, flood retention bypass basins, and early satellite precipitation forecasting sirens.',
      simulationAction:
        'Emergency response vehicles navigate elevated dry viaduct, rescue boats reach stranded citizens, and mobile pumps lower flood depth.',
      beforeVsAfter: {
        before: 'Flood depth 1.8m, citizens trapped 450, primary roads impassable.',
        after: 'Evacuation route operational, 100% of stranded citizens sheltered, water depth falling.',
      },
    },
  ],
};

export function getProblemsForEnvironment(envId: TwinEnvironmentId): RealWorldProblemSpec[] {
  const extended = EXTENDED_TWELVE_PROBLEMS[envId];
  if (extended && extended.length > 0) return extended;
  return UNIVERSAL_PROBLEMS_REGISTRY[envId] || UNIVERSAL_PROBLEMS_REGISTRY['smart_city'];
}

export function searchProblemsInEnvironment(envId: TwinEnvironmentId, query: string): RealWorldProblemSpec[] {
  const problems = getProblemsForEnvironment(envId);
  const cleanQ = query.trim().toLowerCase();
  if (!cleanQ) return problems;

  return problems.filter((prob) => {
    return (
      prob.title.toLowerCase().includes(cleanQ) ||
      prob.category.toLowerCase().includes(cleanQ) ||
      prob.whatIsTheProblem.toLowerCase().includes(cleanQ) ||
      prob.whyDoesItHappen.toLowerCase().includes(cleanQ) ||
      prob.whatHappensInRealLife.toLowerCase().includes(cleanQ) ||
      prob.howCanWeSolveIt.toLowerCase().includes(cleanQ) ||
      prob.prevention.toLowerCase().includes(cleanQ) ||
      prob.whoIsAffected.some(
        (c) =>
          c.name.toLowerCase().includes(cleanQ) ||
          c.role.toLowerCase().includes(cleanQ) ||
          c.impactDescription.toLowerCase().includes(cleanQ)
      )
    );
  });
}
