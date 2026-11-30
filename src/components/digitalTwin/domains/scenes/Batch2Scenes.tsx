import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { SceneComponentProps } from './Batch1Scenes';

// ============================================================================
// PART 6: WATER MANAGEMENT TWIN (Dam, 9-Stage Plant & Rainwater Harvesting)
// ============================================================================
export const WaterManagementScene: React.FC<SceneComponentProps> = ({
  state,
  reducedMotion,
  onSelectObject,
}) => {
  const turbineRef = useRef<THREE.Mesh>(null);
  const flowParticleRef = useRef<THREE.Group>(null);
  const flocPaddleRef = useRef<THREE.Mesh>(null);

  const isFixed = state.appliedSolutions.length > 0;
  const isOverflow = state.eventId === 'heavy_rain_spillway';
  const isContaminated = state.eventId === 'water_contamination';
  const isShortage = state.eventId === 'water_shortage' || state.eventId === 'groundwater_depletion';

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (turbineRef.current) {
      turbineRef.current.rotation.z += delta * 4.5;
    }
    if (flocPaddleRef.current) {
      flocPaddleRef.current.rotation.y += delta * 2.2;
    }
    if (flowParticleRef.current) {
      flowParticleRef.current.children.forEach((drop, idx) => {
        // Animate water visibly flowing sequentially across stages x = -11 -> +11
        const prog = (((t * 0.22 + idx * 0.14) % 1) + 1) % 1;
        drop.position.x = THREE.MathUtils.lerp(-11, 11, prog);
        drop.position.y = 0.75 + Math.sin(t * 4 + idx) * 0.08;
      });
    }
  });

  const treatmentStages = [
    { label: '1.Intake', color: isContaminated && !isFixed ? '#92400E' : '#78716C' },
    { label: '2.Screen', color: '#64748B' },
    { label: '3.Coagulate', color: '#854D0E' },
    { label: '4.Flocculate', color: '#A16207' },
    { label: '5.Sediment', color: '#0369A1' },
    { label: '6.Filter', color: '#0284C7' },
    { label: '7.Disinfect', color: '#22D3EE' },
    { label: '8.Storage', color: '#0EA5E9' },
    { label: '9.Distrib', color: '#38BDF8' },
  ];

  return (
    <group>
      {/* Concrete Hydro Dam, Reservoir, Spillways, Turbines & Control Room */}
      <group
        position={[-7, 0, -6.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'hydro_dam',
            name: 'Concrete Hydroelectric Dam & Spillways',
            category: 'Impoundment & Energy',
            status: isOverflow && !isFixed ? 'warning' : 'operational',
            description:
              'Mass concrete dam holding the mountain reservoir, radial spillway gates, hydroelectric turbine powerhouse, and control room.',
            specifications: {
              'Reservoir Level': isShortage && !isFixed ? '24% Low' : isOverflow ? '96% Spillway Open' : '84% Nominal',
              'Network Pressure': `${state.hydraulic.pressurePSI} PSI`,
            },
          });
        }}
      >
        <mesh position={[0, 2.0, 0]} castShadow>
          <boxGeometry args={[14, 4.0, 1.8]} />
          <meshStandardMaterial color="#94A3B8" />
        </mesh>
        {/* Reservoir Water behind Dam */}
        <mesh position={[0, isShortage && !isFixed ? 0.9 : 1.8, -3.5]}>
          <boxGeometry args={[14, isShortage && !isFixed ? 1.8 : 3.4, 5.2]} />
          <meshStandardMaterial color="#0284C7" transparent opacity={0.85} />
        </mesh>
        {/* Active Spillway Water Chutes */}
        {[-2.2, 2.2].map((sx, i) => (
          <mesh key={i} position={[sx, 1.5, 1.1]} rotation={[0.45, 0, 0]}>
            <boxGeometry args={[2.0, 3.4, 0.25]} />
            <meshStandardMaterial color={isOverflow || isFixed ? '#38BDF8' : '#0EA5E9'} transparent opacity={0.8} />
          </mesh>
        ))}
        {/* Hydro Turbine Spinning Wheel & Control Room */}
        <mesh ref={turbineRef} position={[5.2, 0.9, 1.2]}>
          <torusGeometry args={[0.65, 0.16, 8, 12]} />
          <meshStandardMaterial color="#38BDF8" />
        </mesh>
        <mesh position={[-5.4, 3.0, 1.2]}>
          <boxGeometry args={[2.4, 1.8, 1.6]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
      </group>

      {/* Downstream River */}
      <mesh position={[-7, 0.02, 4.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 14]} />
        <meshStandardMaterial color="#0284C7" />
      </mesh>

      {/* 9-STAGE WATER TREATMENT PLANT (Visible Sequential Flow) */}
      <group
        position={[0, 0, 1.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'water_treatment_9stage',
            name: '9-Stage Water Treatment Train',
            category: 'Water Purification',
            status: isContaminated && !isFixed ? 'alert' : 'operational',
            description:
              'Complete 9-stage visible water purification: 1.Intake -> 2.Screening -> 3.Coagulation -> 4.Flocculation -> 5.Sedimentation -> 6.Filtration -> 7.Disinfection -> 8.Storage -> 9.Distribution.',
            specifications: { 'Effluent Clarity': isContaminated && !isFixed ? 'Alert (>5 NTU)' : '<0.2 NTU Crystal Clear' },
          });
        }}
      >
        {treatmentStages.map((stg, idx) => {
          const bx = -10.8 + idx * 2.7;
          return (
            <group key={stg.label} position={[bx, 0, 0]}>
              <mesh position={[0, 0.45, 0]} castShadow>
                <cylinderGeometry args={[1.05, 1.05, 0.9, 18]} />
                <meshStandardMaterial color="#CBD5E1" />
              </mesh>
              <mesh position={[0, 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.92, 18]} />
                <meshStandardMaterial color={stg.color} />
              </mesh>
              {idx === 3 && (
                <mesh ref={flocPaddleRef} position={[0, 0.98, 0]}>
                  <boxGeometry args={[1.4, 0.08, 0.14]} />
                  <meshStandardMaterial color="#FFFFFF" />
                </mesh>
              )}
              <Text position={[0, 1.35, 0]} fontSize={0.26} color="#1E293B" anchorX="center">
                {stg.label}
              </Text>
            </group>
          );
        })}

        {/* Animated Water Droplets Moving Stage 1 -> Stage 9 */}
        <group ref={flowParticleRef}>
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh key={i} position={[-10 + i * 2.5, 0.85, 0]}>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
          ))}
        </group>
      </group>

      {/* RAINWATER HARVESTING HOUSE (Rooftop, Gutters, Downpipe, Filter, Tank & Groundwater Recharge Pit) */}
      <group
        position={[9.5, 0, -5.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'rainwater_house',
            name: 'Rooftop Rainwater Harvesting & Recharge House',
            category: 'Decentralized Water Harvesting',
            status: 'operational',
            description:
              'Captures rooftop rainfall via sloped gutters and downpipes through a sand/gravel filter into a clean storage tank and deep groundwater recharge pit.',
            specifications: { 'Aquifer Recharge': isFixed ? '+45,000 L/season' : 'Active Filter', Tank: '10,000 L Cistern' },
          });
        }}
      >
        {/* House Body & Pitched Roof */}
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[4.2, 2.2, 3.6]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.3, 1.4, 4]} />
          <meshStandardMaterial color="#DC2626" />
        </mesh>
        {/* Roof Gutter & Downpipe */}
        <mesh position={[2.15, 2.05, 0]}>
          <boxGeometry args={[0.16, 0.16, 3.7]} />
          <meshStandardMaterial color="#38BDF8" />
        </mesh>
        <mesh position={[2.25, 1.1, 1.5]}>
          <cylinderGeometry args={[0.09, 0.09, 2.0, 8]} />
          <meshStandardMaterial color="#38BDF8" />
        </mesh>
        {/* Filter Unit, Storage Tank & Groundwater Recharge Pit */}
        <mesh position={[3.2, 0.5, 1.5]}>
          <boxGeometry args={[0.9, 1.0, 0.9]} />
          <meshStandardMaterial color="#10B981" />
        </mesh>
        <mesh position={[4.5, 0.8, 1.5]}>
          <cylinderGeometry args={[0.75, 0.75, 1.6, 14]} />
          <meshStandardMaterial color="#0EA5E9" />
        </mesh>
        <mesh position={[4.5, 0.05, -0.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.1, 18]} />
          <meshStandardMaterial color="#0284C7" />
        </mesh>
      </group>

      {/* Elevated Overhead Municipal Water Tank */}
      <group
        position={[11.5, 0, 7.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'booster_pumps',
            name: 'Elevated Overhead Water Tower & Booster Pumps',
            category: 'Municipal Distribution',
            status: state.hydraulic.pressurePSI < 40 && !isFixed ? 'alert' : 'operational',
            description: 'Overhead storage reservoir providing gravity hydraulic head across city pipelines.',
            specifications: { Pressure: `${state.hydraulic.pressurePSI} PSI`, Bypass: isFixed ? 'GREEN BYPASS ACTIVE' : 'Standard' },
          });
        }}
      >
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.5, 0.65, 4.4, 12]} />
          <meshStandardMaterial color="#94A3B8" />
        </mesh>
        <mesh position={[0, 4.8, 0]}>
          <cylinderGeometry args={[1.6, 1.4, 1.6, 16]} />
          <meshStandardMaterial color={isFixed ? '#10B981' : '#38BDF8'} />
        </mesh>
      </group>

      <Text position={[0, 5.8, -5]} fontSize={0.44} color="#1E293B" anchorX="center">
        WATER MANAGEMENT: HYDRO DAM, 9-STAGE TREATMENT &amp; RAINWATER HARVESTING
      </Text>
    </group>
  );
};

// ============================================================================
// PART 7: SMART AGRICULTURE TWIN (Peaceful Indian Village Farm & IoT Tools)
// ============================================================================
export const SmartAgricultureScene: React.FC<SceneComponentProps> = ({
  state,
  reducedMotion,
  onSelectObject,
}) => {
  const droneRef = useRef<THREE.Group>(null);
  const sprinklerRef = useRef<THREE.Group>(null);
  const windCupRef = useRef<THREE.Group>(null);

  const isFixed = state.appliedSolutions.length > 0;
  const isDrought = state.eventId === 'drought_heat';
  const isDisease = state.eventId === 'crop_disease' || state.eventId === 'pest_infestation';
  const isFlood = state.eventId === 'excessive_rain_flood';

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (droneRef.current) {
      droneRef.current.position.x = Math.sin(t * 0.7) * 5.0 - 2.0;
      droneRef.current.position.z = Math.cos(t * 0.9) * 3.2 - 2.0;
      droneRef.current.position.y = 3.4 + Math.sin(t * 3) * 0.16;
    }
    if (sprinklerRef.current) {
      sprinklerRef.current.rotation.y += delta * (state.eventId === 'irrigation_pump_failure' && !isFixed ? 0 : 2.2);
    }
    if (windCupRef.current) {
      windCupRef.current.rotation.y += delta * 4.2;
    }
  });

  return (
    <group>
      {/* Green Crop Fields (Indian Paddy/Wheat Rows) */}
      {[-7.5, -5.0, -2.5, 0.0, 2.5].map((cx, i) => (
        <mesh key={i} position={[cx, 0.16, -2.5]} castShadow>
          <boxGeometry args={[1.6, 0.32, 11]} />
          <meshStandardMaterial
            color={
              isFixed
                ? '#22C55E'
                : isDrought
                ? '#A16207'
                : isDisease && i === 2
                ? '#EAB308'
                : isFlood
                ? '#0EA5E9'
                : '#16A34A'
            }
          />
        </mesh>
      ))}

      {/* Drip Irrigation Lines & Rotating Solar Sprinkler */}
      <group
        position={[-2.5, 0, -2.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'drip_irrigation',
            name: 'Solar-Powered Drip & Sprinkler Irrigation',
            category: 'Precision Irrigation',
            status: isDrought && !isFixed ? 'warning' : 'operational',
            description: 'Micro-drip emitter lines + rotating sprinklers powered by village solar pump panels.',
            specifications: { Efficiency: '92% Root Delivery', Power: 'Solar PV DC Pump' },
          });
        }}
      >
        {[-1.2, 0, 1.2].map((dx, i) => (
          <mesh key={i} position={[dx, 0.34, 0]}>
            <boxGeometry args={[0.08, 0.05, 10.6]} />
            <meshStandardMaterial color="#0EA5E9" />
          </mesh>
        ))}
        <group ref={sprinklerRef} position={[0, 1.1, 0]}>
          <mesh position={[0, -0.5, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 1.0, 8]} />
            <meshStandardMaterial color="#CBD5E1" />
          </mesh>
          <mesh>
            <boxGeometry args={[2.2, 0.06, 0.08]} />
            <meshStandardMaterial color="#38BDF8" />
          </mesh>
        </group>
      </group>

      {/* IoT Soil Moisture, pH & Temperature Sensors */}
      {[-6.5, -2.5, 1.5].map((sx, i) => (
        <group
          key={i}
          position={[sx, 0.45, 2.2]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'soil_sensors',
              name: `IoT Soil Moisture, pH & Temp Probe #${i + 1}`,
              category: 'Precision Sensing',
              status: isDrought && !isFixed ? 'alert' : 'operational',
              description: 'Real-time root-zone capacitance moisture, pH, and temperature LoRaWAN sensor.',
              specifications: {
                Moisture: isDrought && !isFixed ? '10% (Wilting)' : '29% (Optimal)',
                pH: '6.6 Neutral',
                Temp: `${state.ambientTempC}°C`,
              },
            });
          }}
        >
          <mesh>
            <cylinderGeometry args={[0.06, 0.06, 0.9, 8]} />
            <meshStandardMaterial color="#E2E8F0" />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshBasicMaterial color={isDrought && !isFixed ? '#EF4444' : '#10B981'} />
          </mesh>
        </group>
      ))}

      {/* Traditional Farmer House, Peaceful Courtyard & Charpai (खाट) */}
      <group
        position={[9.0, 0, -4.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'village_home_charpai',
            name: 'Indian Farmer Homestead, Courtyard & Traditional Charpai (खाट)',
            category: 'Village Habitat',
            status: 'operational',
            description: 'Terracotta-roofed farmhouse with shaded courtyard, woven wooden charpai, and grain storage.',
            specifications: { Architecture: 'Natural Cross-Ventilated Brick & Clay Tile', Courtyard: 'Neem Shade + Charpai' },
          });
        }}
      >
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[4.4, 2.4, 3.8]} />
          <meshStandardMaterial color="#FEF3C7" />
        </mesh>
        <mesh position={[0, 2.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.4, 1.2, 4]} />
          <meshStandardMaterial color="#C2410C" />
        </mesh>
        {/* Peaceful Courtyard Floor */}
        <mesh position={[-3.2, 0.05, 1.5]} receiveShadow>
          <boxGeometry args={[3.6, 0.1, 4.2]} />
          <meshStandardMaterial color="#D6D3D1" />
        </mesh>
        {/* Traditional Woven Charpai (खाट) */}
        <group position={[-3.2, 0.32, 1.5]}>
          <mesh>
            <boxGeometry args={[1.4, 0.08, 2.0]} />
            <meshStandardMaterial color="#D97706" />
          </mesh>
          {[
            [-0.6, -0.15, -0.85],
            [0.6, -0.15, -0.85],
            [-0.6, -0.15, 0.85],
            [0.6, -0.15, 0.85],
          ].map((pos, li) => (
            <mesh key={li} position={pos as [number, number, number]}>
              <cylinderGeometry args={[0.04, 0.04, 0.3, 6]} />
              <meshStandardMaterial color="#78350F" />
            </mesh>
          ))}
        </group>
      </group>

      {/* Small Village Pond & Solar Irrigation Array */}
      <mesh position={[9.5, 0.04, 4.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.0, 24]} />
        <meshStandardMaterial color={isDrought && !isFixed ? '#78716C' : '#0EA5E9'} />
      </mesh>
      <mesh position={[5.6, 0.9, 4.8]} rotation={[0.45, 0, 0]}>
        <boxGeometry args={[2.2, 0.08, 1.4]} />
        <meshStandardMaterial color="#1E3A8A" />
      </mesh>

      {/* Red Smart Tractor & Farm Cow */}
      <group position={[-11.5, 0, 3.8]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[2.1, 0.9, 1.2]} />
          <meshStandardMaterial color="#DC2626" />
        </mesh>
        <mesh position={[-0.6, 0.45, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.25, 14]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[-0.6, 0.45, -0.7]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.25, 14]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      </group>
      {/* Village Farm Cow near Homestead */}
      <group position={[5.2, 0.45, -1.8]}>
        <mesh>
          <boxGeometry args={[1.1, 0.65, 0.55]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0.65, 0.25, 0]}>
          <boxGeometry args={[0.38, 0.38, 0.36]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
      </group>

      {/* Shady Neem Trees */}
      {[
        [12.5, 0, -1.5],
        [4.8, 0, -6.5],
        [-12.2, 0, -6.0],
      ].map((pos, ti) => (
        <group key={ti} position={pos as [number, number, number]}>
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.18, 0.25, 2.2, 8]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
          <mesh position={[0, 2.7, 0]}>
            <sphereGeometry args={[1.3, 12, 10]} />
            <meshStandardMaterial color="#15803D" />
          </mesh>
        </group>
      ))}

      {/* Automated Weather Station */}
      <group
        position={[4.5, 0, 1.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'weather_station',
            name: 'Village Micro-Weather Station',
            category: 'Climate Telemetry',
            status: 'operational',
            description: 'Tracks wind velocity, air temperature, humidity, and rainfall intensity.',
            specifications: { Wind: `${state.windSpeedKmh} km/h`, Rain: `${state.rainfallMMHr} mm/hr` },
          });
        }}
      >
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 3.0, 8]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        <group ref={windCupRef} position={[0, 3.1, 0]}>
          <mesh>
            <boxGeometry args={[0.9, 0.05, 0.08]} />
            <meshStandardMaterial color="#38BDF8" />
          </mesh>
        </group>
      </group>

      {/* Hovering Agricultural NDVI Drone */}
      <group
        ref={droneRef}
        position={[-2, 3.4, -2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'agri_drone',
            name: 'Agricultural NDVI Monitoring Drone',
            category: 'Aerial Scouting',
            status: isDisease && !isFixed ? 'warning' : 'operational',
            description: 'Scans green crops for moisture stress, nutrient deficiency, pests, and blight.',
            specifications: { Sensor: 'Multispectral NDVI', Action: isFixed ? 'Targeted Bio-Spray Complete' : 'Scanning Grid' },
          });
        }}
      >
        <mesh>
          <boxGeometry args={[0.8, 0.16, 0.5]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, -1.3, 0]}>
          <coneGeometry args={[1.1, 2.4, 16, 1, true]} />
          <meshBasicMaterial color={isDisease && !isFixed ? '#FACC15' : '#22C55E'} transparent opacity={0.18} side={THREE.DoubleSide} />
        </mesh>
      </group>

      <Text position={[0, 4.8, -5]} fontSize={0.42} color="#1E293B" anchorX="center">
        INDIAN VILLAGE SMART FARM, CHARPAI, SOLAR IRRIGATION &amp; DRONE
      </Text>
    </group>
  );
};

// ============================================================================
// PART 8: OCEAN PORT TWIN (Moving Ocean, Container Ship, Cranes & Lighthouse)
// ============================================================================
export const OceanPortScene: React.FC<SceneComponentProps> = ({
  state,
  reducedMotion,
  onSelectObject,
}) => {
  const oceanRef = useRef<THREE.Mesh>(null);
  const shipRef = useRef<THREE.Group>(null);
  const craneTrolleyRef = useRef<THREE.Mesh>(null);
  const lighthouseBeamRef = useRef<THREE.Mesh>(null);
  const truckRef = useRef<THREE.Mesh>(null);

  const isFixed = state.appliedSolutions.length > 0;
  const isRoughSea = state.eventId === 'coastal_surge' || state.windSpeedKmh > 60;
  const craneLocked = state.eventId === 'crane_failure' && !isFixed;

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (oceanRef.current) {
      oceanRef.current.position.y = -0.15 + Math.sin(t * 1.6) * (isRoughSea && !isFixed ? 0.35 : 0.08);
    }
    if (shipRef.current) {
      shipRef.current.rotation.x = Math.sin(t * 1.8) * (isRoughSea && !isFixed ? 0.07 : 0.01);
      shipRef.current.position.y = 0.85 + Math.sin(t * 1.6) * (isRoughSea && !isFixed ? 0.25 : 0.06);
    }
    if (craneTrolleyRef.current && !craneLocked) {
      craneTrolleyRef.current.position.z = -1.5 + Math.sin(t * 1.1) * 2.5;
    }
    if (lighthouseBeamRef.current) {
      lighthouseBeamRef.current.rotation.y += delta * 1.2;
    }
    if (truckRef.current) {
      truckRef.current.position.x = ((((t * 2.5) % 24) + 24) % 24) - 12;
    }
  });

  return (
    <group>
      {/* Moving Harbour Ocean */}
      <mesh ref={oceanRef} position={[0, -0.15, -6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[38, 18]} />
        <meshStandardMaterial color="#0369A1" roughness={0.18} metalness={0.45} />
      </mesh>

      {/* Concrete Quay Dock + Deployable Seawall */}
      <mesh position={[0, 0.35, 6]} receiveShadow>
        <boxGeometry args={[34, 0.7, 12]} />
        <meshStandardMaterial color="#64748B" />
      </mesh>
      {isFixed && (
        <mesh position={[0, 1.3, 0.2]}>
          <boxGeometry args={[34, 1.8, 0.4]} />
          <meshStandardMaterial color="#10B981" />
        </mesh>
      )}

      {/* Detailed Container Ship (Bridge, Holds, Stacked Containers, Radar, Anchor) */}
      <group
        ref={shipRef}
        position={[-2, 0.85, -4.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'container_ship',
            name: 'Deepwater Container Vessel (Bridge, Holds, Radar & Propeller)',
            category: 'Maritime Vessel',
            status: isRoughSea && !isFixed ? 'warning' : 'operational',
            description: '24,000 TEU vessel equipped with navigation bridge, radar mast, stacked containers, and bow anchor.',
            specifications: { SeaState: isRoughSea && !isFixed ? 'Heavy Swell Roll' : 'Calm Mooring' },
          });
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[16, 1.6, 3.8]} />
          <meshStandardMaterial color="#B91C1C" />
        </mesh>
        {/* Ship Bridge & Radar */}
        <mesh position={[-6.2, 1.8, 0]}>
          <boxGeometry args={[2.2, 2.2, 3.2]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        {/* Stacked Colorful TEU Containers */}
        {[-3, -0.5, 2, 4.5].map((cx, i) => (
          <mesh key={i} position={[cx, 1.25, 0]}>
            <boxGeometry args={[2.1, 0.9, 3.0]} />
            <meshStandardMaterial color={['#2563EB', '#F59E0B', '#10B981', '#0EA5E9'][i]} />
          </mesh>
        ))}
      </group>

      {/* Dual Ship-to-Shore Gantry Cranes */}
      {[-3.5, 3.5].map((gx, i) => (
        <group
          key={i}
          position={[gx, 0.7, 1.2]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'gantry_cranes',
              name: `Ship-to-Shore Gantry Crane #${i + 1}`,
              category: 'Cargo Handling',
              status: craneLocked ? 'alert' : 'operational',
              description: 'Box-girder crane transferring 40-ton steel containers between vessel and dockside trucks.',
              specifications: { Productivity: craneLocked ? 'HOIST LOCKED' : '38 moves/hr' },
            });
          }}
        >
          <mesh position={[-0.8, 2.6, 0]}>
            <boxGeometry args={[0.35, 5.2, 0.35]} />
            <meshStandardMaterial color={craneLocked ? '#EF4444' : '#2563EB'} />
          </mesh>
          <mesh position={[0.8, 2.6, 0]}>
            <boxGeometry args={[0.35, 5.2, 0.35]} />
            <meshStandardMaterial color={craneLocked ? '#EF4444' : '#2563EB'} />
          </mesh>
          <mesh position={[0, 5.1, -2.6]}>
            <boxGeometry args={[2.2, 0.4, 9.2]} />
            <meshStandardMaterial color="#3B82F6" />
          </mesh>
          {i === 0 && (
            <mesh ref={craneTrolleyRef} position={[0, 4.3, -1.5]}>
              <boxGeometry args={[1.6, 0.6, 1.8]} />
              <meshStandardMaterial color="#F59E0B" />
            </mesh>
          )}
        </group>
      ))}

      {/* Coastal Striped Lighthouse with Sweeping Light Beam */}
      <group
        position={[-13.5, 0.7, -0.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'harbour_lighthouse',
            name: 'Harbour Control Tower & Coastal Lighthouse',
            category: 'Maritime Navigation',
            status: 'operational',
            description: 'Rotating optical Fresnel beacon and vessel traffic radar guiding ships safely through harbour channels.',
            specifications: { Range: '22 Nautical Miles', Radar: 'X-Band Active' },
          });
        }}
      >
        <mesh position={[0, 2.6, 0]}>
          <cylinderGeometry args={[0.55, 0.9, 5.2, 16]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0, 5.4, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.8, 12]} />
          <meshBasicMaterial color="#FDE047" />
        </mesh>
        <mesh ref={lighthouseBeamRef} position={[0, 5.4, 0]}>
          <coneGeometry args={[1.8, 10, 12, 1, true]} />
          <meshBasicMaterial color="#FEF08A" transparent opacity={0.18} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Warehouses, Customs Gate & Moving Cargo Truck */}
      <mesh position={[9.5, 2.0, 6.8]} castShadow>
        <boxGeometry args={[7.5, 2.8, 4.2]} />
        <meshStandardMaterial color="#E2E8F0" />
      </mesh>
      <mesh ref={truckRef} position={[0, 1.1, 3.8]} castShadow>
        <boxGeometry args={[2.0, 0.8, 0.9]} />
        <meshStandardMaterial color="#F59E0B" />
      </mesh>

      {/* Channel Navigation Buoys */}
      {[-9, 8].map((bx, i) => (
        <mesh key={i} position={[bx, 0.4, -10.5]}>
          <coneGeometry args={[0.35, 1.0, 10]} />
          <meshStandardMaterial color={i === 0 ? '#10B981' : '#EF4444'} />
        </mesh>
      ))}

      <Text position={[0, 6.5, 0]} fontSize={0.44} color="#FFFFFF" anchorX="center">
        OCEAN SEAPORT, CONTAINER SHIP, GANTRY CRANES &amp; LIGHTHOUSE
      </Text>
    </group>
  );
};

// ============================================================================
// PART 9: RAILWAY NETWORK TWIN (Station, Signals, Overbridge & Moving Train)
// ============================================================================
export const RailwayNetworkScene: React.FC<SceneComponentProps> = ({
  state,
  reducedMotion,
  onSelectObject,
}) => {
  const trainRef = useRef<THREE.Group>(null);
  const isFixed = state.appliedSolutions.length > 0;
  const isSignalRed = (state.eventId === 'signal_failure' || state.eventId === 'track_obstruction') && !isFixed;
  const isPowerOut = !state.mainGridAvailable && !isFixed;
  const trainStopped = isSignalRed || isPowerOut;

  useFrame((_, delta) => {
    if (reducedMotion || trainStopped) return;
    if (trainRef.current) {
      trainRef.current.position.x += delta * 4.5;
      if (trainRef.current.position.x > 16) trainRef.current.position.x = -16;
    }
  });

  return (
    <group>
      {/* Twin Ballast Rail Corridor & Steel Rails */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[36, 0.14, 4.2]} />
        <meshStandardMaterial color="#57534E" />
      </mesh>
      {[-0.6, 0.6].map((rz, i) => (
        <mesh key={i} position={[0, 0.16, rz]}>
          <boxGeometry args={[36, 0.06, 0.08]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
        </mesh>
      ))}

      {/* Overhead 25kV Catenary Electric Gantries & Wires */}
      {[-12, -4, 4, 12].map((gx, i) => (
        <group key={i} position={[gx, 0, -2.2]}>
          <mesh position={[0, 1.9, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 3.8, 8]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
          <mesh position={[0, 3.6, 1.8]}>
            <boxGeometry args={[0.1, 0.1, 3.8]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.3, 0]}>
        <boxGeometry args={[36, 0.04, 0.05]} />
        <meshBasicMaterial color={isPowerOut ? '#EF4444' : '#38BDF8'} />
      </mesh>

      {/* Automated Block Track Signal Mast */}
      <group
        position={[-9.5, 0, -2.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'rail_signals',
            name: 'Fail-Safe Automated Block Signal & Switches',
            category: 'Railway Safety',
            status: isSignalRed ? 'alert' : 'operational',
            description: 'Axle-counter interlocked track signal automatically dropping to RED upon any circuit or track obstruction.',
            specifications: { Aspect: isSignalRed ? 'RED (HOLD)' : 'GREEN (PROCEED)', Mode: 'Fail-Safe Interlocking' },
          });
        }}
      >
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.08, 0.1, 3.2, 8]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0, 2.9, 0.2]}>
          <sphereGeometry args={[0.24, 12, 12]} />
          <meshBasicMaterial color={isSignalRed ? '#EF4444' : '#10B981'} />
        </mesh>
      </group>

      {/* Multi-Coach Electric Train (Locomotive + Pantograph + Passenger Coaches + Bogies) */}
      <group
        ref={trainRef}
        position={[-4, 0.62, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'electric_locomotive',
            name: 'Electric Express Train (Locomotive, Pantograph & Coaches)',
            category: 'Rolling Stock',
            status: trainStopped ? 'warning' : 'operational',
            description: 'High-efficiency AC traction locomotive drawing 25kV via roof pantograph, pulling passenger coaches on steel bogies.',
            specifications: { Speed: trainStopped ? '0 km/h (Held at Signal/Power)' : '110 km/h Cruise', Power: isPowerOut ? 'OFFLINE' : '25kV AC Active' },
          });
        }}
      >
        {/* Locomotive */}
        <mesh position={[3.6, 0.1, 0]} castShadow>
          <boxGeometry args={[3.0, 1.0, 1.15]} />
          <meshStandardMaterial color="#2563EB" />
        </mesh>
        {/* Roof Pantograph */}
        <mesh position={[3.6, 1.4, 0]}>
          <boxGeometry args={[0.7, 1.4, 0.4]} />
          <meshStandardMaterial color="#CBD5E1" wireframe />
        </mesh>
        {/* Passenger Coaches */}
        {[-3.4, 0.1].map((cx, i) => (
          <mesh key={i} position={[cx, 0.05, 0]} castShadow>
            <boxGeometry args={[3.1, 0.92, 1.1]} />
            <meshStandardMaterial color="#F8FAFC" />
          </mesh>
        ))}
      </group>

      {/* Covered Station Platform, Station Building & Foot Overbridge */}
      <mesh position={[0, 0.4, 3.8]} castShadow>
        <boxGeometry args={[20, 0.8, 4.4]} />
        <meshStandardMaterial color="#94A3B8" />
      </mesh>
      <mesh position={[0, 2.9, 3.8]} castShadow>
        <boxGeometry args={[18, 0.22, 4.0]} />
        <meshStandardMaterial color="#3B82F6" />
      </mesh>
      {/* Station Ticket Building */}
      <mesh position={[0, 1.8, 7.2]} castShadow>
        <boxGeometry args={[10, 2.8, 3.0]} />
        <meshStandardMaterial color="#E2E8F0" />
      </mesh>
      {/* Pedestrian Foot Overbridge Across Tracks */}
      <group
        position={[7.5, 0, 1.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'foot_overbridge',
            name: 'Covered Pedestrian Foot Overbridge',
            category: 'Station Safety',
            status: 'operational',
            description: 'Elevated steel truss walkway routing passengers safely above live 25kV railway tracks.',
            specifications: { Clearance: '6.2m above rail head', Width: '4.0m' },
          });
        }}
      >
        <mesh position={[0, 4.4, 0]}>
          <boxGeometry args={[2.2, 0.28, 7.8]} />
          <meshStandardMaterial color="#64748B" />
        </mesh>
        <mesh position={[0, 2.2, -3.5]}>
          <boxGeometry args={[1.6, 4.4, 0.6]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, 2.2, 3.5]}>
          <boxGeometry args={[1.6, 4.4, 0.6]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      </group>

      <Text position={[0, 5.2, 3.8]} fontSize={0.42} color="#1E293B" anchorX="center">
        RAILWAY STATION, CATENARY SIGNALS &amp; EXPRESS TRAIN
      </Text>
    </group>
  );
};
