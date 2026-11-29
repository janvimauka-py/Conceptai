import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InspectableTwinObject } from '../../../types/digitalTwin';

interface UndergroundNetworkLayerProps {
  visible: boolean;
  spanWidth?: number;
  spanDepth?: number;
  floodedDrains?: boolean;
  powerLost?: boolean;
  waterLeakActive?: boolean;
  fibreCutActive?: boolean;
  onInspectObject?: (obj: InspectableTwinObject) => void;
}

export const UndergroundNetworkLayer: React.FC<UndergroundNetworkLayerProps> = ({
  visible,
  spanWidth = 32,
  spanDepth = 26,
  floodedDrains = false,
  powerLost = false,
  waterLeakActive = false,
  fibreCutActive = false,
  onInspectObject,
}) => {
  const pulseGroupRef = useRef<THREE.Group>(null);
  const leakSprayRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!visible) return;
    const t = clock.elapsedTime;
    if (pulseGroupRef.current) {
      pulseGroupRef.current.children.forEach((child, idx) => {
        const p = (t * 0.35 + idx * 0.25) % 1;
        child.position.x = -spanWidth * 0.45 + p * spanWidth * 0.9;
      });
    }
    if (leakSprayRef.current && waterLeakActive) {
      leakSprayRef.current.children.forEach((drop, idx) => {
        const phase = (t * 2.5 + idx * 0.3) % 1;
        drop.position.y = phase * 1.4;
        const s = Math.sin(phase * Math.PI) * 0.8 + 0.2;
        drop.scale.set(s, s, s);
      });
    }
  });

  if (!visible) return null;

  return (
    <group position={[0, -1.25, 0]}>
      {/* Underground Soil Cutaway Floor & Concrete Utility Tunnel Floor */}
      <mesh position={[0, -1.2, 0]} receiveShadow>
        <boxGeometry args={[spanWidth + 4, 0.25, spanDepth + 4]} />
        <meshStandardMaterial color="#2D2622" roughness={0.95} />
      </mesh>

      {/* Reinforced Building Foundation Footings & Concrete Piles */}
      {[-8, 0, 8].map((fx, xi) =>
        [-6, 6].map((fz, zi) => (
          <group key={`pile-${xi}-${zi}`} position={[fx, 0, fz]}>
            <mesh position={[0, 0.4, 0]}>
              <cylinderGeometry args={[0.25, 0.3, 1.8, 10]} />
              <meshStandardMaterial color="#64748B" roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.55, 0]}>
              <boxGeometry args={[1.6, 0.35, 1.6]} />
              <meshStandardMaterial color="#475569" roughness={0.9} />
            </mesh>
          </group>
        ))
      )}

      {/* Concrete Walkable Service Utility Tunnel Box */}
      <mesh
        position={[0, -0.4, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectObject?.({
            id: 'utility_tunnel',
            name: 'Subsurface Multi-Utility Service Tunnel',
            category: 'Underground Infrastructure',
            status: floodedDrains ? 'warning' : 'operational',
            description:
              'Reinforced concrete box gallery housing isolated water mains, HV power bus cables, and fibre-optic communications.',
            technicalSpecs: {
              Depth: '-2.2m Below Grade',
              SumpPumps: floodedDrains ? 'HIGH LOAD' : 'Nominal',
            },
            cascadeRisk: 'Tunnel groundwater intrusion threatens unsealed electrical splice joints.',
          });
        }}
      >
        <boxGeometry args={[spanWidth, 0.15, 4.4]} />
        <meshStandardMaterial color="#475569" roughness={0.85} transparent opacity={0.65} />
      </mesh>

      {/* 1. Stormwater Drainage Pipe (Cyan, z = -3.2) */}
      <mesh
        position={[0, 0.15, -3.2]}
        rotation={[0, 0, Math.PI / 2]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectObject?.({
            id: 'underground_storm_drain',
            name: '900mm Corrugated Stormwater Trunk Drain',
            category: 'Drainage & Runoff',
            status: floodedDrains ? 'alert' : 'operational',
            description: 'Collects surface catch-basin inlets and discharges toward retention/river channels.',
            technicalSpecs: { Diameter: '900 mm', Capacity: floodedDrains ? 'SURCHARGED (>100%)' : 'Nominal' },
            cascadeRisk: 'Surcharged storm pipes push water upward through manhole covers and basement drains.',
          });
        }}
      >
        <cylinderGeometry args={[0.34, 0.34, spanWidth, 14]} />
        <meshStandardMaterial
          color={floodedDrains ? '#38BDF8' : '#70BFC1'}
          emissive={floodedDrains ? '#0284C7' : '#000000'}
          emissiveIntensity={floodedDrains ? 0.5 : 0}
        />
      </mesh>

      {/* 2. Potable Water Supply Pipeline (Electric Blue, z = -1.2) */}
      <mesh
        position={[0, 0.25, -1.2]}
        rotation={[0, 0, Math.PI / 2]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectObject?.({
            id: 'underground_water_main',
            name: '400mm Pressurized Potable Water Main',
            category: 'Water Supply',
            status: waterLeakActive ? 'alert' : 'operational',
            description: 'Ductile iron supply main pressurized by booster pump station delivering water to buildings.',
            technicalSpecs: { Material: 'Ductile Iron', Integrity: waterLeakActive ? 'LEAK DETECTED' : 'Sealed' },
            cascadeRisk: 'Main rupture drops downstream building pressure and washes away soil bedding.',
          });
        }}
      >
        <cylinderGeometry args={[0.24, 0.24, spanWidth, 12]} />
        <meshStandardMaterial
          color={waterLeakActive ? '#D85D65' : '#526FC4'}
          emissive={waterLeakActive ? '#D85D65' : '#526FC4'}
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* 3. Sanitary Sewage Conduit (z = 1.2) */}
      <mesh position={[0, -0.15, 1.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.26, 0.26, spanWidth, 12]} />
        <meshStandardMaterial color="#6D597A" roughness={0.7} />
      </mesh>

      {/* 4. HV Electrical Cable Duct Bank (Amber, z = 3.0) */}
      <mesh
        position={[0, 0.3, 3.0]}
        rotation={[0, 0, Math.PI / 2]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectObject?.({
            id: 'underground_hv_cable',
            name: '11kV Underground Armoured Electrical Feeder',
            category: 'Power Distribution',
            status: powerLost ? 'alert' : 'operational',
            description: 'Dual underground XLPE insulated electrical feeder delivering utility supply to building main switchboard.',
            technicalSpecs: { Voltage: '11 kV 3-Phase', Status: powerLost ? 'SUPPLY LOST' : 'ENERGIZED' },
            cascadeRisk: 'Cut or flooded primary feeder isolates main switchboard until ATS switches to UPS/Generator.',
          });
        }}
      >
        <cylinderGeometry args={[0.16, 0.16, spanWidth, 10]} />
        <meshStandardMaterial
          color={powerLost ? '#7F1D1D' : '#D99B42'}
          emissive={powerLost ? '#000000' : '#D99B42'}
          emissiveIntensity={powerLost ? 0 : 0.45}
        />
      </mesh>

      {/* 5. Fibre-Optic Telecom Duct (Green, z = 4.2) */}
      <mesh
        position={[0, 0.4, 4.2]}
        rotation={[0, 0, Math.PI / 2]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectObject?.({
            id: 'underground_fibre',
            name: 'Subsurface Fibre-Optic Communications Trunk',
            category: 'Telecommunications',
            status: fibreCutActive ? 'alert' : 'operational',
            description: 'Multi-core redundant optical fibre carrying telemetry, emergency alerts, and campus/hospital data.',
            technicalSpecs: { Bandwidth: '100 Gbps', Integrity: fibreCutActive ? 'SEVERED' : 'NOMINAL' },
            cascadeRisk: 'Fibre cut disables remote SCADA telemetry unless satellite/cellular failover is active.',
          });
        }}
      >
        <cylinderGeometry args={[0.1, 0.1, spanWidth, 8]} />
        <meshStandardMaterial
          color={fibreCutActive ? '#D85D65' : '#319B70'}
          emissive={fibreCutActive ? '#D85D65' : '#319B70'}
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Animated Flow Pulses inside pipes */}
      <group ref={pulseGroupRef}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={`w-${i}`} position={[-10 + i * 6, 0.25, -1.2]}>
            <sphereGeometry args={[0.28, 8, 8]} />
            <meshBasicMaterial color={waterLeakActive ? '#FCA5A5' : '#BAE6FD'} />
          </mesh>
        ))}
      </group>

      {/* Active Pipe Leak Spray inside trench */}
      {waterLeakActive && (
        <group ref={leakSprayRef} position={[-2, 0.3, -1.2]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[(i - 1.5) * 0.2, i * 0.25, 0]}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshStandardMaterial color="#38BDF8" transparent opacity={0.85} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
