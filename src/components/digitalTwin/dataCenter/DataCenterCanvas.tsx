import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { DataCenterState, InspectableTwinObject } from '../../../types/digitalTwin';

interface DataCenterCanvasProps {
  state: DataCenterState;
  onSelectObject: (obj: InspectableTwinObject) => void;
}

// Server rack with animated blinking LEDs
const ServerRack3D: React.FC<{
  position: [number, number, number];
  rackIndex: number;
  workload: number;
  temp: number;
  onClick: () => void;
}> = ({ position, rackIndex, workload, temp, onClick }) => {
  const ledRef = useRef<THREE.Mesh>(null);
  const isHot = temp > 75;

  useFrame((state) => {
    if (!ledRef.current) return;
    const blinkSpeed = 2 + (workload / 100) * 8;
    const isLit = Math.sin(state.clock.elapsedTime * blinkSpeed + rackIndex) > 0;
    (ledRef.current.material as THREE.MeshBasicMaterial).color.set(
      isHot ? '#EF4444' : isLit ? '#10B981' : '#06B6D4'
    );
  });

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      {/* 42U Server Cabinet Frame */}
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 4.4, 1.8]} />
        <meshStandardMaterial color="#0F172A" roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Perforated Door Glass / Mesh */}
      <mesh position={[0, 2.2, 0.92]}>
        <boxGeometry args={[1.4, 4.1, 0.05]} />
        <meshStandardMaterial color="#1E293B" transparent opacity={0.85} />
      </mesh>
      {/* Blinking Activity LED Strip */}
      <mesh ref={ledRef} position={[0.55, 3.8, 0.95]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshBasicMaterial color="#10B981" />
      </mesh>
      {/* Rack ID Label */}
      <Text position={[0, 4.6, 0.95]} fontSize={0.22} color="#94A3B8" anchorX="center">
        {`RACK-0${rackIndex + 1}`}
      </Text>
    </group>
  );
};

export const DataCenterCanvas: React.FC<DataCenterCanvasProps> = ({ state, onSelectObject }) => {
  const racks = Array.from({ length: 8 }, (_, i) => {
    const isRow1 = i < 4;
    return {
      index: i,
      position: [
        (i % 4) * 2.8 - 4.2,
        0,
        isRow1 ? -3 : 3,
      ] as [number, number, number],
    };
  });

  const isThermalAlert = state.cpuGpuAvgTempC > 80;

  return (
    <div className="relative w-full h-full rounded-card overflow-hidden bg-white shadow-soft border border-white/60">
      <Canvas
        shadows
        camera={{ position: [0, 8, 14], fov: 44 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
      >
        <color attach="background" args={['#0F172A']} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 18, 12]} intensity={1.2} castShadow />
        <pointLight position={[0, 5, 0]} intensity={isThermalAlert ? 3.0 : 1.5} color={isThermalAlert ? '#EF4444' : '#38BDF8'} />

        {/* Raised Anti-Static Tile Floor */}
        <mesh position={[0, -0.1, 0]} receiveShadow>
          <boxGeometry args={[26, 0.2, 22]} />
          <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.5} />
        </mesh>

        {/* Cold Aisle Containment Floor Markings */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 3.5]} />
          <meshBasicMaterial color="#0284C7" transparent opacity={0.2} />
        </mesh>
        <Text position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.4} color="#38BDF8" anchorX="center">
          COLD AISLE CONTAINMENT (AIR INTAKE)
        </Text>

        {/* Server Racks */}
        {racks.map((r) => (
          <ServerRack3D
            key={r.index}
            position={r.position}
            rackIndex={r.index}
            workload={state.serverWorkloadPercent}
            temp={state.cpuGpuAvgTempC}
            onClick={() => {
              onSelectObject({
                id: `rack_${r.index}`,
                name: `Compute Blade Rack 0${r.index + 1}`,
                category: 'High-Density Compute',
                position: r.position,
                description: 'Dual-socket Intel Xeon and NVIDIA H100 GPU cluster enclosure with redundant hot-swap PSUs.',
                specifications: {
                  'Core Workload': `${state.serverWorkloadPercent}%`,
                  'Die Temp': `${state.cpuGpuAvgTempC} °C`,
                  Power: `${Math.round(state.totalPowerDrawKW / 8)} kW`,
                  Status: isThermalAlert ? 'THERMAL WARNING' : 'NOMINAL',
                },
                status: isThermalAlert ? 'alert' : 'nominal',
              });
            }}
          />
        ))}

        {/* 1. CRAC (Computer Room Air Conditioning) Chillers */}
        <group
          position={[-9, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'crac_unit',
              name: 'Liebert Chilled-Water CRAC Air Handler',
              category: 'Precision Thermal Management',
              position: [-9, 0, 0],
              description: 'Variable-speed EC fan array delivering underfloor chilled air to maintain cold aisle containment.',
              specifications: {
                Capacity: `${state.cracCoolingCapacityKW} kW`,
                Airflow: `${state.cracAirflowCFM} CFM`,
                'Supply Water Temp': '12 °C',
                PUE: `${state.powerUsageEffectiveness}`,
              },
              status: state.activeScenario === 'cooling_failure' ? 'alert' : 'nominal',
            });
          }}
        >
          <mesh position={[0, 2.5, 0]} castShadow>
            <boxGeometry args={[2.5, 5.0, 3.8]} />
            <meshStandardMaterial color="#475569" roughness={0.4} />
          </mesh>
          <Text position={[0, 5.4, 0]} fontSize={0.35} color="#38BDF8" anchorX="center">
            CRAC COOLING ({state.cracCoolingCapacityKW} kW)
          </Text>
        </group>

        {/* 2. Power Distribution Unit (PDU) & Flywheel UPS */}
        <group
          position={[9, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'pdu_ups',
              name: 'Modular Power Distribution Unit & UPS',
              category: 'Electrical Distribution',
              position: [9, 0, 0],
              description: 'Three-phase isolated power transformer and static bypass switch managing critical rack busways.',
              specifications: {
                'Total Load': `${state.totalPowerDrawKW} kW`,
                PUE: state.powerUsageEffectiveness,
                Frequency: '60.0 Hz',
                'UPS Status': state.activeScenario === 'power_failure' ? 'DISCHARGING' : 'GRID ONLINE',
              },
              status: state.activeScenario === 'power_failure' ? 'alert' : 'nominal',
            });
          }}
        >
          <mesh position={[0, 2.2, 0]} castShadow>
            <boxGeometry args={[2.2, 4.4, 3.2]} />
            <meshStandardMaterial color="#0284C7" metalness={0.6} />
          </mesh>
          <Text position={[0, 4.8, 0]} fontSize={0.35} color="#FBBF24" anchorX="center">
            PDU & UPS ({state.totalPowerDrawKW} kW)
          </Text>
        </group>

        {/* Overhead Cable Trays */}
        <mesh position={[0, 4.7, 0]}>
          <boxGeometry args={[16, 0.1, 1.2]} />
          <meshStandardMaterial color="#64748B" wireframe={true} />
        </mesh>

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2 - 0.05}
          minDistance={5}
          maxDistance={30}
        />
      </Canvas>

      <div className="absolute top-3 left-3 bg-slate-900/90 text-white backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold shadow-sm flex items-center space-x-2 border border-slate-700">
        <span className={`w-2.5 h-2.5 rounded-full ${state.health === 'optimal' ? 'bg-emerald-400 animate-pulse' : 'bg-red-500 animate-ping'}`} />
        <span>Data Center Twin: PUE {state.powerUsageEffectiveness}</span>
      </div>

      <div className="absolute bottom-3 left-3 bg-slate-900/90 text-slate-200 backdrop-blur-md px-3 py-1.5 rounded-xl text-[11px] shadow-sm border border-slate-700">
        💡 Click on any Server Rack, CRAC Cooling Chiller, or PDU to inspect live metrics.
      </div>
    </div>
  );
};
