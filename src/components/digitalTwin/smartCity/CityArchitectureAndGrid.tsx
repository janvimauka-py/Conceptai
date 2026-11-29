import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { SmartCityState, InspectableTwinObject } from '../../../types/digitalTwin';
import { getCityTextures } from '../../../utils/cityProceduralTextures';

interface CityArchitectureAndGridProps {
  state: SmartCityState;
  onSelectObject: (obj: InspectableTwinObject) => void;
}

// Reusable sagged catenary power line curve via TubeGeometry
const PowerTransmissionCable: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  sag?: number;
  color: string;
}> = ({ start, end, sag = 0.85, color }) => {
  const geo = useMemo(() => {
    const mid: [number, number, number] = [
      (start[0] + end[0]) / 2,
      (start[1] + end[1]) / 2 - sag,
      (start[2] + end[2]) / 2,
    ];
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(...start),
      new THREE.Vector3(...mid),
      new THREE.Vector3(...end),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.04, 6, false);
  }, [start, end, sag]);

  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} />
    </mesh>
  );
};

// Detailed multi-story architectural building with podium, window facade, roof parapet, HVAC & optional solar
const DetailedBuilding: React.FC<{
  position: [number, number, number];
  width: number;
  depth: number;
  height: number;
  isNight: boolean;
  isBlackout: boolean;
  hasSolar?: boolean;
  hasSpire?: boolean;
  tint?: string;
  onClick?: () => void;
}> = ({
  position,
  width,
  depth,
  height,
  isNight,
  isBlackout,
  hasSolar,
  hasSpire,
  tint = '#FFFFFF',
  onClick,
}) => {
  const textures = useMemo(() => getCityTextures(), []);
  const facadeMap = isNight
    ? isBlackout
      ? textures.nightFacadeDark
      : textures.nightFacadeLit
    : tint === '#E2E8F0'
    ? textures.dayFacadeWarm
    : textures.dayFacadeBlue;

  return (
    <group
      position={position}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Ground-level architectural podium */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.4, 0.9, depth + 0.4]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>

      {/* Main Tower Shaft with procedural window facade */}
      <mesh position={[0, height / 2 + 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          map={facadeMap}
          color={tint}
          roughness={0.28}
          metalness={0.45}
          emissive={isNight && !isBlackout ? '#FDE047' : '#000000'}
          emissiveMap={isNight && !isBlackout ? facadeMap : null}
          emissiveIntensity={isNight && !isBlackout ? 0.45 : 0}
        />
      </mesh>

      {/* Upper architectural setback / penthouse */}
      <mesh position={[0, height + 0.8, 0]} castShadow>
        <boxGeometry args={[width * 0.72, 0.9, depth * 0.72]} />
        <meshStandardMaterial color="#475569" roughness={0.5} />
      </mesh>

      {/* Roof Parapet & HVAC Units */}
      <mesh position={[width * 0.16, height + 1.4, -depth * 0.15]}>
        <boxGeometry args={[0.7, 0.4, 0.6]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.5} />
      </mesh>

      {/* Optional Rooftop Solar Panels */}
      {hasSolar && (
        <mesh position={[-width * 0.12, height + 1.35, depth * 0.08]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[width * 0.45, 0.06, depth * 0.45]} />
          <meshStandardMaterial map={textures.solarGrid} metalness={0.8} roughness={0.15} />
        </mesh>
      )}

      {/* Optional Skyscraper Communications Spire */}
      {hasSpire && (
        <group position={[0, height + 1.2, 0]}>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.03, 0.1, 3.0, 8]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
          </mesh>
          <mesh position={[0, 3.0, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial color="#EF4444" />
          </mesh>
        </group>
      )}
    </group>
  );
};

// Instanced LOD Trees (Trunks + Foliage Canopies rendered in 2 GPU draw calls)
const InstancedCityVegetation: React.FC<{ isDrought: boolean; windSpeed: number }> = ({
  isDrought,
  windSpeed,
}) => {
  const trunksRef = useRef<THREE.InstancedMesh>(null);
  const crownsRef = useRef<THREE.InstancedMesh>(null);

  const treeCoords = useMemo<Array<[number, number, number]>>(
    () => [
      // Central Park around (0.5, 0, 7.5)
      [-1.5, 0, 5.2], [2.4, 0, 5.4], [-1.2, 0, 9.6], [2.5, 0, 9.5], [0.6, 0, 11.2],
      // South Park around (-15, 0, 19)
      [-18, 0, 18], [-15, 0, 20.5], [-12, 0, 18.5], [-16.5, 0, 22], [-11, 0, 21.5],
      // Boulevards & Riverbank vegetation
      [-10.5, 0, 4.2], [-15.5, 0, 4.2], [-20.5, 0, 4.2],
      [7.2, 0, 4.5], [7.2, 0, 9.5], [7.2, 0, 15.5], [7.2, 0, -4.5],
      [17.5, 0, 5.0], [17.8, 0, 11.0], [18.5, 0, 18.0],
      // Northern hillside pine treeline
      [-20, 1.6, -23], [-14, 2.2, -24], [2, 2.0, -23], [8, 1.8, -24], [-24, 1.2, -19],
    ],
    []
  );

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    treeCoords.forEach(([x, y, z], i) => {
      const scale = 0.8 + ((i * 19) % 5) * 0.12;
      if (trunksRef.current) {
        dummy.position.set(x, y + 0.55 * scale, z);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        trunksRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (crownsRef.current) {
        dummy.position.set(x, y + 1.45 * scale, z);
        dummy.scale.set(scale, scale * 1.15, scale);
        dummy.updateMatrix();
        crownsRef.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (trunksRef.current) trunksRef.current.instanceMatrix.needsUpdate = true;
    if (crownsRef.current) crownsRef.current.instanceMatrix.needsUpdate = true;
  }, [treeCoords]);

  useFrame((clockState) => {
    if (!crownsRef.current || windSpeed < 25) return;
    const t = clockState.clock.elapsedTime;
    const sway = Math.sin(t * 2.5) * Math.min(0.08, windSpeed * 0.0007);
    crownsRef.current.rotation.z = sway;
  });

  return (
    <group>
      <instancedMesh ref={trunksRef} args={[undefined, undefined, treeCoords.length]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 1.1, 6]} />
        <meshStandardMaterial color="#5C4033" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={crownsRef} args={[undefined, undefined, treeCoords.length]} castShadow>
        <coneGeometry args={[0.68, 1.45, 8]} />
        <meshStandardMaterial
          color={isDrought ? '#8C7A3C' : '#2D7A47'}
          roughness={0.85}
        />
      </instancedMesh>
    </group>
  );
};

// Atmospheric 3D Rain Streaks during Storm / Rainy / Flash Flood events
const RainParticles: React.FC<{ intensity: number }> = ({ intensity }) => {
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const count = Math.min(180, Math.max(40, Math.round(intensity * 1.4)));

  const drops = useMemo(() => {
    return Array.from({ length: 180 }, (_, i) => ({
      x: ((i * 37) % 52) - 26,
      y: ((i * 19) % 18) + 1,
      z: ((i * 43) % 48) - 24,
      speed: 18 + (i % 7) * 2,
    }));
  }, []);

  useFrame((_, delta) => {
    if (!rainRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const d = drops[i];
      d.y -= d.speed * delta;
      if (d.y < 0) d.y = 18;
      dummy.position.set(d.x, d.y, d.z);
      dummy.rotation.set(0, 0, 0.08);
      dummy.updateMatrix();
      rainRef.current.setMatrixAt(i, dummy.matrix);
    }
    rainRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={rainRef} args={[undefined, undefined, count]}>
      <cylinderGeometry args={[0.015, 0.015, 0.9, 4]} />
      <meshBasicMaterial color="#BAE6FD" transparent opacity={0.48} />
    </instancedMesh>
  );
};

export const CityArchitectureAndGrid: React.FC<CityArchitectureAndGridProps> = ({
  state,
  onSelectObject,
}) => {
  const textures = useMemo(() => getCityTextures(), []);
  const turbine1Ref = useRef<THREE.Group>(null);
  const turbine2Ref = useRef<THREE.Group>(null);

  const isNight = state.weather === 'night';
  const isDrought = state.waterReservoirLevel < 30 || state.ambientTempC > 38;
  const hasBerm = (state.deployedSolutions || []).includes('substation_flood_berm');
  const hasBess = (state.deployedSolutions || []).includes('microgrid_bess');
  const substationTripped =
    state.activeScenario === 'power_outage' ||
    (state.floodWaterLevelM >= 0.75 && !hasBerm) ||
    state.transformerTempC >= 95;

  // Wind turbine rotor spin
  useFrame((_, delta) => {
    const wind = state.windSpeedKmh;
    const spinRate = wind > 95 || substationTripped ? 0.05 : (wind / 20) * 1.8;
    if (turbine1Ref.current) turbine1Ref.current.rotation.z += delta * spinRate;
    if (turbine2Ref.current) turbine2Ref.current.rotation.z += delta * spinRate * 0.92;
  });

  return (
    <group>
      {/* 1. MUNICIPAL HOSPITAL CAMPUS (-14, 0, -4.8) */}
      <group
        position={[-14, 0, -4.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'hospital_center',
            name: 'Metropolitan Trauma Hospital & Helipad',
            category: 'Critical Medical Infrastructure',
            position: [-14, 2, -4.8],
            status: substationTripped ? 'warning' : 'nominal',
            description:
              '8-story acute medical complex featuring emergency ambulance intake, isolated oxygen plant, and rooftop medevac helipad.',
            specifications: {
              'Power Feed': substationTripped ? 'DIESEL UPS BACKUP ACTIVE' : '400kV Primary Grid',
              'Water Pressure': `${state.waterPressurePSI} PSI`,
              'Indoor Climate': `${Math.max(20, Math.round(state.ambientTempC * 0.55))} °C`,
            },
            cascadeRisk: 'Prolonged substation outage exhausts emergency backup diesel reserves after 48h.',
          });
        }}
      >
        <DetailedBuilding
          position={[0, 0, 0]}
          width={5.4}
          depth={4.2}
          height={6.8}
          isNight={isNight}
          isBlackout={false} // Hospital backup generator keeps interior lights alive!
          tint="#F8FAFC"
        />
        {/* Rooftop Helipad Pad */}
        <mesh position={[0, 7.65, 0]}>
          <cylinderGeometry args={[1.45, 1.45, 0.14, 20]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <Text position={[0, 7.75, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={1.2} color="#FBBF24">
          H
        </Text>
        <Text position={[0, 8.3, 2.2]} fontSize={0.55} color="#EF4444" anchorX="center">
          ✚ HOSPITAL
        </Text>
      </group>

      {/* 2. DOWNTOWN COMMERCIAL & RESIDENTIAL SKYLINE (Various Heights + Roofs + Windows) */}
      {/* Tallest Financial Solar Skyscraper */}
      <DetailedBuilding
        position={[0.5, 0, -4.8]}
        width={4.4}
        depth={4.0}
        height={13.5}
        isNight={isNight}
        isBlackout={substationTripped}
        hasSolar
        hasSpire
        tint="#BAE6FD"
        onClick={() =>
          onSelectObject({
            id: 'commercial_tower',
            name: 'Solaris Financial Center (18 Floors)',
            category: 'Commercial High-Rise',
            position: [0.5, 6, -4.8],
            status: substationTripped ? 'alert' : 'nominal',
            description:
              'Curtain-wall skyscraper equipped with rooftop photovoltaic arrays and automated smart HVAC.',
            specifications: {
              'Solar Output': `${state.solarGenerationKW} kW`,
              'Grid Draw': `${Math.round(state.gridPowerDemandKW * 0.22)} kW`,
              'Ambient Temp': `${state.ambientTempC} °C`,
            },
            cascadeRisk: 'Heatwaves above 38°C spike chiller power draw by 40%.',
          })
        }
      />

      {/* Mid-High Commercial & Residential Towers */}
      <DetailedBuilding
        position={[-13.5, 0, 6.8]}
        width={4.0}
        depth={3.8}
        height={9.6}
        isNight={isNight}
        isBlackout={substationTripped}
        hasSolar
        tint="#E2E8F0"
      />
      <DetailedBuilding
        position={[-19.5, 0, -4.8]}
        width={3.6}
        depth={3.6}
        height={7.4}
        isNight={isNight}
        isBlackout={substationTripped}
        tint="#F1F5F9"
      />
      <DetailedBuilding
        position={[-1.0, 0, 18.8]}
        width={4.6}
        depth={3.6}
        height={11.0}
        isNight={isNight}
        isBlackout={substationTripped}
        hasSpire
        tint="#DBEAFE"
      />
      <DetailedBuilding
        position={[-10.5, 0, 18.5]}
        width={3.8}
        depth={3.5}
        height={6.2}
        isNight={isNight}
        isBlackout={substationTripped}
        hasSolar
        tint="#E2E8F0"
      />
      <DetailedBuilding
        position={[-20.5, 0, -18.5]}
        width={4.0}
        depth={3.2}
        height={5.5}
        isNight={isNight}
        isBlackout={substationTripped}
        tint="#F8FAFC"
      />

      {/* 3. CENTRAL URBAN PARK (around 0.5, 0, 7.5) */}
      <group position={[0.5, 0.04, 7.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[7.4, 7.6]} />
          <meshStandardMaterial color={isDrought ? '#8C7A42' : '#3E8E52'} roughness={0.9} />
        </mesh>
        {/* Park Circular Decorative Fountain / Pond */}
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.4, 24]} />
          <meshStandardMaterial color="#0EA5E9" roughness={0.15} metalness={0.4} />
        </mesh>
      </group>

      {/* 4. 400kV ELECTRICAL SUBSTATION + FLOOD BERM + MICROGRID BESS (-19.5, 0, 8.0) */}
      <group
        position={[-19.5, 0, 8.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'grid_substation',
            name: '400kV Bulk Distribution Substation',
            category: 'High-Voltage Power Grid',
            position: [-19.5, 1.5, 8.0],
            status: substationTripped ? 'alert' : state.transformerTempC > 80 ? 'warning' : 'nominal',
            description:
              'Primary step-down switchgear yard linking transmission lines and clean generation to city districts.',
            specifications: {
              'Transformer Core Temp': `${state.transformerTempC} °C`,
              'Grid Demand': `${state.gridPowerDemandKW} kW`,
              'Flood Protection Berm': hasBerm ? 'INSTALLED (1.8m Wall)' : 'Unprotected Ground Pad',
              'Microgrid BESS': hasBess ? 'ACTIVE (500kW Shaving)' : 'Standby',
            },
            cascadeRisk: 'Flooding above 0.75m or thermal overload > 95°C trips main circuit breakers.',
          });
        }}
      >
        {/* Concrete Pad */}
        <mesh position={[0, 0.1, 0]} receiveShadow>
          <boxGeometry args={[6.4, 0.2, 6.2]} />
          <meshStandardMaterial color="#64748B" />
        </mesh>

        {/* Protective Flood Berm Wall (Visible when 'substation_flood_berm' deployed!) */}
        {hasBerm && (
          <group>
            <mesh position={[0, 0.9, 3.2]}>
              <boxGeometry args={[6.8, 1.8, 0.35]} />
              <meshStandardMaterial color="#54CDA0" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.9, -3.2]}>
              <boxGeometry args={[6.8, 1.8, 0.35]} />
              <meshStandardMaterial color="#54CDA0" roughness={0.6} />
            </mesh>
            <mesh position={[3.2, 0.9, 0]}>
              <boxGeometry args={[0.35, 1.8, 6.4]} />
              <meshStandardMaterial color="#54CDA0" roughness={0.6} />
            </mesh>
            <mesh position={[-3.2, 0.9, 0]}>
              <boxGeometry args={[0.35, 1.8, 6.4]} />
              <meshStandardMaterial color="#54CDA0" roughness={0.6} />
            </mesh>
          </group>
        )}

        {/* Step-down Transformer Tanks & Copper Bushings */}
        {[-1.5, 1.2].map((tx, idx) => (
          <group key={idx} position={[tx, 0.2, -0.5]}>
            <mesh position={[0, 0.9, 0]} castShadow>
              <boxGeometry args={[1.6, 1.8, 1.6]} />
              <meshStandardMaterial
                color={substationTripped ? '#991B1B' : state.transformerTempC > 80 ? '#D97706' : '#475569'}
                metalness={0.5}
              />
            </mesh>
            <mesh position={[-0.4, 2.2, 0]}>
              <cylinderGeometry args={[0.14, 0.22, 0.9, 10]} />
              <meshStandardMaterial color="#B45309" metalness={0.7} />
            </mesh>
            <mesh position={[0.4, 2.2, 0]}>
              <cylinderGeometry args={[0.14, 0.22, 0.9, 10]} />
              <meshStandardMaterial color="#B45309" metalness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Microgrid BESS Battery Storage Containers (Lit Green when deployed) */}
        <group position={[0, 0.2, 2.1]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[4.4, 1.1, 1.2]} />
            <meshStandardMaterial color={hasBess ? '#10B981' : '#E2E8F0'} metalness={0.3} />
          </mesh>
        </group>

        <Text
          position={[0, 3.5, 0]}
          fontSize={0.42}
          color={substationTripped ? '#EF4444' : '#FBBF24'}
          anchorX="center"
        >
          {substationTripped ? '⚠ SUBSTATION TRIPPED' : `⚡ 400kV SUBSTATION (${state.transformerTempC}°C)`}
        </Text>
      </group>

      {/* 5. HIGH-VOLTAGE LATTICE PYLONS, UTILITY POLES & CATENARY TRANSMISSION LINES */}
      {/* Lattice Pylon 1 near Substation (-22, 0, -2) & Pylon 2 near Wind Farm (22, 0, -2) */}
      {[
        [-22, 0, -2],
        [-22, 0, 15],
        [22, 0, -2],
      ].map(([px, py, pz], idx) => (
        <group key={idx} position={[px, py, pz]}>
          <mesh position={[0, 4.2, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.85, 8.4, 4]} />
            <meshStandardMaterial color="#94A3B8" wireframe />
          </mesh>
          <mesh position={[0, 7.6, 0]}>
            <boxGeometry args={[2.6, 0.18, 0.18]} />
            <meshStandardMaterial color="#64748B" />
          </mesh>
        </group>
      ))}

      {/* Real Sagged Catenary Power Lines connecting Wind Farm -> City -> Substation */}
      <PowerTransmissionCable
        start={[22, 7.6, -2]}
        end={[-22, 7.6, -2]}
        sag={1.5}
        color={substationTripped ? '#EF4444' : '#FBBF24'}
      />
      <PowerTransmissionCable
        start={[-22, 7.6, -2]}
        end={[-19.5, 2.8, 7.5]}
        sag={0.6}
        color={substationTripped ? '#EF4444' : '#38BDF8'}
      />
      <PowerTransmissionCable
        start={[-22, 7.6, -2]}
        end={[-22, 7.6, 15]}
        sag={0.9}
        color={substationTripped ? '#EF4444' : '#FBBF24'}
      />

      {/* Streetlight Utility Poles along Boulevard */}
      {[-16, -10, -1, 4, 19].map((x) => (
        <group key={x} position={[x, 0, 3.2]}>
          <mesh position={[0, 1.8, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 3.6, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 3.55, -0.35]}>
            <boxGeometry args={[0.15, 0.1, 0.7]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 3.48, -0.6]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshBasicMaterial
              color={
                substationTripped
                  ? '#1E293B'
                  : isNight || state.streetlightBrightness > 50
                  ? '#FEF08A'
                  : '#E2E8F0'
              }
            />
          </mesh>
        </group>
      ))}

      {/* 6. CLEAN ENERGY RIDGE: WIND TURBINES & SOLAR PANEL ARRAY FARM */}
      {[
        { pos: [23.5, 0, -5] as [number, number, number], ref: turbine1Ref, id: 'turbine_1' },
        { pos: [24.2, 0, 4.5] as [number, number, number], ref: turbine2Ref, id: 'turbine_2' },
      ].map((t) => (
        <group
          key={t.id}
          position={t.pos}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'wind_turbine',
              name: 'Clean Energy Wind Turbine Generator',
              category: 'Renewable Energy',
              position: t.pos,
              status: state.windSpeedKmh > 95 ? 'warning' : 'nominal',
              description:
                'Variable-pitch horizontal-axis wind turbine converting kinetic wind energy into grid-synchronized AC power.',
              specifications: {
                'Wind Velocity': `${state.windSpeedKmh} km/h`,
                'Combined Wind Output': `${state.windGenerationKW} kW`,
                'Rotor Protection': state.windSpeedKmh > 95 ? 'FEATHERED BRAKE ENGAGED' : 'Active Tracking',
              },
              cascadeRisk: 'Gales above 95 km/h force safety cut-out braking to prevent blade fatigue.',
            });
          }}
        >
          <mesh position={[0, 4.0, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.28, 8.0, 12]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
          </mesh>
          <mesh position={[0, 8.0, 0.25]}>
            <boxGeometry args={[0.55, 0.45, 0.95]} />
            <meshStandardMaterial color="#E2E8F0" />
          </mesh>
          <group ref={t.ref} position={[0, 8.0, 0.8]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.12]}>
              <coneGeometry args={[0.24, 0.45, 12]} />
              <meshStandardMaterial color="#FF936B" />
            </mesh>
            {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
              <group key={i} rotation={[0, 0, ang]}>
                <mesh position={[0, 1.85, 0]}>
                  <boxGeometry args={[0.18, 3.7, 0.05]} />
                  <meshStandardMaterial color={state.windSpeedKmh > 95 ? '#FCA5A5' : '#FFFFFF'} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      ))}

      {/* Photovoltaic Solar Panel Array Farm (22, 0, 11) */}
      <group position={[22, 0, 11]}>
        {[-1.8, 0, 1.8].map((ox, xi) =>
          [-2.2, 0, 2.2].map((oz, zi) => (
            <group key={`${xi}-${zi}`} position={[ox, 0, oz]}>
              <mesh position={[0, 0.4, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.8, 6]} />
                <meshStandardMaterial color="#64748B" />
              </mesh>
              <mesh position={[0, 0.85, 0]} rotation={[0.45, 0, 0]} castShadow>
                <boxGeometry args={[1.4, 0.05, 1.4]} />
                <meshStandardMaterial map={textures.solarGrid} metalness={0.85} roughness={0.15} />
              </mesh>
            </group>
          ))
        )}
      </group>

      {/* 7. INSTANCED LOD TREES & ATMOSPHERIC RAIN PARTICLES */}
      <InstancedCityVegetation isDrought={isDrought} windSpeed={state.windSpeedKmh} />
      {(state.weather === 'rainy' || state.rainfallMMHr > 20) && (
        <RainParticles intensity={Math.max(30, state.rainfallMMHr)} />
      )}
    </group>
  );
};
