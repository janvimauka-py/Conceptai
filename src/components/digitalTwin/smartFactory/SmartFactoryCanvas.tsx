import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { SmartFactoryState, InspectableTwinObject } from '../../../types/digitalTwin';

interface SmartFactoryCanvasProps {
  state: SmartFactoryState;
  onSelectObject: (obj: InspectableTwinObject) => void;
}

// Moving packages along conveyor
const ConveyorPackages: React.FC<{ speed: number; isRunning: boolean }> = ({ speed, isRunning }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current || !isRunning) return;
    groupRef.current.children.forEach((child) => {
      child.position.x += speed * delta * 4;
      if (child.position.x > 8) child.position.x = -8;
    });
  });

  return (
    <group ref={groupRef} position={[0, 1.25, 0]}>
      {[-7, -4, -1, 2, 5].map((x, i) => (
        <mesh key={i} position={[x, 0, 0]} castShadow>
          <boxGeometry args={[0.7, 0.45, 0.7]} />
          <meshStandardMaterial color="#D97706" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};

// Articulated robotic arm
const RoboticArm3D: React.FC<{
  position: [number, number, number];
  rateHz: number;
  isRunning: boolean;
  statusColor?: string;
}> = ({ position, rateHz, isRunning, statusColor = '#3B82F6' }) => {
  const joint1Ref = useRef<THREE.Group>(null);
  const joint2Ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!joint1Ref.current || !joint2Ref.current || !isRunning) return;
    const t = state.clock.elapsedTime * rateHz * Math.PI * 2;
    joint1Ref.current.rotation.y = Math.sin(t) * 0.7;
    joint2Ref.current.rotation.z = Math.sin(t * 1.5) * 0.4 - 0.2;
  });

  return (
    <group position={position}>
      {/* Base Pedestal */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.8, 0.8, 16]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      {/* Rotating Joint 1 */}
      <group ref={joint1Ref} position={[0, 0.8, 0]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.5, 1.0, 0.5]} />
          <meshStandardMaterial color={statusColor} />
        </mesh>
        {/* Arm segment 2 */}
        <group ref={joint2Ref} position={[0, 1.0, 0]}>
          <mesh position={[0.4, 0.5, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.3, 1.2, 0.3]} />
            <meshStandardMaterial color="#64748B" />
          </mesh>
          {/* Tool / Gripper */}
          <mesh position={[0.8, 1.0, 0]}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const SmartFactoryCanvas: React.FC<SmartFactoryCanvasProps> = ({ state, onSelectObject }) => {
  const isOverheated = state.cncMachineTempC > 85;
  const isDefective = state.qualityDefectRatePercent > 5;

  return (
    <div className="relative w-full h-full rounded-card overflow-hidden bg-white shadow-soft border border-white/60">
      <Canvas
        shadows
        camera={{ position: [14, 12, 16], fov: 42 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
      >
        <color attach="background" args={['#F8FAFC']} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[15, 20, 15]} intensity={1.5} castShadow />
        <pointLight position={[0, 8, 0]} intensity={1.0} color="#06B6D4" />

        {/* Factory Floor Plate */}
        <mesh position={[0, -0.1, 0]} receiveShadow>
          <boxGeometry args={[30, 0.2, 24]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
        </mesh>

        {/* Safety Zone Striping */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[18, 5]} />
          <meshBasicMaterial color="#FEF08A" />
        </mesh>

        {/* Central Conveyor Assembly */}
        <group
          position={[0, 0.6, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'conveyor_line',
              name: 'Modular Belt Transfer System',
              category: 'Intralogistics',
              position: [0, 0.6, 0],
              description: 'Variable frequency driven continuous packaging conveyor with optical speed feedback.',
              specifications: {
                Speed: `${state.conveyorSpeedMps} m/s`,
                'Drive Motor Current': `${(state.conveyorSpeedMps * 4.2).toFixed(1)} A`,
                Throughput: `${state.actualUnitsPerHour} units/hr`,
              },
              status: state.actualUnitsPerHour < 100 ? 'warning' : 'nominal',
            });
          }}
        >
          {/* Main Conveyor Bed */}
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[17, 0.3, 1.4]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
          {/* Leg Supports */}
          {[-7, -3, 3, 7].map((x) => (
            <mesh key={x} position={[x, -0.2, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.9, 12]} />
              <meshStandardMaterial color="#64748B" />
            </mesh>
          ))}
          <ConveyorPackages speed={state.conveyorSpeedMps} isRunning={state.isRunning} />
        </group>

        {/* 1. Heavy Industrial CNC Milling Center */}
        <group
          position={[-6, 0, -4]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'cnc_machine',
              name: '5-Axis High-Speed CNC Machine Center',
              category: 'Precision Machining',
              position: [-6, 0, -4],
              description: 'High-torque milling center with integrated chiller loop and tri-axial vibration accelerometers.',
              specifications: {
                'Spindle Temp': `${state.cncMachineTempC} °C`,
                Vibration: `${state.vibrationMMs} mm/s`,
                'Spindle Power': `${Math.round(state.factoryPowerKW * 0.45)} kW`,
              },
              status: isOverheated ? 'alert' : 'nominal',
            });
          }}
        >
          <mesh position={[0, 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[4, 4, 3.5]} />
            <meshStandardMaterial
              color={isOverheated ? '#EF4444' : '#475569'}
              emissive={isOverheated ? '#991B1B' : '#000000'}
              emissiveIntensity={isOverheated ? 0.6 : 0}
            />
          </mesh>
          {/* Glass Inspection Window */}
          <mesh position={[0, 2.2, 1.78]}>
            <boxGeometry args={[2.5, 1.8, 0.05]} />
            <meshStandardMaterial color="#38BDF8" transparent opacity={0.6} />
          </mesh>
          <Text position={[0, 4.4, 0]} fontSize={0.35} color="#0F172A" anchorX="center">
            CNC MILLING ({state.cncMachineTempC}°C)
          </Text>
        </group>

        {/* 2. Articulated Robotic Assembly Arm */}
        <group
          position={[0, 0, 3]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'robot_arm',
              name: '6-Axis Articulated Pick & Place Robot',
              category: 'Automation Robotics',
              position: [0, 0, 3],
              description: 'High-precision servo arm transferring milled components onto the palletizing queue.',
              specifications: {
                'Cycle Cadence': `${state.robotArmCycleHz} Hz`,
                'Repeatability Precision': '±0.02 mm',
                Status: state.activeScenario === 'robot_malfunction' ? 'ENCODER ERROR' : 'OPERATIONAL',
              },
              status: state.activeScenario === 'robot_malfunction' ? 'alert' : 'nominal',
            });
          }}
        >
          <RoboticArm3D
            position={[0, 0, 0]}
            rateHz={state.robotArmCycleHz}
            isRunning={state.isRunning}
            statusColor={state.activeScenario === 'robot_malfunction' ? '#EF4444' : '#0284C7'}
          />
        </group>

        {/* 3. Optical Quality Inspection Sorter Station */}
        <group
          position={[5, 0, -2]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'quality_station',
              name: 'Telecentric Optical Inspection Portal',
              category: 'Quality Assurance',
              position: [5, 0, -2],
              description: 'High-speed line-scan camera capturing dimensional tolerances and micro-surface crack anomalies.',
              specifications: {
                'Defect Rate': `${state.qualityDefectRatePercent}%`,
                'Camera FPS': '180 fps',
                PassRate: `${(100 - state.qualityDefectRatePercent).toFixed(1)}%`,
              },
              status: isDefective ? 'alert' : 'nominal',
            });
          }}
        >
          {/* Arch Portal */}
          <mesh position={[0, 2.2, 0]}>
            <boxGeometry args={[0.4, 2.6, 2.2]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          {/* Optical Scanner Laser Plane */}
          <mesh position={[0, 1.4, 0]}>
            <planeGeometry args={[0.02, 1.6]} />
            <meshBasicMaterial color={isDefective ? '#EF4444' : '#10B981'} />
          </mesh>
          <Text position={[0, 3.8, 0]} fontSize={0.32} color="#0F172A" anchorX="center">
            QC INSPECTION ({state.qualityDefectRatePercent}% DEFECTS)
          </Text>
        </group>

        {/* 4. Automated Warehouse Storage Racks */}
        <group
          position={[10, 0, 4]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'warehouse_racks',
              name: 'High-Bay Pallet Racking Storage Array',
              category: 'Warehousing Logistics',
              position: [10, 0, 4],
              description: 'Automated high-density storage bays buffering raw inventory and packaged finished goods.',
              specifications: {
                'Capacity Utilized': `${state.warehouseCapacityUtilized}%`,
                'Active Pallets': Math.round(state.warehouseCapacityUtilized * 4.2),
                'Automated Crane': 'Active',
              },
              status: 'nominal',
            });
          }}
        >
          {/* Industrial Storage Steel Racks */}
          <mesh position={[0, 3, 0]} castShadow>
            <boxGeometry args={[4, 6, 6]} />
            <meshStandardMaterial color="#64748B" wireframe={false} />
          </mesh>
          <Text position={[0, 6.4, 0]} fontSize={0.35} color="#0F172A" anchorX="center">
            WAREHOUSE ({state.warehouseCapacityUtilized}%)
          </Text>
        </group>

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2 - 0.05}
          minDistance={6}
          maxDistance={35}
        />
      </Canvas>

      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-conceptText shadow-sm flex items-center space-x-2">
        <span className={`w-2.5 h-2.5 rounded-full ${state.isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
        <span>Factory Twin: {state.isRunning ? 'RUNNING' : 'STOPPED'}</span>
      </div>

      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-[11px] text-conceptText font-medium shadow-sm">
        💡 Click on CNC Machine, Conveyor, Robot Arm, or Quality Station to inspect live telemetry.
      </div>
    </div>
  );
};
