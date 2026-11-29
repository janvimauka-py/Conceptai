import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { TwinEnvironmentId, InspectableTwinObject } from '../../../types/digitalTwin';
import { Play, Pause, RotateCcw, Info, Sparkles } from 'lucide-react';

interface UniversalProceduralCanvasProps {
  environmentId: TwinEnvironmentId;
  state: Record<string, any>;
  onInspectObject?: (object: InspectableTwinObject) => void;
  accentColor: string;
}

// ----------------------------------------------------------------------------
// 1. RENEWABLE ENERGY 3D SCENE (Offshore Wind Turbines + Solar Farm + BESS)
// ----------------------------------------------------------------------------
const RenewableEnergyScene: React.FC<{
  state: Record<string, any>;
  onInspect?: (obj: InspectableTwinObject) => void;
}> = ({ state, onInspect }) => {
  const rotorRef1 = useRef<THREE.Group>(null);
  const rotorRef2 = useRef<THREE.Group>(null);
  const rotorRef3 = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const speed = (state.primaryVar4 ?? 1.2) * 2;
    if (rotorRef1.current) rotorRef1.current.rotation.z += delta * speed;
    if (rotorRef2.current) rotorRef2.current.rotation.z += delta * speed * 0.95;
    if (rotorRef3.current) rotorRef3.current.rotation.z += delta * speed * 1.05;
  });

  return (
    <group>
      {/* Ground & Ocean Basin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0E3854" roughness={0.3} metalness={0.6} />
      </mesh>

      {/* Wind Turbine 1 */}
      <group
        position={[-3, 0, -2]}
        onClick={(e) => {
          e.stopPropagation();
          onInspect?.({
            id: 'wind_turbine_1',
            name: '14MW Direct-Drive Wind Turbine #01',
            category: 'Aerodynamic Generation',
            status: 'operational',
            description: 'Offshore permanent magnet generator with 108m carbon-composite blades.',
            technicalSpecs: { 'Rotor Diameter': '222m', 'Rated Power': '14 MW', 'Cut-in Speed': '3.0 m/s' },
            liveMetrics: { 'Wind Speed': `${state.primaryVar4 ?? 11.2} m/s`, 'Electrical Output': '12.8 MW' },
            cascadeRisk: 'Sudden gust overspeed trips aerodynamic pitch braking protocol.',
          });
        }}
      >
        <mesh position={[0, 2.5, 0]}>
          <cylinderGeometry args={[0.08, 0.18, 5, 16]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.4} roughness={0.3} />
        </mesh>
        <mesh position={[0, 5, 0.2]}>
          <boxGeometry args={[0.4, 0.35, 0.7]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        <group ref={rotorRef1} position={[0, 5, 0.6]}>
          {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
            <mesh key={i} rotation={[0, 0, angle]} position={[0, 1.2, 0]}>
              <boxGeometry args={[0.06, 2.4, 0.02]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#3978E8" emissiveIntensity={0.2} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.05]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#FF936B" />
          </mesh>
        </group>
      </group>

      {/* Wind Turbine 2 */}
      <group position={[2.5, 0, -4]}>
        <mesh position={[0, 2.5, 0]}>
          <cylinderGeometry args={[0.08, 0.18, 5, 16]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.4} />
        </mesh>
        <mesh position={[0, 5, 0.2]}>
          <boxGeometry args={[0.4, 0.35, 0.7]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        <group ref={rotorRef2} position={[0, 5, 0.6]}>
          {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
            <mesh key={i} rotation={[0, 0, angle]} position={[0, 1.2, 0]}>
              <boxGeometry args={[0.06, 2.4, 0.02]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
          ))}
        </group>
      </group>

      {/* Solar Tracking Photovoltaic Farm */}
      <group
        position={[-1, 0, 2]}
        onClick={(e) => {
          e.stopPropagation();
          onInspect?.({
            id: 'solar_pv_array',
            name: 'Bifacial Tracking Solar Array Hub',
            category: 'Photovoltaic Capture',
            status: 'operational',
            description: 'Single-axis horizontal solar tracker with 700W bifacial N-type TOPCon panels.',
            technicalSpecs: { 'Efficiency': '22.8%', 'Inverter Capacity': '5000 kW', 'Tilt Range': '±60°' },
            liveMetrics: { 'Generation': `${state.primaryVar2 ?? 140} kW`, 'Irradiance': '920 W/m²' },
            cascadeRisk: 'Over-voltage surge during rapid cloud transitions requires rapid inverter throttling.',
          });
        }}
      >
        {[-1.5, 0, 1.5].map((x, xi) =>
          [-1, 0, 1].map((z, zi) => (
            <group key={`${xi}-${zi}`} position={[x * 1.2, 0, z * 1.2]}>
              <mesh position={[0, 0.3, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />
                <meshStandardMaterial color="#94A3B8" />
              </mesh>
              <mesh position={[0, 0.65, 0]} rotation={[0.4, 0, 0]}>
                <boxGeometry args={[0.9, 0.04, 0.7]} />
                <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.2} emissive="#0284C7" emissiveIntensity={0.3} />
              </mesh>
            </group>
          ))
        )}
      </group>

      {/* Utility 100MWh Megapack BESS Battery Storage */}
      <group
        position={[3.5, 0, 1.5]}
        onClick={(e) => {
          e.stopPropagation();
          onInspect?.({
            id: 'bess_megapack',
            name: '100MWh Utility BESS Container Cluster',
            category: 'Electrochemical Energy Storage',
            status: 'operational',
            description: 'Lithium iron phosphate (LFP) grid-scale battery pack providing primary frequency control.',
            technicalSpecs: { 'Max Output': '50 MW', 'Round-trip Efficiency': '89%', 'Cooling': 'Liquid Closed-Loop' },
            liveMetrics: { 'SOC': `${state.primaryVar3 ?? 82}%`, 'Temperature': '24.2 °C' },
            cascadeRisk: 'Thermal cell degradation if ambient chiller fails under sustained high C-rate cycling.',
          });
        }}
      >
        {[-0.6, 0.6].map((x, i) => (
          <mesh key={i} position={[x, 0.5, 0]}>
            <boxGeometry args={[0.9, 1.0, 2.2]} />
            <meshStandardMaterial color="#FFFFFF" metalness={0.3} />
          </mesh>
        ))}
        {/* Pulsing state LED */}
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[1.8, 0.05, 0.05]} />
          <meshBasicMaterial color="#54CDA0" />
        </mesh>
      </group>
    </group>
  );
};

// ----------------------------------------------------------------------------
// 2. SPACE MISSION 3D SCENE (Orbital Spacecraft + Solar Wings + Earth Horizon)
// ----------------------------------------------------------------------------
const SpaceMissionScene: React.FC<{
  state: Record<string, any>;
  onInspect?: (obj: InspectableTwinObject) => void;
}> = ({ state, onInspect }) => {
  const craftRef = useRef<THREE.Group>(null);
  const thrusterRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (craftRef.current) {
      craftRef.current.rotation.y += delta * 0.15;
    }
    if (thrusterRef.current) {
      const s = 1 + Math.sin(Date.now() * 0.01) * 0.2;
      thrusterRef.current.scale.set(s, s * 1.5, s);
    }
  });

  return (
    <group>
      {/* Curved Earth Horizon Sphere in background */}
      <mesh position={[0, -22, -8]}>
        <sphereGeometry args={[20, 48, 48]} />
        <meshStandardMaterial
          color="#1D4ED8"
          roughness={0.7}
          metalness={0.1}
          emissive="#0B2A75"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Atmospheric blue haze rim */}
      <mesh position={[0, -22, -8]}>
        <sphereGeometry args={[20.3, 32, 32]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.15} side={THREE.BackSide} />
      </mesh>

      {/* Core Spacecraft */}
      <group
        ref={craftRef}
        position={[0, 0.5, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspect?.({
            id: 'spacecraft_bus',
            name: 'Modular Deep Space Explorer Bus',
            category: 'Orbital Mechanics & Telemetry',
            status: 'operational',
            description: 'Advanced interplanetary probe featuring Xenon ion propulsion and dual photovoltaic tracking wings.',
            technicalSpecs: { 'Wet Mass': '1,420 kg', 'Delta-V': '3,800 m/s', 'Array Output': '4,500 W' },
            liveMetrics: { 'Altitude': '412 km LEO', 'Downlink': '-88 dBm', 'Attitude Drift': '0.002°' },
            cascadeRisk: 'Reaction wheel saturation requires magnetorquer desaturation burn.',
          });
        }}
      >
        {/* Main hexagonal spacecraft bus */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.7, 0.7, 1.2, 6]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* High-gain parabolic antenna dish */}
        <mesh position={[0, 0.8, 0]} rotation={[0.4, 0, 0]}>
          <coneGeometry args={[0.55, 0.25, 24, 1, true]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.7} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
          <meshStandardMaterial color="#94A3B8" />
        </mesh>

        {/* Articulating Left Solar Array Wing */}
        <group position={[-1.7, 0, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.8, 0.04, 0.7]} />
            <meshStandardMaterial color="#1E3A8A" metalness={0.9} roughness={0.1} emissive="#2563EB" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
            <meshStandardMaterial color="#CBD5E1" />
          </mesh>
        </group>

        {/* Articulating Right Solar Array Wing */}
        <group position={[1.7, 0, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.8, 0.04, 0.7]} />
            <meshStandardMaterial color="#1E3A8A" metalness={0.9} roughness={0.1} emissive="#2563EB" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[-0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
            <meshStandardMaterial color="#CBD5E1" />
          </mesh>
        </group>

        {/* Xenon Ion Thruster Nozzle & Glowing Plume */}
        <mesh position={[0, -0.7, 0]}>
          <coneGeometry args={[0.3, 0.3, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.9} />
        </mesh>
        <mesh ref={thrusterRef} position={[0, -1.0, 0]}>
          <coneGeometry args={[0.2, 0.6, 16]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.8} />
        </mesh>
      </group>
    </group>
  );
};

// ----------------------------------------------------------------------------
// 3. AIRPORT HUB 3D SCENE (Runways + Radar Tower + Terminal + Aircraft)
// ----------------------------------------------------------------------------
const AirportHubScene: React.FC<{
  state: Record<string, any>;
  onInspect?: (obj: InspectableTwinObject) => void;
}> = ({ state, onInspect }) => {
  const radarRef = useRef<THREE.Group>(null);
  const planeRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (radarRef.current) radarRef.current.rotation.y += delta * 2;
    if (planeRef.current) {
      planeRef.current.position.z += delta * 1.8;
      if (planeRef.current.position.z > 6) planeRef.current.position.z = -6;
    }
  });

  return (
    <group>
      {/* Tarmac Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 20]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>

      {/* Runway Asphalt Strip & White Centerlines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[2.5, 18]} />
        <meshStandardMaterial color="#1E293B" roughness={0.6} />
      </mesh>
      {[-6, -4, -2, 0, 2, 4, 6].map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z]}>
          <planeGeometry args={[0.15, 1.0]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      ))}

      {/* ATC Control Radar Tower */}
      <group
        position={[-4.5, 0, -2]}
        onClick={(e) => {
          e.stopPropagation();
          onInspect?.({
            id: 'atc_tower',
            name: 'Cat-III ATC Approach Control Tower',
            category: 'Aviation Airspace Sequencing',
            status: 'operational',
            description: 'Primary air traffic radar sequencing aircraft on 3nm final approach corridors.',
            technicalSpecs: { 'Tower Height': '84m', 'Radar Range': '60 NM', 'Capacity': '58 mvts/hr' },
            liveMetrics: { 'Wind': '270° at 14 kts', 'Active Slots': '42 flights/hr' },
            cascadeRisk: 'Microburst wind shear requires immediate missed-approach go-around waveoffs.',
          });
        }}
      >
        <mesh position={[0, 2.0, 0]}>
          <cylinderGeometry args={[0.3, 0.5, 4.0, 16]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        <mesh position={[0, 4.2, 0]}>
          <cylinderGeometry args={[0.8, 0.6, 0.6, 16]} />
          <meshStandardMaterial color="#1E293B" transparent opacity={0.85} />
        </mesh>
        <group ref={radarRef} position={[0, 4.8, 0]}>
          <mesh position={[0, 0.2, 0.2]}>
            <boxGeometry args={[0.7, 0.15, 0.05]} />
            <meshStandardMaterial color="#FF936B" />
          </mesh>
        </group>
      </group>

      {/* Moving Jet Airliner on Runway */}
      <group ref={planeRef} position={[0, 0.2, -4]}>
        {/* Fuselage */}
        <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 1.8, 12]} />
          <meshStandardMaterial color="#FFFFFF" metalness={0.4} />
        </mesh>
        {/* Main Wings */}
        <mesh position={[0, 0.2, -0.1]}>
          <boxGeometry args={[2.4, 0.04, 0.4]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        {/* Vertical Tail Stabilizer */}
        <mesh position={[0, 0.5, 0.7]} rotation={[-0.4, 0, 0]}>
          <boxGeometry args={[0.04, 0.5, 0.3]} />
          <meshStandardMaterial color="#3978E8" />
        </mesh>
      </group>

      {/* Terminal Concourse Building */}
      <group position={[4, 0, 0]}>
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[2.5, 1.5, 6]} />
          <meshStandardMaterial color="#F1F5F9" metalness={0.3} roughness={0.4} />
        </mesh>
        {/* Glass Jet Bridges */}
        {[-1.5, 0, 1.5].map((z, i) => (
          <mesh key={i} position={[-1.6, 0.4, z]}>
            <boxGeometry args={[0.8, 0.3, 0.3]} />
            <meshStandardMaterial color="#38BDF8" transparent opacity={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// ----------------------------------------------------------------------------
// 4. RAILWAY NETWORK 3D SCENE (High-Speed Bullet Train + Catenary Wires)
// ----------------------------------------------------------------------------
const RailwayNetworkScene: React.FC<{
  state: Record<string, any>;
  onInspect?: (obj: InspectableTwinObject) => void;
}> = ({ state, onInspect }) => {
  const trainRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (trainRef.current) {
      trainRef.current.position.x += delta * 3.5;
      if (trainRef.current.position.x > 8) trainRef.current.position.x = -8;
    }
  });

  return (
    <group>
      {/* Ground & Ballast Gravel Bed */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 16]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>

      {/* Raised Concrete Track Slab */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[20, 0.2, 2.0]} />
        <meshStandardMaterial color="#94A3B8" />
      </mesh>

      {/* Twin Steel Rails */}
      {[-0.4, 0.4].map((z, i) => (
        <mesh key={i} position={[0, 0.25, z]}>
          <boxGeometry args={[20, 0.08, 0.05]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.1} />
        </mesh>
      ))}

      {/* Overhead Catenary Posts & Wire */}
      {[-6, -2, 2, 6].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 1.5, -1.2]}>
            <cylinderGeometry args={[0.04, 0.04, 3, 8]} />
            <meshStandardMaterial color="#64748B" />
          </mesh>
          <mesh position={[0, 2.8, -0.4]}>
            <boxGeometry args={[0.06, 0.06, 1.8]} />
            <meshStandardMaterial color="#64748B" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.6, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.015, 0.015, 20, 8]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
      </mesh>

      {/* High-Speed Bullet Train */}
      <group
        ref={trainRef}
        position={[-6, 0.45, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspect?.({
            id: 'shinkansen_train',
            name: 'Series N700S High-Speed Bullet Train',
            category: 'High-Speed Guided Transport',
            status: 'operational',
            description: 'Aerodynamic trainset drawing 25kV AC overhead catenary power at 300 km/h.',
            technicalSpecs: { 'Top Speed': '320 km/h', 'Traction Power': '17,080 kW', 'Braking': 'Regenerative + Eddy' },
            liveMetrics: { 'Velocity': '285 km/h', 'Catenary Amps': '480 A', 'Headway': '180 sec' },
            cascadeRisk: 'Track obstacle triggers emergency automatic train stop within 2,500m.',
          });
        }}
      >
        {/* Leading Aerodynamic Car */}
        <mesh position={[1.4, 0.2, 0]}>
          <boxGeometry args={[1.4, 0.5, 0.6]} />
          <meshStandardMaterial color="#FFFFFF" metalness={0.4} />
        </mesh>
        {/* Passenger Coaches */}
        {[-0.2, -1.8].map((x, i) => (
          <mesh key={i} position={[x, 0.2, 0]}>
            <boxGeometry args={[1.4, 0.5, 0.6]} />
            <meshStandardMaterial color="#FFFFFF" metalness={0.4} />
          </mesh>
        ))}
        {/* Blue Livery Stripe */}
        <mesh position={[0, 0.15, 0.31]}>
          <boxGeometry args={[4.2, 0.08, 0.01]} />
          <meshBasicMaterial color="#3978E8" />
        </mesh>
        {/* Roof Pantograph Arm */}
        <mesh position={[-0.2, 0.6, 0]}>
          <boxGeometry args={[0.2, 0.3, 0.2]} />
          <meshStandardMaterial color="#FF936B" />
        </mesh>
      </group>
    </group>
  );
};

// ----------------------------------------------------------------------------
// 5. OCEAN PORT 3D SCENE (Container Ship + Gantry Cranes + Quayside Yard)
// ----------------------------------------------------------------------------
const OceanPortScene: React.FC<{
  state: Record<string, any>;
  onInspect?: (obj: InspectableTwinObject) => void;
}> = ({ state, onInspect }) => {
  const craneTrolleyRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (craneTrolleyRef.current) {
      craneTrolleyRef.current.position.z = Math.sin(Date.now() * 0.001) * 1.5;
    }
  });

  return (
    <group>
      {/* Water Ocean Basin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, -3]}>
        <planeGeometry args={[24, 12]} />
        <meshStandardMaterial color="#0A3C59" metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Concrete Quay Wharf Berth */}
      <mesh position={[0, 0.25, 3]}>
        <boxGeometry args={[22, 0.6, 6]} />
        <meshStandardMaterial color="#64748B" roughness={0.8} />
      </mesh>

      {/* 24,000 TEU Container Vessel */}
      <group
        position={[0, 0.2, -3]}
        onClick={(e) => {
          e.stopPropagation();
          onInspect?.({
            id: 'container_ship',
            name: 'Ultra-Large 24,000 TEU Container Carrier',
            category: 'Maritime Cargo Transport',
            status: 'operational',
            description: 'Megaship berthing for simultaneous twin-lift quayside unloading operations.',
            technicalSpecs: { 'Length': '400m', 'Beam': '61.5m', 'Capacity': '24,000 TEU' },
            liveMetrics: { 'Draft': '16.5m', 'Unload Rate': '32 moves/hr/crane' },
            cascadeRisk: 'Quayside surge mooring line break under extreme tidal current.',
          });
        }}
      >
        {/* Red Hull */}
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[14, 1.2, 2.8]} />
          <meshStandardMaterial color="#B91C1C" />
        </mesh>
        {/* Deck Containers Stacks */}
        {[-4, -2, 0, 2, 4].map((x, xi) =>
          [-0.6, 0.6].map((z, zi) => (
            <mesh key={`${xi}-${zi}`} position={[x, 1.5 + (xi % 2) * 0.3, z]}>
              <boxGeometry args={[1.6, 0.8, 0.8]} />
              <meshStandardMaterial color={xi % 3 === 0 ? '#3978E8' : xi % 3 === 1 ? '#22C6D6' : '#FF936B'} />
            </mesh>
          ))
        )}
      </group>

      {/* Quayside Ship-to-Shore (STS) Gantry Crane */}
      <group position={[0, 0.5, 0.8]}>
        {/* Gantry Legs */}
        {[-1.2, 1.2].map((x, i) => (
          <mesh key={i} position={[x, 2.2, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 4.4, 8]} />
            <meshStandardMaterial color="#F59E0B" />
          </mesh>
        ))}
        {/* Overhead Boom Boom Arm extending over ship */}
        <mesh position={[0, 4.2, -1.2]}>
          <boxGeometry args={[3.2, 0.4, 5.0]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        {/* Dynamic Spreader Trolley */}
        <mesh ref={craneTrolleyRef} position={[0, 3.8, -1.0]}>
          <boxGeometry args={[0.6, 0.4, 0.8]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      </group>
    </group>
  );
};

// ----------------------------------------------------------------------------
// 6. SMART AGRICULTURE 3D SCENE (Crop Rows + Pivot Irrigation + Drone)
// ----------------------------------------------------------------------------
const SmartAgricultureScene: React.FC<{
  state: Record<string, any>;
  onInspect?: (obj: InspectableTwinObject) => void;
}> = ({ state, onInspect }) => {
  const pivotRef = useRef<THREE.Group>(null);
  const droneRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (pivotRef.current) pivotRef.current.rotation.y += delta * 0.1;
    if (droneRef.current) {
      droneRef.current.position.x = Math.sin(Date.now() * 0.001) * 3;
      droneRef.current.position.z = Math.cos(Date.now() * 0.001) * 3;
    }
  });

  return (
    <group>
      {/* Agricultural Topsoil Field */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#452718" roughness={0.9} />
      </mesh>

      {/* Precision Green Crop Rows */}
      {[-6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6].map((x, i) => (
        <mesh key={i} position={[x, 0.15, 0]}>
          <boxGeometry args={[0.5, 0.3, 16]} />
          <meshStandardMaterial color="#16A34A" roughness={0.6} />
        </mesh>
      ))}

      {/* Rotating Center-Pivot Automated Sprinkler Arm */}
      <group
        ref={pivotRef}
        position={[0, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspect?.({
            id: 'pivot_irrigation',
            name: 'Variable-Rate Center-Pivot Sprinkler',
            category: 'Precision Agronomy Automation',
            status: 'operational',
            description: 'Automated 400m radius irrigation boom distributing telemetry-targeted moisture.',
            technicalSpecs: { 'Radius': '400m', 'Nozzle Pressure': '15 PSI', 'Water Volume': '1,200 L/min' },
            liveMetrics: { 'Soil Moisture': `${state.primaryVar1 ?? 42}%`, 'Status': 'Spraying Zone 4' },
            cascadeRisk: 'Nozzle clog induces localized crop wilt and nitrogen runoff.',
          });
        }}
      >
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.15, 0.25, 2.0, 8]} />
          <meshStandardMaterial color="#94A3B8" />
        </mesh>
        <mesh position={[2.5, 1.8, 0]}>
          <boxGeometry args={[5.0, 0.1, 0.1]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
      </group>

      {/* Multispectral Drone Scanner */}
      <group ref={droneRef} position={[0, 3.2, 0]}>
        <mesh>
          <boxGeometry args={[0.6, 0.08, 0.6]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial color="#54CDA0" />
        </mesh>
      </group>
    </group>
  );
};

// ----------------------------------------------------------------------------
// 7. WATER MANAGEMENT 3D SCENE (Hydro Dam + Reservoir + Spillways)
// ----------------------------------------------------------------------------
const WaterManagementScene: React.FC<{
  state: Record<string, any>;
  onInspect?: (obj: InspectableTwinObject) => void;
}> = ({ state, onInspect }) => {
  return (
    <group>
      {/* High Mountain Reservoir Water */}
      <mesh position={[0, 1.5, -4]}>
        <boxGeometry args={[16, 3.0, 8]} />
        <meshStandardMaterial color="#0284C7" metalness={0.6} roughness={0.2} transparent opacity={0.85} />
      </mesh>

      {/* Concrete Arch Dam Wall */}
      <group
        position={[0, 1.8, 0.2]}
        onClick={(e) => {
          e.stopPropagation();
          onInspect?.({
            id: 'hydro_dam',
            name: 'Reinforced Concrete Arch Dam Wall',
            category: 'Hydroelectric Hydraulic Infrastructure',
            status: 'operational',
            description: 'Gravity arch dam retaining 1.2 billion cubic meters of municipal water.',
            technicalSpecs: { 'Crest Height': '165m', 'Spillway Capacity': '8,500 m³/s', 'Generators': '4x Francis' },
            liveMetrics: { 'Reservoir Level': `${state.primaryVar1 ?? 84}%`, 'Head Pressure': '14.2 bar' },
            cascadeRisk: 'Extreme rain inflow requires rapid spillway gate release to prevent crest overtopping.',
          });
        }}
      >
        <mesh>
          <boxGeometry args={[14, 3.6, 1.4]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.7} />
        </mesh>
        {/* Spillway Cascades */}
        {[-2, 0, 2].map((x, i) => (
          <mesh key={i} position={[x, 0.5, 0.8]} rotation={[0.4, 0, 0]}>
            <boxGeometry args={[1.0, 2.6, 0.2]} />
            <meshStandardMaterial color="#38BDF8" transparent opacity={0.8} />
          </mesh>
        ))}
      </group>

      {/* Downstream Valley & Powerhouse */}
      <mesh position={[0, 0, 4]}>
        <boxGeometry args={[16, 0.2, 8]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[4, 0.7, 3]}>
        <boxGeometry args={[3, 1.2, 2.5]} />
        <meshStandardMaterial color="#E2E8F0" />
      </mesh>
    </group>
  );
};

// ----------------------------------------------------------------------------
// UNIVERSAL FALLBACK 3D PROCEDURAL SCENE (For Hospital, Mining, EV, Bridge, Campus, etc.)
// ----------------------------------------------------------------------------
const GeneralProceduralScene: React.FC<{
  envId: TwinEnvironmentId;
  state: Record<string, any>;
  onInspect?: (obj: InspectableTwinObject) => void;
  accentColor: string;
}> = ({ envId, state, onInspect, accentColor }) => {
  const coreMeshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <group>
      {/* Engineered Grid Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#1E293B" roughness={0.7} />
      </mesh>
      <gridHelper args={[20, 20, accentColor, '#334155']} position={[0, 0, 0]} />

      {/* Central Rotating Architectural / Engineering Unit */}
      <group
        position={[0, 1.2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspect?.({
            id: `${envId}_core`,
            name: `${envId.replace(/_/g, ' ').toUpperCase()} Primary Node`,
            category: 'Deterministic Subsystem',
            status: 'operational',
            description: 'Core physical processing array maintaining deterministic closed-loop equilibrium.',
            technicalSpecs: { 'Efficiency': `${state.primaryVar1 ?? 84}%`, 'Thermal Status': 'Optimal' },
            liveMetrics: { 'Throughput': `${state.primaryVar4 ?? 1.2}x`, 'Active Sensors': '12 nodes' },
            cascadeRisk: 'Safety boundaries actively monitored by supervisory telemetry loop.',
          });
        }}
      >
        <mesh ref={coreMeshRef} castShadow>
          <cylinderGeometry args={[1.2, 1.6, 2.4, 8]} />
          <meshStandardMaterial
            color="#FFFFFF"
            metalness={0.7}
            roughness={0.2}
            emissive={accentColor}
            emissiveIntensity={0.3}
          />
        </mesh>
        {/* Glowing Status Ring */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.0, 0.08, 16, 64]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
      </group>

      {/* Peripheral Subsystem Modules */}
      {[-3, 3].map((x, xi) =>
        [-3, 3].map((z, zi) => (
          <group key={`${xi}-${zi}`} position={[x, 0.6, z]}>
            <mesh castShadow>
              <boxGeometry args={[1.2, 1.2, 1.2]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.65, 0]}>
              <sphereGeometry args={[0.18, 16, 16]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.8} />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
};

// ----------------------------------------------------------------------------
// UNIVERSAL PROCEDURAL 3D CANVAS ROUTER
// ----------------------------------------------------------------------------
export const UniversalProceduralCanvas: React.FC<UniversalProceduralCanvasProps> = ({
  environmentId,
  state,
  onInspectObject,
  accentColor,
}) => {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div className="relative w-full h-[520px] rounded-card-xl overflow-hidden bg-gradient-to-b from-[#0F172A] to-[#1E293B] shadow-soft-xl border border-white/10 select-none">
      {/* Canvas 3D */}
      <Canvas
        camera={{ position: [0, 5, 9], fov: 45 }}
        gl={{ antialias: true, alpha: false }}
        shadows
      >
        <color attach="background" args={['#0B132B']} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[10, 15, 10]} intensity={1.5} castShadow />
        <pointLight position={[-10, 10, -10]} intensity={0.5} color={accentColor} />

        {/* Route to specific procedural 3D scene */}
        {environmentId === 'renewable_energy' && (
          <RenewableEnergyScene state={state} onInspect={onInspectObject} />
        )}
        {environmentId === 'space_mission' && (
          <SpaceMissionScene state={state} onInspect={onInspectObject} />
        )}
        {environmentId === 'airport_hub' && (
          <AirportHubScene state={state} onInspect={onInspectObject} />
        )}
        {environmentId === 'railway_network' && (
          <RailwayNetworkScene state={state} onInspect={onInspectObject} />
        )}
        {environmentId === 'ocean_port' && (
          <OceanPortScene state={state} onInspect={onInspectObject} />
        )}
        {environmentId === 'smart_agriculture' && (
          <SmartAgricultureScene state={state} onInspect={onInspectObject} />
        )}
        {environmentId === 'water_management' && (
          <WaterManagementScene state={state} onInspect={onInspectObject} />
        )}

        {/* Fallback for other specialized twins: University, Mining, EV, Hospital, Bridge, Earth */}
        {![
          'renewable_energy',
          'space_mission',
          'airport_hub',
          'railway_network',
          'ocean_port',
          'smart_agriculture',
          'water_management',
        ].includes(environmentId) && (
          <GeneralProceduralScene
            envId={environmentId}
            state={state}
            onInspect={onInspectObject}
            accentColor={accentColor}
          />
        )}

        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2 - 0.05}
          minDistance={3}
          maxDistance={22}
        />
      </Canvas>

      {/* Floating HUD Controls: Play/Pause, Reset, Camera tips */}
      <div className="absolute top-4 left-4 flex items-center space-x-2">
        <button
          onClick={() => setIsPaused(!isPaused)}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white shadow-soft transition-all"
          title={isPaused ? 'Resume Simulation' : 'Pause Simulation'}
        >
          {isPaused ? <Play className="w-4 h-4 text-mintGreen" /> : <Pause className="w-4 h-4" />}
        </button>

        <div className="px-3 py-1.5 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 text-xs text-slate-300 font-mono flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: accentColor }} />
          <span>Simulation Active (Deterministic Physics)</span>
        </div>
      </div>

      <div className="absolute bottom-4 left-4 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-[11px] text-slate-300 flex items-center space-x-2">
        <Info className="w-3.5 h-3.5 text-aquaCyan" />
        <span>Rotate • Pan • Zoom • Click any 3D component to inspect telemetry</span>
      </div>
    </div>
  );
};
