import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { SmartCityState, InspectableTwinObject } from '../../../types/digitalTwin';

interface CityTransportNetworkProps {
  state: SmartCityState;
  onSelectObject: (obj: InspectableTwinObject) => void;
}

// Multi-part realistic moving vehicle with cabin, wheels & headlights
const DetailedVehicle: React.FC<{
  initialPos: number;
  laneCoord: number;
  elevation: number;
  axis: 'x' | 'z';
  speed: number;
  color: string;
  isBus?: boolean;
  isNight: boolean;
}> = ({ initialPos, laneCoord, elevation, axis, speed, color, isBus, isNight }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (axis === 'x') {
      groupRef.current.position.x += speed * delta * 4.5;
      if (groupRef.current.position.x > 24) groupRef.current.position.x = -24;
      if (groupRef.current.position.x < -24) groupRef.current.position.x = 24;
    } else {
      groupRef.current.position.z += speed * delta * 4.5;
      if (groupRef.current.position.z > 22) groupRef.current.position.z = -19;
      if (groupRef.current.position.z < -19) groupRef.current.position.z = 22;
    }
  });

  const dirSign = speed >= 0 ? 1 : -1;
  const rotY = axis === 'x' ? (dirSign > 0 ? 0 : Math.PI) : dirSign > 0 ? -Math.PI / 2 : Math.PI / 2;

  return (
    <group
      ref={groupRef}
      position={
        axis === 'x' ? [initialPos, elevation, laneCoord] : [laneCoord, elevation, initialPos]
      }
      rotation={[0, rotY, 0]}
    >
      {/* Lower chassis */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={isBus ? [2.1, 0.45, 0.78] : [1.15, 0.28, 0.62]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.35} />
      </mesh>
      {/* Upper passenger cabin / glasshouse */}
      <mesh position={[isBus ? 0 : -0.1, isBus ? 0.55 : 0.44, 0]} castShadow>
        <boxGeometry args={isBus ? [1.95, 0.34, 0.74] : [0.68, 0.22, 0.54]} />
        <meshStandardMaterial color={isBus ? color : '#1E293B'} roughness={0.2} metalness={0.5} />
      </mesh>
      {/* 4 Wheels */}
      {[
        [-0.36, 0.1, 0.31],
        [0.36, 0.1, 0.31],
        [-0.36, 0.1, -0.31],
        [0.36, 0.1, -0.31],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx * (isBus ? 1.8 : 1), wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.08, 10]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
      ))}
      {/* Headlights */}
      <mesh position={[isBus ? 1.06 : 0.58, 0.22, 0.2]}>
        <boxGeometry args={[0.04, 0.08, 0.12]} />
        <meshBasicMaterial color={isNight ? '#FEF08A' : '#FFFFFF'} />
      </mesh>
      <mesh position={[isBus ? 1.06 : 0.58, 0.22, -0.2]}>
        <boxGeometry args={[0.04, 0.08, 0.12]} />
        <meshBasicMaterial color={isNight ? '#FEF08A' : '#FFFFFF'} />
      </mesh>
    </group>
  );
};

// Instanced Railroad Sleepers + Lane Stripes for LOD performance
const InstancedRoadAndRailDetails: React.FC = () => {
  const sleepersRef = useRef<THREE.InstancedMesh>(null);
  const dashesEWRef = useRef<THREE.InstancedMesh>(null);
  const dashesNSRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    // 54 Rail sleepers along z = -15
    if (sleepersRef.current) {
      for (let i = 0; i < 54; i++) {
        dummy.position.set(-26.5 + i * 1.0, 0.08, -15);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        sleepersRef.current.setMatrixAt(i, dummy.matrix);
      }
      sleepersRef.current.instanceMatrix.needsUpdate = true;
    }

    // Dashed lane dividers along E-W Boulevard (z = 0, two lanes)
    if (dashesEWRef.current) {
      let idx = 0;
      for (let x = -22; x <= 22; x += 2.2) {
        for (const zOffset of [-1.25, 1.25]) {
          dummy.position.set(x, 0.055, zOffset);
          dummy.rotation.set(-Math.PI / 2, 0, 0);
          dummy.updateMatrix();
          dashesEWRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      dashesEWRef.current.instanceMatrix.needsUpdate = true;
    }

    // Dashed lane dividers along N-S Avenue (x = -6)
    if (dashesNSRef.current) {
      let idx = 0;
      for (let z = -18; z <= 22; z += 2.2) {
        if (Math.abs(z) < 3) continue; // skip center intersection
        dummy.position.set(-6, 0.055, z);
        dummy.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
        dummy.updateMatrix();
        dashesNSRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      dashesNSRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  return (
    <group>
      <instancedMesh ref={sleepersRef} args={[undefined, undefined, 54]}>
        <boxGeometry args={[0.25, 0.08, 1.8]} />
        <meshStandardMaterial color="#451A03" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={dashesEWRef} args={[undefined, undefined, 42]}>
        <planeGeometry args={[1.1, 0.1]} />
        <meshBasicMaterial color="#F8FAFC" />
      </instancedMesh>
      <instancedMesh ref={dashesNSRef} args={[undefined, undefined, 24]}>
        <planeGeometry args={[1.1, 0.1]} />
        <meshBasicMaterial color="#FBBF24" />
      </instancedMesh>
    </group>
  );
};

export const CityTransportNetwork: React.FC<CityTransportNetworkProps> = ({
  state,
  onSelectObject,
}) => {
  const trainRef = useRef<THREE.Group>(null);
  const bridgeDeckRef = useRef<THREE.Group>(null);

  const isNight = state.weather === 'night';
  const isFlooded = state.floodWaterLevelM > 0.65;
  const hasDampers = (state.deployedSolutions || []).includes('bridge_tuned_dampers');

  // Speed calculation factoring traffic signals and flood inundation
  const signalFactor =
    state.trafficSignalState === 'red' ? 0.06 : state.trafficSignalState === 'yellow' ? 0.45 : 1.15;
  const floodFactor = isFlooded ? 0.25 : 1.0;

  // Animate commuter train & bridge wind sway
  useFrame((clockState, delta) => {
    const t = clockState.clock.elapsedTime;
    if (trainRef.current) {
      const trainSpeed = state.activeScenario === 'power_outage' || isFlooded ? 0.4 : 4.2;
      trainRef.current.position.x += trainSpeed * delta;
      if (trainRef.current.position.x > 28) trainRef.current.position.x = -28;
    }

    if (bridgeDeckRef.current) {
      const swayAmplitude = (state.bridgeSwayMM / 1000) * 1.4;
      bridgeDeckRef.current.rotation.z = Math.sin(t * 3.8) * swayAmplitude;
    }
  });

  const vehicleCount = Math.max(6, Math.round((state.trafficDensity / 100) * 16));
  const vehicles = useMemo(() => {
    const arr = [];
    const colors = ['#3978E8', '#E11D48', '#10B981', '#F59E0B', '#8B5CF6', '#F8FAFC'];
    for (let i = 0; i < vehicleCount; i++) {
      const mode = i % 3;
      if (mode === 0) {
        // East-West Boulevard
        const dir = i % 2 === 0 ? 1 : -1;
        arr.push({
          id: `v_${i}`,
          initialPos: ((i * 5.2) % 44) - 22,
          laneCoord: dir > 0 ? 1.45 : -1.45,
          elevation: 0.06,
          axis: 'x' as const,
          speed: dir * (0.9 + (i % 3) * 0.25) * signalFactor * floodFactor,
          color: colors[i % colors.length],
          isBus: i % 4 === 0,
        });
      } else if (mode === 1) {
        // North-South Avenue (x = -6)
        const dir = i % 2 === 0 ? 1 : -1;
        arr.push({
          id: `v_${i}`,
          initialPos: ((i * 4.5) % 36) - 18,
          laneCoord: dir > 0 ? -7.1 : -4.9,
          elevation: 0.06,
          axis: 'z' as const,
          speed: dir * (0.85 + (i % 2) * 0.3) * signalFactor * floodFactor,
          color: colors[(i + 2) % colors.length],
          isBus: false,
        });
      } else {
        // Elevated Highway Flyover (unaffected by surface signal or flood!)
        const dir = i % 2 === 0 ? 1 : -1;
        arr.push({
          id: `v_${i}`,
          initialPos: ((i * 6.1) % 44) - 22,
          laneCoord: dir > 0 ? -8.6 : -10.4,
          elevation: 4.35,
          axis: 'x' as const,
          speed: dir * 1.65,
          color: colors[(i + 1) % colors.length],
          isBus: i % 5 === 0,
        });
      }
    }
    return arr;
  }, [vehicleCount, signalFactor, floodFactor]);

  return (
    <group>
      {/* 1. MAIN ROAD NETWORK WITH SIDEWALKS, CURBS & DIVIDERS */}
      {/* East-West Main Boulevard (z = 0, stops at bridge x = 7.5 to 16.5) */}
      <mesh position={[-8.5, 0.02, 0]} receiveShadow>
        <boxGeometry args={[32, 0.05, 5.4]} />
        <meshStandardMaterial color="#1E293B" roughness={0.75} />
      </mesh>
      <mesh position={[21.5, 0.02, 0]} receiveShadow>
        <boxGeometry args={[10, 0.05, 5.4]} />
        <meshStandardMaterial color="#1E293B" roughness={0.75} />
      </mesh>
      {/* Boulevard Sidewalks & Curbs */}
      <mesh position={[-8.5, 0.08, 3.2]} receiveShadow>
        <boxGeometry args={[32, 0.16, 1.1]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.85} />
      </mesh>
      <mesh position={[-8.5, 0.08, -3.2]} receiveShadow>
        <boxGeometry args={[32, 0.16, 1.1]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.85} />
      </mesh>
      {/* Raised Median Divider Strip along E-W Boulevard */}
      <mesh position={[-15.5, 0.09, 0]}>
        <boxGeometry args={[14, 0.14, 0.35]} />
        <meshStandardMaterial color="#64748B" />
      </mesh>
      <mesh position={[1.5, 0.09, 0]}>
        <boxGeometry args={[10, 0.14, 0.35]} />
        <meshStandardMaterial color="#64748B" />
      </mesh>

      {/* North-South Avenue (x = -6, z = -20 to +22) */}
      <mesh position={[-6, 0.018, 1]} receiveShadow>
        <boxGeometry args={[4.4, 0.045, 42]} />
        <meshStandardMaterial color="#1E293B" roughness={0.75} />
      </mesh>
      {/* Secondary Southern Cross Street (z = 14) */}
      <mesh position={[-8, 0.015, 14]} receiveShadow>
        <boxGeometry args={[30, 0.04, 3.6]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>

      {/* Zebra Pedestrian Crosswalks at Main Intersection (-6, 0) */}
      {[-1.6, -0.8, 0, 0.8, 1.6].map((offset, idx) => (
        <group key={idx}>
          <mesh position={[-9.2, 0.055, offset]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.9, 0.35]} />
            <meshBasicMaterial color="#F8FAFC" />
          </mesh>
          <mesh position={[-2.8, 0.055, offset]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.9, 0.35]} />
            <meshBasicMaterial color="#F8FAFC" />
          </mesh>
        </group>
      ))}

      {/* Instanced Lane Markings & Rail Sleepers */}
      <InstancedRoadAndRailDetails />

      {/* 2. SMART TRAFFIC SIGNAL GANTRY AT INTERSECTION */}
      <group
        position={[-2.5, 0, 3.4]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'traffic_controller',
            name: 'Adaptive Intersection Traffic Signal Gantry',
            category: 'Smart Urban Mobility',
            position: [-2.5, 0, 3.4],
            status: state.trafficSignalState === 'red' ? 'alert' : 'nominal',
            description:
              'Cantilever steel traffic gantry regulating arterial vehicles using inductive loop sensors.',
            specifications: {
              'Signal Phase': state.trafficSignalState.toUpperCase(),
              'Congestion Index': `${state.congestionIndex}%`,
              'Transit Priority': `${state.publicTransitFleetActive}% Fleet`,
            },
            cascadeRisk: 'Flooded loop detectors or power loss force flashing red failsafe.',
          });
        }}
      >
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.12, 0.14, 4.4, 12]} />
          <meshStandardMaterial color="#1E293B" metalness={0.6} />
        </mesh>
        <mesh position={[-2.2, 4.2, 0]}>
          <boxGeometry args={[4.4, 0.15, 0.15]} />
          <meshStandardMaterial color="#1E293B" metalness={0.6} />
        </mesh>
        <mesh position={[-2.2, 4.0, 0.12]}>
          <boxGeometry args={[1.1, 0.4, 0.25]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        <mesh position={[-2.2, 4.0, 0.26]}>
          <sphereGeometry args={[0.15, 12, 12]} />
          <meshBasicMaterial
            color={
              state.trafficSignalState === 'red'
                ? '#EF4444'
                : state.trafficSignalState === 'yellow'
                ? '#F59E0B'
                : '#10B981'
            }
          />
        </mesh>
      </group>

      {/* 3. CABLE-STAYED RIVER BRIDGE (x = 7.5 to 16.5, z = 0) */}
      <group
        ref={bridgeDeckRef}
        position={[12, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'cable_bridge',
            name: 'Metropolitan Cable-Stayed River Bridge',
            category: 'Structural Civil Engineering',
            position: [12, 1, 0],
            status: state.bridgeSwayMM >= 160 ? 'alert' : 'nominal',
            description:
              'Steel composite box-girder suspension span with twin concrete pylons and aerodynamic tuned mass dampers.',
            specifications: {
              'Resonant Lateral Sway': `${state.bridgeSwayMM} mm`,
              'Crosswind Load': `${state.windSpeedKmh} km/h`,
              'Tuned Mass Dampers': hasDampers ? 'ACTIVE (-72% Sway)' : 'Passive Mode',
            },
            cascadeRisk: 'High vortex-shedding winds exceed 180mm sway limit without tuned mass damping.',
          });
        }}
      >
        {/* Bridge Asphalt Deck */}
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[9.4, 0.35, 5.4]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        {/* Side Guardrails */}
        <mesh position={[0, 0.65, 2.6]}>
          <boxGeometry args={[9.4, 0.4, 0.15]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.65, -2.6]}>
          <boxGeometry args={[9.4, 0.4, 0.15]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.5} />
        </mesh>
        {/* Twin Steel A-Frame Pylon Towers */}
        {[-2.4, 2.4].map((px, i) => (
          <group key={i} position={[px, 0, 0]}>
            <mesh position={[0, 3.2, 2.5]} castShadow>
              <boxGeometry args={[0.38, 6.4, 0.38]} />
              <meshStandardMaterial color={hasDampers ? '#54CDA0' : '#E2E8F0'} metalness={0.4} />
            </mesh>
            <mesh position={[0, 3.2, -2.5]} castShadow>
              <boxGeometry args={[0.38, 6.4, 0.38]} />
              <meshStandardMaterial color={hasDampers ? '#54CDA0' : '#E2E8F0'} metalness={0.4} />
            </mesh>
            {/* Crossbeam */}
            <mesh position={[0, 5.8, 0]}>
              <boxGeometry args={[0.35, 0.35, 5.3]} />
              <meshStandardMaterial color="#CBD5E1" />
            </mesh>
          </group>
        ))}
        {/* Stay Cables */}
        {[-4.0, -3.2, -1.5, 1.5, 3.2, 4.0].map((cx, i) => {
          const pylonX = cx < 0 ? -2.4 : 2.4;
          const dx = cx - pylonX;
          const dy = 5.8 - 0.5;
          const len = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dx, dy);
          return (
            <group key={i}>
              <mesh position={[(cx + pylonX) / 2, 3.15, 2.5]} rotation={[0, 0, -angle]}>
                <cylinderGeometry args={[0.025, 0.025, len, 6]} />
                <meshStandardMaterial color="#F8FAFC" metalness={0.7} />
              </mesh>
              <mesh position={[(cx + pylonX) / 2, 3.15, -2.5]} rotation={[0, 0, -angle]}>
                <cylinderGeometry args={[0.025, 0.025, len, 6]} />
                <meshStandardMaterial color="#F8FAFC" metalness={0.7} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* 4. ELEVATED HIGHWAY FLYOVER (z = -9.5, y = 4.2m) */}
      <group position={[0, 0, -9.5]}>
        <mesh position={[-1, 4.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[48, 0.4, 4.0]} />
          <meshStandardMaterial color="#475569" roughness={0.7} />
        </mesh>
        {/* Jersey Concrete Barriers */}
        <mesh position={[-1, 4.55, 1.95]}>
          <boxGeometry args={[48, 0.45, 0.16]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
        <mesh position={[-1, 4.55, -1.95]}>
          <boxGeometry args={[48, 0.45, 0.16]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
        {/* Tapered Support Piers avoiding x = -6 road and x = 12 river */}
        {[-21, -13, 2, 19].map((px, i) => (
          <mesh key={i} position={[px, 2.0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.45, 0.65, 4.0, 12]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* 5. HILLSIDE HIGHWAY TUNNEL PORTAL at (-6, 0, -20) */}
      <group position={[-6, 0, -20]}>
        {/* Concrete Arch Surround */}
        <mesh position={[-2.6, 1.6, 0]} castShadow>
          <boxGeometry args={[0.8, 3.2, 1.8]} />
          <meshStandardMaterial color="#64748B" roughness={0.8} />
        </mesh>
        <mesh position={[2.6, 1.6, 0]} castShadow>
          <boxGeometry args={[0.8, 3.2, 1.8]} />
          <meshStandardMaterial color="#64748B" roughness={0.8} />
        </mesh>
        <mesh position={[0, 3.1, 0]} castShadow>
          <boxGeometry args={[6.0, 1.0, 1.8]} />
          <meshStandardMaterial color="#64748B" roughness={0.8} />
        </mesh>
        {/* Dark Interior Bore */}
        <mesh position={[0, 1.4, -0.4]}>
          <boxGeometry args={[4.4, 2.6, 1.6]} />
          <meshBasicMaterial color="#050811" />
        </mesh>
        {/* Warm Tunnel Ceiling Safety Lights */}
        <mesh position={[0, 2.55, 0.4]}>
          <boxGeometry args={[3.6, 0.12, 0.15]} />
          <meshBasicMaterial color={state.activeScenario === 'power_outage' ? '#EF4444' : '#FBBF24'} />
        </mesh>
        <Text position={[0, 3.85, 0.95]} fontSize={0.35} color="#F8FAFC" anchorX="center">
          NORTH EXPRESS TUNNEL
        </Text>
      </group>

      {/* 6. RAILWAY CORRIDOR & ANIMATED 3-CAR ELECTRIC TRAIN (z = -15) */}
      <group position={[0, 0, -15]}>
        {/* Gravel Ballast Bed */}
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[56, 0.08, 2.4]} />
          <meshStandardMaterial color="#57534E" roughness={0.95} />
        </mesh>
        {/* Dual Steel Rails */}
        <mesh position={[0, 0.14, -0.45]}>
          <boxGeometry args={[56, 0.06, 0.07]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.14, 0.45]}>
          <boxGeometry args={[56, 0.06, 0.07]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Catenary Overhead Gantries */}
        {[-20, -10, 0, 10, 20].map((px, i) => (
          <group key={i} position={[px, 0, 0]}>
            <mesh position={[0, 1.4, -1.15]}>
              <cylinderGeometry args={[0.05, 0.06, 2.8, 8]} />
              <meshStandardMaterial color="#64748B" />
            </mesh>
            <mesh position={[0, 2.6, -0.4]}>
              <boxGeometry args={[0.08, 0.08, 1.6]} />
              <meshStandardMaterial color="#64748B" />
            </mesh>
          </group>
        ))}

        {/* Animated 3-Car Electric Commuter Train */}
        <group ref={trainRef} position={[-12, 0.55, 0]}>
          {[-2.8, 0, 2.8].map((tx, i) => (
            <group key={i} position={[tx, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[2.5, 0.72, 0.85]} />
                <meshStandardMaterial color="#F8FAFC" metalness={0.35} roughness={0.3} />
              </mesh>
              {/* Blue Accent Band */}
              <mesh position={[0, -0.1, 0]}>
                <boxGeometry args={[2.52, 0.14, 0.87]} />
                <meshStandardMaterial color="#3978E8" />
              </mesh>
              {/* Passenger Windows */}
              <mesh position={[0, 0.12, 0]}>
                <boxGeometry args={[2.2, 0.22, 0.87]} />
                <meshStandardMaterial
                  color={isNight ? '#FEF08A' : '#1E293B'}
                  emissive={isNight ? '#FDE047' : '#000000'}
                  emissiveIntensity={0.4}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* 7. MOVING VEHICLES ACROSS ROADS & FLYOVER */}
      {vehicles.map((v) => (
        <DetailedVehicle
          key={v.id}
          initialPos={v.initialPos}
          laneCoord={v.laneCoord}
          elevation={v.elevation}
          axis={v.axis}
          speed={v.speed}
          color={v.color}
          isBus={v.isBus}
          isNight={isNight}
        />
      ))}
    </group>
  );
};
