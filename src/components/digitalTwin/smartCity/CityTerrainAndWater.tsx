import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { SmartCityState, InspectableTwinObject } from '../../../types/digitalTwin';
import { getCityTextures } from '../../../utils/cityProceduralTextures';

interface CityTerrainAndWaterProps {
  state: SmartCityState;
  onSelectObject: (obj: InspectableTwinObject) => void;
}

// Sculpted outer hills & tunnel ridge geometry
function createPerimeterHillsGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(86, 86, 48, 48);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);

    // Keep central city basin flat (within [-26, 26] except tunnel hill ridge around z < -19)
    let height = -0.35;

    // North-West & North hillside ridge for the highway tunnel portal at (-6, 0, -20)
    if (z < -18) {
      const hillFactor = Math.min(1, (-18 - z) / 14);
      const ridgeWave = Math.sin(x * 0.14) * 1.4 + Math.cos(x * 0.08) * 1.2;
      // Carve road cutout directly up to z = -20.5 at x = -6
      const distFromRoad = Math.abs(x - -6);
      const roadCarve = distFromRoad < 3.4 && z > -21 ? 0 : 1;
      height = -0.35 + hillFactor * (7.2 + ridgeWave) * roadCarve;
    }

    // Outer mountain backdrop along West/South/East borders
    const edgeDist = Math.max(Math.abs(x), Math.abs(z));
    if (edgeDist > 29) {
      const rim = (edgeDist - 29) * 0.48;
      const noise = Math.sin(x * 0.21 + z * 0.17) * 1.6 + Math.cos(x * 0.11 - z * 0.19) * 1.3;
      height = Math.max(height, rim + noise);
    }

    // Carve Riverbed channel around x = 12 (width ~ 5.5m)
    const riverCenter = 12 + Math.sin(z * 0.09) * 1.2;
    const distToRiver = Math.abs(x - riverCenter);
    if (distToRiver < 4.0 && z > -18) {
      const depth = (1 - distToRiver / 4.0) * 1.6;
      height -= depth;
    }

    pos.setY(i, height);
  }
  geo.computeVertexNormals();
  return geo;
}

export const CityTerrainAndWater: React.FC<CityTerrainAndWaterProps> = ({
  state,
  onSelectObject,
}) => {
  const textures = useMemo(() => getCityTextures(), []);
  const hillsGeo = useMemo(() => createPerimeterHillsGeometry(), []);
  const riverWaterRef = useRef<THREE.Mesh>(null);
  const floodOverlayRef = useRef<THREE.Mesh>(null);
  const geyserRef = useRef<THREE.Group>(null);
  const flowPulseRef = useRef<THREE.Group>(null);

  const isNight = state.weather === 'night';
  const isDrought = state.waterReservoirLevel < 30 || state.ambientTempC > 38;
  const isFlooding = state.floodWaterLevelM > 0.25;
  const hasPermeable = (state.deployedSolutions || []).includes('permeable_drainage');
  const hasBypass = (state.deployedSolutions || []).includes('pipeline_bypass_valve');

  // Terrain colors adapt to drought vs wet weather vs night
  const terrainColor = isNight
    ? '#16241B'
    : isDrought
    ? '#85784B'
    : state.weather === 'rainy'
    ? '#2D593A'
    : '#437A4D';

  const waterColor = isFlooding ? '#2B5B6C' : '#0284C7';

  // Animate water ripples, flood rise, pipe flow pulses, and burst geyser
  useFrame((clockState, delta) => {
    const t = clockState.clock.elapsedTime;
    textures.waterNormal.offset.y -= delta * (isFlooding ? 0.45 : 0.18);
    textures.waterNormal.offset.x += Math.sin(t * 0.5) * delta * 0.04;

    if (geyserRef.current && state.pipelineLeakActive && !hasBypass) {
      geyserRef.current.children.forEach((child, idx) => {
        const phase = (t * 3 + idx * 0.4) % 1;
        child.position.y = phase * 3.4;
        const s = Math.sin(phase * Math.PI) * 0.9 + 0.2;
        child.scale.set(s, s, s);
      });
    }

    if (flowPulseRef.current) {
      flowPulseRef.current.children.forEach((child, idx) => {
        const progress = ((t * (state.waterPressurePSI / 55) + idx * 0.2) % 1);
        child.position.x = 16 - progress * 31; // Travels from pumping station (16) to hospital (-15)
      });
    }
  });

  // Dynamic floodwater height
  const floodElevation = -0.3 + Math.min(1.6, state.floodWaterLevelM * 0.48);

  return (
    <group>
      {/* 1. Sculpted Regional Terrain & Valley */}
      <mesh geometry={hillsGeo} receiveShadow>
        <meshStandardMaterial
          color={terrainColor}
          roughness={0.92}
          metalness={0.04}
          transparent={state.showUndergroundXRay}
          opacity={state.showUndergroundXRay ? 0.35 : 1}
        />
      </mesh>

      {/* Urban Ground Slab (Turns translucent in Underground X-Ray Cutaway Mode) */}
      <mesh position={[-3, -0.18, 2]} receiveShadow>
        <boxGeometry args={[42, 0.36, 42]} />
        <meshStandardMaterial
          color={isNight ? '#1E293B' : '#CBD5E1'}
          roughness={0.85}
          transparent={state.showUndergroundXRay}
          opacity={state.showUndergroundXRay ? 0.22 : 1}
        />
      </mesh>

      {/* 2. River Channel & Lake Basin */}
      <mesh
        ref={riverWaterRef}
        position={[12, -0.35 + (isFlooding ? state.floodWaterLevelM * 0.28 : 0), 4]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'urban_river',
            name: 'Metropolitan River Channel & Floodplain Lake',
            category: 'Hydrology & Watershed',
            position: [12, 0, 4],
            status: isFlooding ? 'alert' : isDrought ? 'warning' : 'nominal',
            description:
              'Primary river corridor draining upland reservoir outflow and urban stormwater channels.',
            specifications: {
              'Flood Surge Level': `+${state.floodWaterLevelM} m`,
              'Rainfall Runoff': `${state.rainfallMMHr} mm/hr`,
              'Bank Status': state.floodWaterLevelM > 0.6 ? 'OVERFLOWING BANKS' : 'Contained',
            },
            cascadeRisk: 'Overtopping floods adjacent eastern avenues and ground-level electrical vaults.',
          });
        }}
      >
        <planeGeometry args={[7.2, 54]} />
        <meshStandardMaterial
          color={waterColor}
          normalMap={textures.waterNormal}
          roughness={0.18}
          metalness={0.45}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Widened Lake Retention Basin (South-East) */}
      <mesh
        position={[15, -0.33 + (isFlooding ? state.floodWaterLevelM * 0.28 : 0), 16]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[6.8, 32]} />
        <meshStandardMaterial
          color={waterColor}
          normalMap={textures.waterNormal}
          roughness={0.15}
          metalness={0.5}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Dynamic Floodwater Inundation Plane over Low-Lying City Areas */}
      {isFlooding && (
        <mesh
          ref={floodOverlayRef}
          position={[-2, Math.max(0.03, floodElevation), 2]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[52, 46]} />
          <meshStandardMaterial
            color="#38BDF8"
            normalMap={textures.waterNormal}
            transparent
            opacity={Math.min(0.62, 0.25 + state.floodWaterLevelM * 0.2)}
            roughness={0.15}
            metalness={0.35}
          />
        </mesh>
      )}

      {/* 3. Open Concrete Stormwater Drainage Channel (along x = 5.5) */}
      <group
        position={[5.5, 0, 2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'drainage_network',
            name: 'Concrete Stormwater Drainage Channel & Culverts',
            category: 'Flood & Drainage Engineering',
            position: [5.5, 0, 2],
            status: state.floodWaterLevelM > 0.5 ? 'alert' : 'nominal',
            description:
              'Reinforced concrete storm drain intercepting roadway sheet-flow before discharging into the river basin.',
            specifications: {
              'Drainage Capacity': `${state.drainageCapacityPercent}%`,
              'Permeable Bioswales': hasPermeable ? 'DEPLOYED (+65% Flow)' : 'Standard Concrete',
              'Channel Saturation': `${Math.min(100, Math.round((state.rainfallMMHr / 80) * 100))}%`,
            },
            cascadeRisk: 'Debris blockage or extreme cloudburst forces water back out through storm grates.',
          });
        }}
      >
        {/* Left & Right Concrete Channel Walls */}
        <mesh position={[-0.75, -0.05, 0]} receiveShadow>
          <boxGeometry args={[0.25, 0.65, 38]} />
          <meshStandardMaterial color={hasPermeable ? '#54CDA0' : '#64748B'} roughness={0.8} />
        </mesh>
        <mesh position={[0.75, -0.05, 0]} receiveShadow>
          <boxGeometry args={[0.25, 0.65, 38]} />
          <meshStandardMaterial color={hasPermeable ? '#54CDA0' : '#64748B'} roughness={0.8} />
        </mesh>
        {/* Stormwater Inside Channel */}
        <mesh position={[0, -0.2 + Math.min(0.42, state.rainfallMMHr * 0.004), 0]}>
          <boxGeometry args={[1.25, 0.25, 38]} />
          <meshStandardMaterial
            color={state.floodWaterLevelM > 0.4 ? '#38BDF8' : '#0284C7'}
            roughness={0.2}
            metalness={0.3}
          />
        </mesh>
      </group>

      {/* 4. Water Reservoir Dam & Pumping Station (North-East Highland at 19, 0, -18) */}
      <group
        position={[19, 0, -18]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'water_tower',
            name: 'Municipal Reservoir Dam & Booster Pumping Station',
            category: 'Hydraulic & Water Supply',
            position: [19, 0, -18],
            status: state.waterReservoirLevel < 30 ? 'alert' : 'nominal',
            description:
              'Stepped concrete reservoir basin with centrifugal high-head booster pumps supplying municipal potable mains.',
            specifications: {
              'Reservoir Storage': `${state.waterReservoirLevel}%`,
              'Discharge Pressure': `${state.waterPressurePSI} PSI`,
              'Active Bypass Loop': hasBypass ? 'OPEN (Protected)' : 'Normal Direct',
            },
            cascadeRisk: 'Low reservoir triggers pump cavitation; burst mains require immediate gate valve isolation.',
          });
        }}
      >
        {/* Concrete Reservoir Basin Walls */}
        <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[4.4, 4.9, 2.8, 24, 1, true]} />
          <meshStandardMaterial
            map={textures.concreteWall}
            color="#94A3B8"
            side={THREE.DoubleSide}
            roughness={0.75}
          />
        </mesh>
        {/* Reservoir Basin Floor */}
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[4.8, 24]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        {/* Dynamic Water Surface Inside Reservoir */}
        <mesh
          position={[0, 0.35 + (state.waterReservoirLevel / 100) * 2.1, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[4.3, 24]} />
          <meshStandardMaterial
            color="#0EA5E9"
            normalMap={textures.waterNormal}
            roughness={0.15}
            metalness={0.4}
          />
        </mesh>

        {/* Pumping Station House beside Reservoir */}
        <group position={[-4.5, 0, 3.8]}>
          <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 2.2, 2.8]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
          </mesh>
          {/* Sloped Industrial Roof */}
          <mesh position={[0, 2.4, 0]}>
            <boxGeometry args={[3.7, 0.35, 3.1]} />
            <meshStandardMaterial color="#334155" metalness={0.4} />
          </mesh>
          {/* Blue Cylindrical Pressure Surge Tanks */}
          <mesh position={[-1.0, 1.0, 1.8]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 1.8, 16]} />
            <meshStandardMaterial color="#0284C7" metalness={0.5} roughness={0.2} />
          </mesh>
          <mesh position={[0.2, 1.0, 1.8]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 1.8, 16]} />
            <meshStandardMaterial color="#0284C7" metalness={0.5} roughness={0.2} />
          </mesh>
          <Text position={[0, 3.1, 0]} fontSize={0.42} color="#0284C7" anchorX="center">
            PUMP STATION ({state.waterPressurePSI} PSI)
          </Text>
        </group>
      </group>

      {/* 5. UNDERGROUND PIPELINE NETWORK (Highlighted in X-Ray mode + Edge Cutaway) */}
      <group
        position={[0, -1.1, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'underground_pipeline',
            name: 'Subsurface Potable Water Main & HV Conduit Corridor',
            category: 'Underground Utilities',
            position: [-6, -1, 5],
            status: state.pipelineLeakActive && !hasBypass ? 'alert' : 'nominal',
            description:
              '400mm ductile-iron pressurized water trunk, cyan stormwater culvert, and orange HV power conduit buried beneath Main Boulevard.',
            specifications: {
              'Potable Mains Pressure': `${state.waterPressurePSI} PSI`,
              'Leak Integrity': state.pipelineLeakActive
                ? hasBypass
                  ? 'ISOLATED BY BYPASS VALVE'
                  : 'RUPTURE DETECTED'
                : 'Sealed Nominal',
              'Burial Depth': '1.8m Below Grade',
            },
            cascadeRisk: 'Unisolated main bursts erode road sub-base and deprive hospital fire risers.',
          });
        }}
      >
        {/* Main East-West Blue Potable Water Pipe (from Pump Station to City) */}
        <mesh position={[1, 0, -2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.28, 0.28, 36, 12]} />
          <meshStandardMaterial
            color={state.pipelineLeakActive && !hasBypass ? '#EF4444' : '#2563EB'}
            emissive={state.showUndergroundXRay ? '#3B82F6' : '#000000'}
            emissiveIntensity={0.45}
            metalness={0.5}
          />
        </mesh>

        {/* North-South Branch Water Pipe along x = -6 */}
        <mesh position={[-6, 0, 5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 24, 12]} />
          <meshStandardMaterial
            color={state.pipelineLeakActive && !hasBypass ? '#EF4444' : '#2563EB'}
            emissive={state.showUndergroundXRay ? '#3B82F6' : '#000000'}
            emissiveIntensity={0.45}
          />
        </mesh>

        {/* Redundant Bypass Loop Pipe (Lights up green when pipeline_bypass_valve deployed) */}
        <mesh position={[-6, -0.35, 5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 22, 10]} />
          <meshStandardMaterial
            color={hasBypass ? '#10B981' : '#475569'}
            emissive={hasBypass ? '#10B981' : '#000000'}
            emissiveIntensity={hasBypass ? 0.7 : 0}
          />
        </mesh>

        {/* Orange Underground HV Power Feeder from Substation */}
        <mesh position={[-12, -0.25, 3]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 22, 10]} />
          <meshStandardMaterial
            color="#F97316"
            emissive={state.showUndergroundXRay ? '#F97316' : '#000000'}
            emissiveIntensity={0.4}
          />
        </mesh>

        {/* Animated Water Flow Pulses inside Pipe (Visible in X-Ray mode) */}
        {state.showUndergroundXRay && (
          <group ref={flowPulseRef}>
            {[0, 1, 2, 3, 4].map((idx) => (
              <mesh key={idx} position={[10 - idx * 6, 0, -2]}>
                <sphereGeometry args={[0.36, 10, 10]} />
                <meshBasicMaterial color="#38BDF8" />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* Active Pipe Rupture Water Geyser Burst on Roadway at (-6, 0, 5) */}
      {state.pipelineLeakActive && !hasBypass && (
        <group ref={geyserRef} position={[-6, 0.1, 5]}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i} position={[(i % 2 === 0 ? 0.12 : -0.12), i * 0.5, 0]}>
              <sphereGeometry args={[0.35, 10, 10]} />
              <meshStandardMaterial color="#38BDF8" transparent opacity={0.8} />
            </mesh>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
            <circleGeometry args={[2.4, 24]} />
            <meshStandardMaterial color="#0EA5E9" transparent opacity={0.65} />
          </mesh>
        </group>
      )}
    </group>
  );
};
