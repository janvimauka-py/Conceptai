import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { SmartCityState, InspectableTwinObject } from '../../../types/digitalTwin';

interface SmartCityCanvasProps {
  state: SmartCityState;
  onSelectObject: (obj: InspectableTwinObject) => void;
}

// Moving vehicle component
const MovingVehicle: React.FC<{
  initialX: number;
  initialZ: number;
  direction: 'x' | 'z';
  speed: number;
  color: string;
  isBus?: boolean;
}> = ({ initialX, initialZ, direction, speed, color, isBus }) => {
  const meshRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    if (direction === 'x') {
      meshRef.current.position.x += speed * delta * 5;
      if (meshRef.current.position.x > 18) meshRef.current.position.x = -18;
    } else {
      meshRef.current.position.z += speed * delta * 5;
      if (meshRef.current.position.z > 18) meshRef.current.position.z = -18;
    }
  });

  return (
    <group ref={meshRef} position={[initialX, 0.2, initialZ]}>
      <mesh castShadow>
        <boxGeometry args={isBus ? [1.8, 0.6, 0.7] : [0.9, 0.35, 0.5]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
      </mesh>
    </group>
  );
};

export const SmartCityCanvas: React.FC<SmartCityCanvasProps> = ({ state, onSelectObject }) => {
  // Vehicle calculation based on traffic density and signal state
  const vehicleSpeed =
    state.trafficSignalState === 'red'
      ? 0.05
      : state.trafficSignalState === 'yellow'
      ? 0.4
      : 1.2;

  const vehicleCount = Math.max(4, Math.round((state.trafficDensity / 100) * 16));

  const vehicles = useMemo(() => {
    const arr = [];
    const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'];
    for (let i = 0; i < vehicleCount; i++) {
      const isX = i % 2 === 0;
      arr.push({
        id: `veh_${i}`,
        initialX: isX ? (i * 3) - 15 : 0,
        initialZ: !isX ? (i * 3) - 15 : 0,
        direction: (isX ? 'x' : 'z') as 'x' | 'z',
        speed: (0.8 + (i % 3) * 0.3) * vehicleSpeed,
        color: colors[i % colors.length],
        isBus: i % 4 === 0,
      });
    }
    return arr;
  }, [vehicleCount, vehicleSpeed]);

  const isNight = state.weather === 'night';
  const isRain = state.weather === 'rainy';
  const isHeatwave = state.weather === 'heatwave';

  // Weather background color
  const bgColor = isNight ? '#0B0F19' : isRain ? '#94A3B8' : isHeatwave ? '#FFF7ED' : '#F1F5F9';

  return (
    <div className="relative w-full h-full rounded-card overflow-hidden bg-white shadow-soft border border-white/60">
      <Canvas
        shadows
        camera={{ position: [18, 16, 22], fov: 42 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
      >
        <color attach="background" args={[bgColor]} />
        <ambientLight intensity={isNight ? 0.25 : isRain ? 0.7 : 1.1} />
        <directionalLight
          position={[25, 35, 20]}
          intensity={isNight ? 0.3 : isHeatwave ? 2.0 : 1.4}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        {isNight && (
          <pointLight position={[0, 6, 0]} intensity={2.0} color="#38BDF8" distance={25} />
        )}

        {/* City Ground Base */}
        <mesh position={[0, -0.2, 0]} receiveShadow>
          <boxGeometry args={[44, 0.4, 44]} />
          <meshStandardMaterial color={isNight ? '#1E293B' : '#E2E8F0'} roughness={0.9} />
        </mesh>

        {/* Roads: Main Cross Avenue */}
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[40, 0.05, 4.5]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[4.5, 0.05, 40]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>

        {/* Road Markings */}
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[38, 0.2]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[38, 0.2]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>

        {/* Central Traffic Signal Post */}
        <group
          position={[3.2, 0, 3.2]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'traffic_controller',
              name: 'Central Arterial Traffic Controller',
              category: 'Smart Transportation',
              position: [3.2, 0, 3.2],
              description: 'Adaptive SCATS signal controller modulating junction phasing based on induction loop density sensors.',
              specifications: {
                State: state.trafficSignalState.toUpperCase(),
                'Loop Sensor Density': `${state.trafficDensity}%`,
                'Emergency Priority Queue': 'Active',
              },
              status: state.trafficSignalState === 'red' ? 'alert' : 'nominal',
            });
          }}
        >
          {/* Mast */}
          <mesh position={[0, 2, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 4, 16]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          {/* Signal Box */}
          <mesh position={[0, 3.6, 0]}>
            <boxGeometry args={[0.5, 1.2, 0.4]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          {/* Active Light Bulb */}
          <mesh position={[0, 3.6, 0.22]}>
            <sphereGeometry args={[0.2, 16, 16]} />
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

        {/* Moving Vehicles */}
        {vehicles.map((v) => (
          <MovingVehicle
            key={v.id}
            initialX={v.initialX}
            initialZ={v.initialZ}
            direction={v.direction}
            speed={v.speed}
            color={v.color}
            isBus={v.isBus}
          />
        ))}

        {/* 1. Municipal Hospital / Emergency Center */}
        <group
          position={[-8, 0, -8]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'hospital_center',
              name: 'St. Jude Municipal Hospital & Med Center',
              category: 'Public Infrastructure',
              position: [-8, 0, -8],
              description: 'Critical medical facility with Class-1 emergency backup generators and telemetry health link.',
              specifications: {
                Floors: 8,
                'Emergency Power Status': state.activeScenario === 'power_outage' ? 'UPS Backup Active' : 'Grid Nominal',
                'Water Consumption': `${state.waterPressurePSI > 40 ? '62 PSI Nominal' : 'Low Pressure Warning'}`,
              },
              status: state.activeScenario === 'power_outage' ? 'alert' : 'nominal',
            });
          }}
        >
          <mesh position={[0, 3.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[5, 7, 5]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
          </mesh>
          {/* Red Cross Sign */}
          <Text position={[0, 7.4, 2.52]} fontSize={0.65} color="#EF4444" anchorX="center">
            ✚ HOSPITAL
          </Text>
        </group>

        {/* 2. Commercial High-Rise with Rooftop Solar Panels */}
        <group
          position={[9, 0, -9]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'commercial_tower',
              name: 'Solaris Commercial Financial Tower',
              category: 'Commercial Energy',
              position: [9, 0, -9],
              description: 'Smart green tower equipped with bifacial monocrystalline solar arrays and smart HVAC micro-zoning.',
              specifications: {
                Floors: 14,
                'Solar Rooftop Output': `${state.solarGenerationKW} kW`,
                'Peak HVAC Draw': `${Math.round(state.gridPowerDemandKW * 0.18)} kW`,
              },
              status: 'nominal',
            });
          }}
        >
          <mesh position={[0, 6, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.5, 12, 5.5]} />
            <meshStandardMaterial color="#0284C7" metalness={0.6} roughness={0.2} />
          </mesh>
          {/* Rooftop Solar Arrays */}
          <mesh position={[0, 12.1, 0]} rotation={[-Math.PI / 8, 0, 0]}>
            <boxGeometry args={[4.2, 0.1, 4.2]} />
            <meshStandardMaterial color="#1E3A8A" metalness={0.8} roughness={0.1} />
          </mesh>
        </group>

        {/* 3. Electrical Distribution Substation */}
        <group
          position={[-11, 0, 8]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'grid_substation',
              name: 'High-Voltage Regional Substation (400kV)',
              category: 'Power Grid Infrastructure',
              position: [-11, 0, 8],
              description: 'Step-down substation linking bulk transmission power to urban distribution feeders with SCADA monitoring.',
              specifications: {
                'Current Demand': `${state.gridPowerDemandKW} kW`,
                'Transformer Core Temp': `${state.weather === 'heatwave' ? '74°C (High)' : '48°C'}`,
                'Grid Status': state.activeScenario === 'power_outage' ? 'TRIPPED' : 'ONLINE',
              },
              status: state.activeScenario === 'power_outage' ? 'alert' : 'nominal',
            });
          }}
        >
          <mesh position={[0, 1, 0]} castShadow>
            <boxGeometry args={[4, 2, 4]} />
            <meshStandardMaterial color="#475569" roughness={0.5} />
          </mesh>
          {/* Substation Coils */}
          <mesh position={[-1, 2.5, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 1.4, 16]} />
            <meshStandardMaterial color="#D97706" metalness={0.7} />
          </mesh>
          <mesh position={[1, 2.5, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 1.4, 16]} />
            <meshStandardMaterial color="#D97706" metalness={0.7} />
          </mesh>
          <Text position={[0, 3.6, 0]} fontSize={0.35} color="#FBBF24" anchorX="center">
            ⚡ SUBSTATION
          </Text>
        </group>

        {/* 4. Municipal Water Reservoir Tower */}
        <group
          position={[11, 0, 8]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'water_tower',
              name: 'Municipal Elevated Water Reservoir Tower',
              category: 'Hydraulic Infrastructure',
              position: [11, 0, 8],
              description: 'Gravity-fed potable water reservoir ensuring distribution pressure and emergency firefighting reserves.',
              specifications: {
                'Tank Level': `${state.waterReservoirLevel}%`,
                'Mains Pressure': `${state.waterPressurePSI} PSI`,
                'Water Quality TDS': '110 ppm (Clean)',
              },
              status: state.waterReservoirLevel < 25 ? 'alert' : 'nominal',
            });
          }}
        >
          {/* Stilt Legs */}
          <mesh position={[0, 3, 0]}>
            <cylinderGeometry args={[0.3, 0.4, 6, 8]} />
            <meshStandardMaterial color="#64748B" />
          </mesh>
          {/* Spherical Water Tank */}
          <mesh position={[0, 6.5, 0]} castShadow>
            <sphereGeometry args={[2.2, 32, 32]} />
            <meshStandardMaterial color="#0EA5E9" roughness={0.3} />
          </mesh>
          <Text position={[0, 9.2, 0]} fontSize={0.35} color="#0284C7" anchorX="center">
            💧 WATER TANK ({state.waterReservoirLevel}%)
          </Text>
        </group>

        {/* Streetlight Poles along avenues */}
        {[-12, -6, 6, 12].map((x) => (
          <group key={x} position={[x, 0, 2.6]}>
            <mesh position={[0, 1.5, 0]}>
              <cylinderGeometry args={[0.06, 0.08, 3, 12]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 3, 0]}>
              <sphereGeometry args={[0.15, 12, 12]} />
              <meshBasicMaterial
                color={isNight || state.streetlightBrightness > 50 ? '#FEF08A' : '#E2E8F0'}
              />
            </mesh>
          </group>
        ))}

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2 - 0.05}
          minDistance={6}
          maxDistance={40}
        />
      </Canvas>

      {/* Floating Canvas Badges */}
      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-conceptText shadow-sm flex items-center space-x-2">
        <span className={`w-2.5 h-2.5 rounded-full ${state.health === 'optimal' ? 'bg-emerald-500 animate-pulse' : state.health === 'warning' ? 'bg-amber-500' : 'bg-red-500 animate-ping'}`} />
        <span>City Twin: {state.weather.toUpperCase()}</span>
      </div>

      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-[11px] text-conceptText font-medium shadow-sm">
        💡 Click on any Building, Signal, Substation, or Water Tower to inspect live telemetry.
      </div>
    </div>
  );
};
