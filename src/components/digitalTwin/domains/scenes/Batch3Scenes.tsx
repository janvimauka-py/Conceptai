import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { SceneComponentProps } from './Batch1Scenes';

export interface EVSceneProps extends SceneComponentProps {
  explodedView?: boolean;
}

// ============================================================================
// PART 10: AIRPORT HUB TWIN (Runway, Aircraft, ATC Tower & Baggage Handling)
// ============================================================================
export const AirportHubScene: React.FC<SceneComponentProps> = ({
  state,
  viewMode,
  reducedMotion,
  onSelectObject,
}) => {
  const planeRef = useRef<THREE.Group>(null);
  const radarRef = useRef<THREE.Mesh>(null);
  const baggageRef = useRef<THREE.Group>(null);

  const isFixed = state.appliedSolutions.length > 0;
  const runwayClosed = state.eventId === 'runway_closure' && !isFixed;
  const baggageStopped = state.eventId === 'baggage_failure' && !isFixed;
  const denseFog = state.eventId === 'dense_fog' && !isFixed;

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (planeRef.current && !runwayClosed) {
      planeRef.current.position.z += delta * 2.8;
      if (planeRef.current.position.z > 13) planeRef.current.position.z = -13;
    }
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * 2.5;
    }
    if (baggageRef.current && !baggageStopped) {
      baggageRef.current.children.forEach((bag, idx) => {
        const ang = t * 1.1 + idx * 1.25;
        bag.position.x = Math.cos(ang) * 0.9;
        bag.position.z = Math.sin(ang) * 3.8;
      });
    }
  });

  return (
    <group>
      {/* Grooved Asphalt Runway & Centerline Markings */}
      <mesh
        position={[-5.2, 0.04, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'main_runway',
            name: 'Grooved Asphalt Main Runway (09L/27R)',
            category: 'Airfield Pavement',
            status: runwayClosed ? 'alert' : 'operational',
            description: 'Transversely grooved runway with CAT-III LED centerline lights preventing hydroplaning.',
            specifications: { Status: runwayClosed ? 'GROUND HOLD' : 'ACTIVE CLEAR', Drainage: 'Grooved Polymer Asphalt' },
          });
        }}
      >
        <boxGeometry args={[4.6, 0.08, 30]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      {[-10, -5, 0, 5, 10].map((mz, i) => (
        <mesh key={i} position={[-5.2, 0.09, mz]}>
          <boxGeometry args={[0.25, 0.02, 2.2]} />
          <meshBasicMaterial color={runwayClosed ? '#EF4444' : isFixed ? '#22C55E' : '#F8FAFC'} />
        </mesh>
      ))}

      {/* Moving Multi-Part Commercial Jet Airliner */}
      <group
        ref={planeRef}
        position={[-5.2, 0.65, -8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'commercial_aircraft',
            name: 'Commercial Jet Airliner (Cockpit, Wings, Turbofans & Gear)',
            category: 'Aircraft Systems',
            status: runwayClosed ? 'warning' : 'operational',
            description: 'Widebody aircraft with composite swept wings, twin high-bypass turbofan engines, cockpit, cabin & cargo hold.',
            specifications: { Visibility: denseFog ? 'CAT-III ILS Guided' : 'Visual VFR', Gear: 'Tricycle Extended' },
          });
        }}
      >
        {/* Fuselage */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.38, 4.4, 16]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        {/* Swept Wings */}
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[5.4, 0.08, 0.95]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        {/* Twin Under-Wing Turbofans */}
        {[-1.3, 1.3].map((ex, i) => (
          <mesh key={i} position={[ex, -0.25, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.16, 0.7, 12]} />
            <meshStandardMaterial color="#3B82F6" />
          </mesh>
        ))}
        {/* Vertical Tail Stabilizer */}
        <mesh position={[0, 0.65, -1.8]}>
          <boxGeometry args={[0.1, 0.9, 0.65]} />
          <meshStandardMaterial color="#2563EB" />
        </mesh>
      </group>

      {/* Glazed Terminal Building with Cutaway Baggage Carousel */}
      <group
        position={[5.8, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'terminal_baggage',
            name: 'Terminal Concourse, Check-In & Automated Baggage Carousel',
            category: 'Terminal Logistics',
            status: baggageStopped ? 'alert' : 'operational',
            description: 'Modern glazed passenger terminal housing check-in desks, security lanes, and automated RFID luggage belts.',
            specifications: { Conveyors: baggageStopped ? 'BELT JAMMED' : '45 bags/min', Power: state.electrical.activeSource },
          });
        }}
      >
        <mesh position={[0, 2.0, 0]}>
          <boxGeometry args={[7.5, 4.0, 14]} />
          <meshStandardMaterial
            color="#BAE6FD"
            transparent
            opacity={viewMode === 'interior' ? 0.18 : 0.28}
          />
        </mesh>
        {/* Baggage Carousel Track */}
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[2.6, 0.45, 9.5]} />
          <meshStandardMaterial color={baggageStopped ? '#EF4444' : '#334155'} />
        </mesh>
        {/* Moving Suitcases */}
        <group ref={baggageRef} position={[0, 0.78, 0]}>
          {['#F59E0B', '#EF4444', '#3B82F6', '#10B981'].map((col, idx) => (
            <mesh key={idx}>
              <boxGeometry args={[0.45, 0.35, 0.55]} />
              <meshStandardMaterial color={col} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Air Traffic Control (ATC) Tower & Rotating Radar */}
      <group
        position={[-11.2, 0, -4.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'atc_tower',
            name: 'Air Traffic Control (ATC) Tower & Radar',
            category: 'Airspace Control',
            status: isFixed ? 'operational' : denseFog ? 'warning' : 'operational',
            description: 'Elevated acoustic glass control cab managing runway clearances, ILS beacons, and surface radar.',
            specifications: { ILS: denseFog || isFixed ? 'CAT-III B ACTIVE' : 'CAT-I', Backup: state.electrical.activeSource },
          });
        }}
      >
        <mesh position={[0, 3.6, 0]}>
          <cylinderGeometry args={[0.55, 0.9, 7.2, 14]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
        <mesh position={[0, 7.3, 0]}>
          <cylinderGeometry args={[1.3, 0.8, 1.1, 14]} />
          <meshStandardMaterial color="#38BDF8" transparent opacity={0.6} />
        </mesh>
        <mesh ref={radarRef} position={[0, 8.2, 0]}>
          <boxGeometry args={[1.5, 0.3, 0.14]} />
          <meshStandardMaterial color={isFixed ? '#10B981' : '#EF4444'} />
        </mesh>
      </group>

      {/* Visual Fog Layer if Dense Fog Event Active */}
      {denseFog && (
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[34, 3.0, 28]} />
          <meshBasicMaterial color="#CBD5E1" transparent opacity={0.28} />
        </mesh>
      )}

      <Text position={[5.8, 4.6, 0]} fontSize={0.44} color="#1E293B" anchorX="center">
        INTERNATIONAL AIRPORT, ATC TOWER &amp; BAGGAGE HUB
      </Text>
    </group>
  );
};

// ============================================================================
// PART 11: AUTOMOTIVE EV TWIN (Electric Car, Internals & Exploded View)
// ============================================================================
export const AutomotiveEVScene: React.FC<EVSceneProps> = ({
  state,
  reducedMotion,
  onSelectObject,
  explodedView = false,
}) => {
  const regenRingRef = useRef<THREE.Mesh>(null);
  const chargePulseRef = useRef<THREE.Mesh>(null);

  const isFixed = state.appliedSolutions.length > 0;
  const hotBattery = (state.thermal.thermalAlert || state.eventId === 'heatwave_thermal' || state.eventId === 'cooling_failure') && !isFixed;
  const chargerFault = state.eventId === 'charger_failure' && !isFixed;
  const explodeLift = explodedView ? 1.85 : 0;

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (regenRingRef.current) {
      regenRingRef.current.rotation.z += delta * 2.4;
    }
    if (chargePulseRef.current && !chargerFault) {
      chargePulseRef.current.position.x = THREE.MathUtils.lerp(3.2, 1.2, (t * 0.9) % 1);
    }
  });

  return (
    <group>
      {/* Solar-Shaded Fast Charging Canopy */}
      <mesh position={[0, 3.8 + explodeLift * 0.6, 0]} castShadow>
        <boxGeometry args={[12.5, 0.25, 6.8]} />
        <meshStandardMaterial color={isFixed ? '#1D4ED8' : '#475569'} />
      </mesh>
      {[-4.8, 4.8].map((px, i) => (
        <mesh key={i} position={[px, 1.9, 0]}>
          <cylinderGeometry args={[0.22, 0.26, 3.8, 10]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      ))}

      {/* EV Chassis Base Frame & Wheels */}
      <group position={[0, 0.55, 0]}>
        {[
          [-1.5, -0.25, 0.95],
          [1.5, -0.25, 0.95],
          [-1.5, -0.25, -0.95],
          [1.5, -0.25, -0.95],
        ].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.24, 16]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
        ))}

        {/* Underfloor 800V Lithium-Ion Battery Pack + BMS */}
        <mesh
          position={[0, -0.05, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'ev_battery_pack',
              name: 'Underfloor 800V Lithium-Ion Battery Pack & BMS',
              category: 'Energy Storage',
              status: hotBattery ? 'alert' : 'operational',
              description: 'Prismatic Li-ion cell modules with active Battery Management System (BMS) and thermal monitoring.',
              specifications: {
                'Pack Temp': `${state.thermal.indoorTempC}°C`,
                Voltage: '800V DC',
                Cooling: isFixed ? 'Liquid Chiller Active' : hotBattery ? 'THERMAL DERATE' : 'Nominal',
              },
            });
          }}
        >
          <boxGeometry args={[3.2, 0.28, 1.55]} />
          <meshStandardMaterial
            color={hotBattery ? '#EF4444' : isFixed ? '#10B981' : '#06B6D4'}
            emissive={hotBattery ? '#DC2626' : '#0891B2'}
            emissiveIntensity={0.45}
          />
        </mesh>

        {/* Front Electric Motor & Silicon-Carbide Inverter */}
        <mesh
          position={[-1.65, 0.15 + explodeLift * 0.3, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'ev_inverter_motor',
              name: 'Permanent Magnet Traction Motor & SiC Inverter',
              category: 'Electric Drivetrain',
              status: state.eventId === 'motor_malfunction' && !isFixed ? 'alert' : 'operational',
              description: 'Converts battery DC into 3-phase AC drive and recaptures braking kinetic energy via Regenerative Braking.',
              specifications: { Efficiency: '96% SiC Inverter', Regen: 'Active Deceleration Recovery' },
            });
          }}
        >
          <cylinderGeometry args={[0.32, 0.32, 0.9, 14]} />
          <meshStandardMaterial color="#F97316" />
        </mesh>

        {/* Liquid Thermal Cooling Radiator & Coolant Pipe */}
        <mesh
          position={[1.75, 0.15 + explodeLift * 0.35, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'ev_cooling_loop',
              name: 'Liquid Battery & Inverter Thermal Cooling Loop',
              category: 'Thermal Management',
              status: hotBattery ? 'alert' : 'operational',
              description: 'Glycol-water radiator and pump regulating battery cells during 350 kW DC fast charging.',
              specifications: { LoopTemp: `${state.thermal.indoorTempC}°C` },
            });
          }}
        >
          <boxGeometry args={[0.45, 0.45, 1.2]} />
          <meshStandardMaterial color={hotBattery ? '#EF4444' : '#38BDF8'} />
        </mesh>

        {/* Interior Seats & Dashboard (Lifts slightly in Exploded View) */}
        <group position={[0, 0.45 + explodeLift * 0.65, 0]}>
          <mesh position={[-0.3, 0, -0.4]}>
            <boxGeometry args={[0.55, 0.55, 0.48]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[-0.3, 0, 0.4]}>
            <boxGeometry args={[0.55, 0.55, 0.48]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[-1.05, 0.15, 0]}>
            <boxGeometry args={[0.3, 0.3, 1.3]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
        </group>

        {/* Outer Glossy Sculpted Car Body (Lifts clearly upward in Exploded View!) */}
        <group
          position={[0, 0.52 + explodeLift * 1.45, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'ev_cabin_body',
              name: 'Aerodynamic EV Unibody & Cabin Shell',
              category: 'Chassis & Aero',
              status: 'operational',
              description: 'Lightweight aluminum-composite body with 0.21 drag coefficient maximizing driving range.',
              specifications: { 'Drag Coeff': 'Cd 0.21', View: explodedView ? 'EXPLODED INSPECT' : 'Assembled' },
            });
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[4.4, 0.55, 1.85]} />
            <meshStandardMaterial color="#2563EB" transparent opacity={explodedView ? 0.55 : 0.72} metalness={0.4} roughness={0.2} />
          </mesh>
          <mesh position={[0.15, 0.45, 0]}>
            <boxGeometry args={[2.3, 0.45, 1.5]} />
            <meshStandardMaterial color="#93C5FD" transparent opacity={0.45} />
          </mesh>
        </group>
      </group>

      {/* 350kW DC Fast Charger Station & Pulsing Energy Cable */}
      <group
        position={[3.6, 0, 1.9]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'ev_fast_charger',
            name: '350kW DC Fast Charging Cabinet',
            category: 'Charging Infrastructure',
            status: chargerFault ? 'alert' : 'operational',
            description: 'High-voltage DC charging cabinet communicating directly with the vehicle BMS.',
            specifications: { Output: chargerFault ? 'GRID FAULT' : isFixed ? '350 kW (BESS Buffered)' : '350 kW' },
          });
        }}
      >
        <mesh position={[0, 1.15, 0]} castShadow>
          <boxGeometry args={[0.85, 2.3, 0.75]} />
          <meshStandardMaterial color={chargerFault ? '#EF4444' : '#4F46E5'} />
        </mesh>
      </group>
      {!chargerFault && (
        <mesh ref={chargePulseRef} position={[2.2, 0.75, 1.2]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshBasicMaterial color="#22D3EE" />
        </mesh>
      )}

      {/* Regenerative Braking Energy Ring */}
      <mesh ref={regenRingRef} position={[-1.65, 0.3, 1.15]}>
        <torusGeometry args={[0.52, 0.04, 8, 24]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.7} />
      </mesh>

      <Text position={[0, 4.7 + explodeLift * 0.6, 0]} fontSize={0.42} color="#1E293B" anchorX="center">
        800V EV LAB {explodedView ? '(EXPLODED VIEW ACTIVE)' : ''} ({state.thermal.indoorTempC}°C)
      </Text>
    </group>
  );
};

// ============================================================================
// PART 12: DATA CENTRE TWIN (42U Racks, Cold/Hot Aisles, CRAC & Animated Data Flow)
// ============================================================================
export const DataCentreScene: React.FC<SceneComponentProps> = ({
  state,
  viewMode,
  reducedMotion,
  onSelectObject,
}) => {
  const dataPacketRef = useRef<THREE.Group>(null);
  const isFixed = state.appliedSolutions.length > 0;
  const hot = state.thermal.thermalAlert && !isFixed;
  const networkCut = (state.commsCutActive || state.eventId === 'network_failure') && !isFixed;
  const powerOut = !state.mainGridAvailable && !isFixed;

  useFrame(({ clock }) => {
    if (reducedMotion || networkCut || powerOut) return;
    const t = clock.elapsedTime;
    if (dataPacketRef.current) {
      dataPacketRef.current.children.forEach((pkt, i) => {
        const prog = (((t * 0.35 + i * 0.2) % 1) + 1) % 1;
        // User Request (right) -> Router -> Server Racks -> Database -> Response
        pkt.position.x = THREE.MathUtils.lerp(11, -6.5, prog);
        pkt.position.y = 2.6 + Math.sin(t * 5 + i) * 0.08;
      });
    }
  });

  return (
    <group>
      {/* Data Hall Cutaway Enclosure + Raised Floor Grid */}
      <mesh position={[-1.5, 2.5, 0]}>
        <boxGeometry args={[16.5, 5.0, 12]} />
        <meshStandardMaterial color="#334155" transparent opacity={viewMode === 'interior' ? 0.14 : 0.24} />
      </mesh>

      {/* Cold Aisle Chilled Airflow Floor Strip */}
      <mesh position={[-1.0, 0.06, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11, 2.2]} />
        <meshBasicMaterial color={hot ? '#F59E0B' : '#38BDF8'} transparent opacity={0.55} />
      </mesh>

      {/* Rows of 42U Compute Server Racks */}
      {[-5.5, -2.5, 0.5, 3.5].map((rx, i) => (
        <group
          key={i}
          position={[rx, 0, -2.5]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'server_racks',
              name: `42U Compute Server Rack #${i + 1}`,
              category: 'Compute & Storage',
              status: hot ? 'alert' : powerOut ? 'warning' : 'operational',
              description: 'High-density blade server enclosure processing cloud requests and database queries.',
              specifications: { Temp: `${state.thermal.indoorTempC}°C`, PUE: isFixed ? '1.18 Optimal' : '1.45' },
            });
          }}
        >
          <mesh position={[0, 1.45, 0]} castShadow>
            <boxGeometry args={[1.4, 2.9, 1.6]} />
            <meshStandardMaterial
              color="#0F172A"
              emissive={hot ? '#EF4444' : powerOut ? '#F59E0B' : '#10B981'}
              emissiveIntensity={0.45}
            />
          </mesh>
        </group>
      ))}

      {/* Core Routers & Fibre-Optic Overhead Tray (Data Flow Path) */}
      <mesh
        position={[2.5, 2.6, 0.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'network_fibre',
            name: 'Core Routers & Fibre-Optic Backbone',
            category: 'Networking',
            status: networkCut ? 'alert' : 'operational',
            description: 'Animated Data Flow: User Request -> Network -> Server -> Processing -> Database -> Response.',
            specifications: { Throughput: networkCut ? 'PRIMARY CUT (0 Gbps)' : '100 Gbps Fibre Ring' },
          });
        }}
      >
        <boxGeometry args={[18, 0.14, 0.45]} />
        <meshBasicMaterial color={networkCut ? '#EF4444' : isFixed ? '#10B981' : '#22D3EE'} />
      </mesh>

      {/* Animated Glowing Data Packets Along Data Flow Corridor */}
      {!networkCut && !powerOut && (
        <group ref={dataPacketRef}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[5 - i * 3, 2.6, 0.5]}>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
          ))}
        </group>
      )}

      {/* CRAC Cooling Chillers */}
      <mesh
        position={[-11.5, 1.5, -2]}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'crac_cooling',
            name: 'CRAC Precision Cooling Chiller Yard',
            category: 'HVAC Cooling',
            status: hot ? 'alert' : 'operational',
            description: 'Chilled-water heat exchangers supplying cold-aisle plenum beneath raised floor.',
            specifications: { State: hot ? 'COOLING FAULT' : isFixed ? 'N+1 STANDBY ACTIVE' : 'Nominal' },
          });
        }}
      >
        <boxGeometry args={[2.6, 3.0, 4.4]} />
        <meshStandardMaterial color={hot ? '#EF4444' : '#22D3EE'} />
      </mesh>

      {/* UPS & Backup Diesel Generator Yard */}
      <mesh
        position={[-11.5, 1.1, 3.8]}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'ups_generators',
            name: 'Flywheel UPS & Backup Diesel Generator',
            category: 'Power Redundancy',
            status: isFixed ? 'nominal' : powerOut ? 'warning' : 'operational',
            description: 'Provides 0 ms UPS continuity and automatic generator transfer during utility outage.',
            specifications: { Source: state.electrical.activeSource },
          });
        }}
      >
        <boxGeometry args={[2.6, 2.2, 3.6]} />
        <meshStandardMaterial color={isFixed ? '#10B981' : '#64748B'} />
      </mesh>

      {/* NOC Control Desk & Biometric Security Gate */}
      <mesh position={[-4.5, 0.7, 3.5]}>
        <boxGeometry args={[3.6, 1.0, 1.0]} />
        <meshStandardMaterial color="#3B82F6" />
      </mesh>

      {/* 5G Telecom Tower / External User Request Terminal */}
      <group position={[11, 0, -1.5]}>
        <mesh position={[0, 4.8, 0]}>
          <cylinderGeometry args={[0.18, 0.48, 9.6, 8]} />
          <meshStandardMaterial color="#CBD5E1" wireframe />
        </mesh>
        <mesh position={[0, 9.5, 0]}>
          <sphereGeometry args={[0.35, 10, 10]} />
          <meshBasicMaterial color={networkCut ? '#EF4444' : '#10B981'} />
        </mesh>
      </group>

      <Text position={[0, 5.6, 0]} fontSize={0.42} color="#1E293B" anchorX="center">
        DATA CENTRE: RACKS, COLD AISLE &amp; LIVE DATA FLOW ({state.thermal.indoorTempC}°C)
      </Text>
    </group>
  );
};

// ============================================================================
// PART 13: SMART FACTORY TWIN (6-Stage Production Line, Robots, CNC, Quality & Packaging)
// ============================================================================
export const SmartFactoryScene: React.FC<SceneComponentProps> = ({
  state,
  viewMode,
  reducedMotion,
  onSelectObject,
}) => {
  const robotArmRef = useRef<THREE.Group>(null);
  const weldRobotRef = useRef<THREE.Group>(null);
  const productsRef = useRef<THREE.Group>(null);
  const forkliftRef = useRef<THREE.Mesh>(null);

  const isFixed = state.appliedSolutions.length > 0;
  const hot = state.thermal.thermalAlert && !isFixed;
  const conveyorStopped = (state.eventId === 'conveyor_failure' || !state.mainGridAvailable) && !isFixed;
  const robotPaused = state.eventId === 'robot_malfunction' && !isFixed;

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (robotArmRef.current && !robotPaused && !conveyorStopped) {
      robotArmRef.current.rotation.y = Math.sin(t * 2.2) * 0.75;
    }
    if (weldRobotRef.current && !robotPaused && !conveyorStopped) {
      weldRobotRef.current.rotation.z = Math.sin(t * 3.0) * 0.35;
    }
    if (productsRef.current && !conveyorStopped) {
      productsRef.current.children.forEach((box, idx) => {
        const prog = (((t * 0.18 + idx * 0.16) % 1) + 1) % 1;
        // Raw Material (-7.5) -> CNC -> Assembly -> Quality -> Packaging -> Finished (+6.5)
        box.position.x = THREE.MathUtils.lerp(-7.5, 6.5, prog);
      });
    }
    if (forkliftRef.current && !conveyorStopped) {
      forkliftRef.current.position.z = 3.2 + Math.sin(t * 0.9) * 2.5;
    }
  });

  return (
    <group>
      {/* Translucent Structural Steel Factory Hall */}
      <mesh position={[0, 2.7, 0]}>
        <boxGeometry args={[21, 5.4, 14]} />
        <meshStandardMaterial color="#E2E8F0" transparent opacity={viewMode === 'interior' ? 0.14 : 0.24} />
      </mesh>

      {/* Automated Multi-Stage Conveyor Belt Line */}
      <mesh
        position={[-0.5, 0.45, 0]}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'conveyor_line',
            name: '6-Stage Automated Conveyor Production Line',
            category: 'Material Transport',
            status: conveyorStopped ? 'alert' : 'operational',
            description: 'Moves workpieces cleanly through Raw Material -> Processing -> Assembly -> Quality Inspection -> Packaging -> Finished Product.',
            specifications: { State: conveyorStopped ? 'JAM / POWER E-STOP' : 'Running 1.8 m/s' },
          });
        }}
      >
        <boxGeometry args={[15.5, 0.6, 1.4]} />
        <meshStandardMaterial color={conveyorStopped ? '#EF4444' : '#334155'} />
      </mesh>

      {/* Moving Workpieces / Products Along Production Line */}
      <group ref={productsRef}>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} position={[-6 + i * 2.2, 0.95, 0]}>
            <boxGeometry args={[0.55, 0.4, 0.55]} />
            <meshStandardMaterial color={i >= 4 ? '#10B981' : i >= 2 ? '#3B82F6' : '#F59E0B'} />
          </mesh>
        ))}
      </group>

      {/* Stage 2: CNC Machine & Hydraulic Press */}
      <mesh
        position={[-4.5, 1.4, -2.4]}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'cnc_hydraulic',
            name: 'CNC Machining Center & Hydraulic Press',
            category: 'Precision Forming',
            status: hot ? 'alert' : 'operational',
            description: 'High-RPM liquid-cooled CNC milling spindle and hydraulic forming press.',
            specifications: { 'Spindle Temp': `${state.thermal.indoorTempC}°C`, Coolant: isFixed ? 'N+1 CHILLER ON' : 'Standard' },
          });
        }}
      >
        <boxGeometry args={[3.2, 2.8, 2.4]} />
        <meshStandardMaterial color={hot ? '#EF4444' : isFixed ? '#10B981' : '#475569'} />
      </mesh>

      {/* Stage 3: Articulating 6-Axis Assembly & Welding Robots */}
      <group
        ref={robotArmRef}
        position={[-1.0, 0.75, 2.1]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'robotic_arms',
            name: '6-Axis Robotic Assembly & Welding Arms',
            category: 'Industrial Robotics',
            status: robotPaused ? 'alert' : 'operational',
            description: 'Articulating servo arms executing precision assembly and spot welding.',
            specifications: { State: robotPaused ? 'ENCODER HOLD' : 'Active 6-DOF Sync' },
          });
        }}
      >
        <mesh position={[0, 0.8, 0]}>
          <boxGeometry args={[0.45, 1.6, 0.45]} />
          <meshStandardMaterial color={robotPaused ? '#EF4444' : '#F59E0B'} />
        </mesh>
        <mesh ref={weldRobotRef} position={[0, 1.6, -0.6]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[0.25, 0.25, 1.4]} />
          <meshStandardMaterial color="#EA580C" />
        </mesh>
      </group>

      {/* Stage 4 & 5: Optical Quality Inspection Laser Gate + Packaging Station */}
      <group
        position={[3.8, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'quality_packaging',
            name: 'Optical Quality Inspection Laser & Packaging Machine',
            category: 'QA & Dispatch',
            status: state.eventId === 'quality_failure' && !isFixed ? 'warning' : 'operational',
            description: 'Vision cameras inspect tolerances before automated carton packaging.',
            specifications: { QA: 'Laser Profilometer Active' },
          });
        }}
      >
        <mesh position={[-1.0, 1.2, 0]}>
          <boxGeometry args={[0.4, 1.8, 2.0]} />
          <meshStandardMaterial color="#38BDF8" transparent opacity={0.65} />
        </mesh>
        <mesh position={[2.2, 1.2, 0]}>
          <boxGeometry args={[2.2, 1.8, 2.2]} />
          <meshStandardMaterial color="#6366F1" />
        </mesh>
      </group>

      {/* Finished Product High-Bay Storage Racks & Moving Forklift */}
      <mesh position={[7.8, 1.8, -2.5]} castShadow>
        <boxGeometry args={[3.5, 3.6, 2.6]} />
        <meshStandardMaterial color="#D97706" />
      </mesh>
      <mesh ref={forkliftRef} position={[7.5, 0.55, 3.2]} castShadow>
        <boxGeometry args={[1.3, 0.9, 1.8]} />
        <meshStandardMaterial color="#FACC15" />
      </mesh>

      <Text position={[0, 5.8, 0]} fontSize={0.42} color="#1E293B" anchorX="center">
        SMART FACTORY: CNC, 6-AXIS ROBOTS &amp; PRODUCTION LINE ({state.thermal.indoorTempC}°C)
      </Text>
    </group>
  );
};
