import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import * as THREE from 'three';

interface InteractiveConcept3DViewerProps {
  modelType: string;
  title: string;
}

// 1. Nuclear Reactor & Turbine
const NuclearReactor3D: React.FC = () => {
  const turbineRef = useRef<THREE.Group>(null);
  const coreGlowRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (turbineRef.current) {
      turbineRef.current.rotation.x += 0.08;
    }
    if (coreGlowRef.current) {
      const scale = 1 + Math.sin(t * 3) * 0.05;
      coreGlowRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group position={[0, -0.4, 0]}>
      {/* Reactor Containment Vessel */}
      <mesh position={[-1.8, 0.8, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 2.2, 24]} />
        <meshStandardMaterial color="#475569" transparent opacity={0.65} roughness={0.3} metalness={0.7} />
      </mesh>
      {/* Inner Fuel Core Glowing */}
      <mesh ref={coreGlowRef} position={[-1.8, 0.6, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 1.2, 16]} />
        <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={1.8} />
      </mesh>
      {/* Coolant Pipes to Heat Exchanger */}
      <mesh position={[-0.4, 1.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.15, 0.15, 1.8, 12]} />
        <meshStandardMaterial color="#3B82F6" metalness={0.8} />
      </mesh>
      {/* Steam Turbine Housing */}
      <mesh position={[1.4, 0.8, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 1.8, 20]} />
        <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.8} />
      </mesh>
      {/* Spinning Turbine Blades */}
      <group ref={turbineRef} position={[1.4, 0.8, 0]} rotation={[0, 0, Math.PI / 2]}>
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ang, i) => (
          <mesh key={i} rotation={[0, 0, ang]}>
            <boxGeometry args={[1.1, 0.1, 0.05]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} />
          </mesh>
        ))}
      </group>
      {/* Concrete Base Slab */}
      <mesh position={[0, -0.4, 0]}>
        <boxGeometry args={[5.2, 0.25, 2.8]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
    </group>
  );
};

// 2. Quantum Bloch Sphere & Superposition
const QuantumQubit3D: React.FC = () => {
  const vectorRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (vectorRef.current) {
      vectorRef.current.rotation.y = t * 0.8;
      vectorRef.current.rotation.z = Math.sin(t * 1.2) * 0.6 + 0.4;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x = t * 0.3;
      ringRef.current.rotation.y = t * 0.4;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Translucent Bloch Sphere */}
      <mesh>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshStandardMaterial color="#818CF8" wireframe transparent opacity={0.35} />
      </mesh>
      {/* Equator & Meridians */}
      <group ref={ringRef}>
        <mesh>
          <torusGeometry args={[1.5, 0.02, 16, 64]} />
          <meshBasicMaterial color="#38BDF8" />
        </mesh>
      </group>
      {/* Polar States |0⟩ and |1⟩ */}
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshBasicMaterial color="#10B981" />
      </mesh>
      <mesh position={[0, -1.5, 0]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshBasicMaterial color="#F43F5E" />
      </mesh>
      {/* Superposition Vector |Ψ⟩ */}
      <group ref={vectorRef}>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.02, 0.04, 1.4, 12]} />
          <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0, 1.4, 0]}>
          <coneGeometry args={[0.1, 0.25, 12]} />
          <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={1.5} />
        </mesh>
      </group>
    </group>
  );
};

// 3. City Rainfall & Drainage Inundation
const CityRain3D: React.FC = () => {
  const rainRef = useRef<THREE.Points>(null);

  const rainCount = 200;
  const positions = React.useMemo(() => {
    const pos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 1] = Math.random() * 4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return pos;
  }, [rainCount]);

  useFrame((_, delta) => {
    if (rainRef.current) {
      const pos = rainRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < rainCount; i++) {
        pos[i * 3 + 1] -= delta * 8;
        if (pos[i * 3 + 1] < 0) {
          pos[i * 3 + 1] = 4;
        }
      }
      rainRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group position={[0, -0.6, 0]}>
      {/* Rain Particle Points */}
      <points ref={rainRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial size={0.05} color="#38BDF8" transparent opacity={0.8} />
      </points>
      {/* Street & Buildings */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[4.8, 0.15, 4.8]} />
        <meshStandardMaterial color="#1E293B" roughness={0.2} metalness={0.4} />
      </mesh>
      {/* Pooled Water Film */}
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[4.4, 0.02, 4.4]} />
        <meshStandardMaterial color="#0284C7" transparent opacity={0.65} roughness={0.1} />
      </mesh>
      {/* City Buildings */}
      <mesh position={[-1.4, 0.8, -1.2]}>
        <boxGeometry args={[1.2, 1.5, 1.2]} />
        <meshStandardMaterial color="#64748B" />
      </mesh>
      <mesh position={[1.3, 1.2, -1.1]}>
        <boxGeometry args={[1.1, 2.2, 1.1]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      {/* Stormwater Drain Sump */}
      <mesh position={[0, 0.05, 1.4]}>
        <boxGeometry args={[0.8, 0.08, 0.5]} />
        <meshStandardMaterial color="#0F172A" wireframe />
      </mesh>
    </group>
  );
};

// 4. Electric Vehicle Skateboard Powertrain
const EVPowertrain3D: React.FC = () => {
  const motorRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (motorRef.current) {
      motorRef.current.rotation.y = clock.elapsedTime * 1.5;
    }
  });

  return (
    <group position={[0, -0.3, 0]}>
      {/* 800V Skateboard Battery Pack Enclosure */}
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[3.2, 0.22, 1.6]} />
        <meshStandardMaterial color="#0EA5E9" emissive="#0284C7" emissiveIntensity={0.3} metalness={0.6} />
      </mesh>
      {/* Transparent Car Silhouette Frame */}
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[3.6, 0.8, 1.8]} />
        <meshStandardMaterial color="#E2E8F0" wireframe transparent opacity={0.35} />
      </mesh>
      {/* Front and Rear Electric Drive Motors */}
      <group ref={motorRef} position={[-1.2, 0.35, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.6, 16]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.8} />
      </group>
      <mesh position={[1.2, 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.25, 0.25, 0.6, 16]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.8} />
      </mesh>
      {/* 4 Wheels */}
      {[
        [-1.2, 0.25, 0.95],
        [-1.2, 0.25, -0.95],
        [1.2, 0.25, 0.95],
        [1.2, 0.25, -0.95],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      ))}
    </group>
  );
};

// 5. Relativistic Black Hole with Accretion Disk
const BlackHole3D: React.FC = () => {
  const diskRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (diskRef.current) {
      diskRef.current.rotation.z = clock.elapsedTime * 0.4;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Event Horizon Pitch Black Sphere */}
      <mesh>
        <sphereGeometry args={[0.85, 32, 32]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      {/* Photon Ring Lensing Glow */}
      <mesh>
        <sphereGeometry args={[0.92, 32, 32]} />
        <meshBasicMaterial color="#F59E0B" wireframe transparent opacity={0.5} />
      </mesh>
      {/* Superheated Swirling Accretion Disk */}
      <group ref={diskRef} rotation={[Math.PI / 3, 0, 0]}>
        <mesh>
          <ringGeometry args={[1.1, 2.5, 48]} />
          <meshStandardMaterial
            color="#EA580C"
            emissive="#F97316"
            emissiveIntensity={1.8}
            side={THREE.DoubleSide}
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>
    </group>
  );
};

// 6. Pulsating Human Heart
const HumanHeart3D: React.FC = () => {
  const heartRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (heartRef.current) {
      // Lub-dub cardiac pulse rhythm
      const beat = Math.pow(Math.sin(t * 4), 63) * 0.12 + Math.pow(Math.sin(t * 4 + 0.3), 63) * 0.08;
      const s = 1 + beat;
      heartRef.current.scale.set(s, s * 1.05, s);
    }
  });

  return (
    <group ref={heartRef} position={[0, 0, 0]}>
      {/* Left Ventricle (Thick Myocardium) */}
      <mesh position={[-0.2, -0.2, 0]} rotation={[0, 0, 0.2]}>
        <sphereGeometry args={[0.85, 24, 24]} />
        <meshStandardMaterial color="#E11D48" roughness={0.3} />
      </mesh>
      {/* Right Ventricle */}
      <mesh position={[0.45, -0.1, 0.1]} rotation={[0, 0, -0.2]}>
        <sphereGeometry args={[0.7, 24, 24]} />
        <meshStandardMaterial color="#BE123C" roughness={0.3} />
      </mesh>
      {/* Aorta Arch */}
      <mesh position={[-0.1, 0.85, -0.1]}>
        <torusGeometry args={[0.45, 0.15, 12, 24, Math.PI]} />
        <meshStandardMaterial color="#F43F5E" roughness={0.4} />
      </mesh>
      {/* Superior Vena Cava */}
      <mesh position={[0.5, 0.8, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.8, 16]} />
        <meshStandardMaterial color="#2563EB" roughness={0.4} />
      </mesh>
    </group>
  );
};

// 7. CPU Microarchitecture Silicon Chip
const CPUChip3D: React.FC = () => {
  const busRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (busRef.current) {
      busRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat) {
          mat.emissiveIntensity = 0.8 + Math.sin(clock.elapsedTime * 4 + i) * 0.6;
        }
      });
    }
  });

  return (
    <group position={[0, -0.2, 0]}>
      {/* Green Motherboard / Substrate */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[3.4, 0.08, 3.4]} />
        <meshStandardMaterial color="#064E3B" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Gold Edge Connector Pins */}
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[3.2, 0.04, 3.2]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Silicon Die */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[2.0, 0.12, 2.0]} />
        <meshStandardMaterial color="#0F172A" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Core Blocks (ALU, L1/L2 Cache, Control Unit) */}
      {[
        [-0.5, 0.2, -0.5],
        [0.5, 0.2, -0.5],
        [-0.5, 0.2, 0.5],
        [0.5, 0.2, 0.5],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]}>
          <boxGeometry args={[0.7, 0.06, 0.7]} />
          <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {/* Glowing High-Speed Interconnect Bus Traces */}
      <group ref={busRef}>
        {[
          [0, 0.2, 0, 0.1, 0.04, 1.8],
          [0, 0.2, 0, 1.8, 0.04, 0.1],
          [-0.7, 0.2, 0, 0.06, 0.04, 1.4],
          [0.7, 0.2, 0, 0.06, 0.04, 1.4],
        ].map(([x, y, z, w, h, d], i) => (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color="#00F0FF" emissive="#00F0FF" emissiveIntensity={1.2} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// 8. Photosynthesis & Plant Cell Chloroplast
const Chloroplast3D: React.FC = () => {
  const granaRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (granaRef.current) {
      granaRef.current.rotation.y = clock.elapsedTime * 0.2;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Outer Chloroplast Double Membrane */}
      <mesh scale={[1.5, 0.9, 1.1]}>
        <sphereGeometry args={[1.5, 24, 24]} />
        <meshStandardMaterial color="#059669" transparent opacity={0.4} roughness={0.3} />
      </mesh>
      {/* Thylakoid Grana Discs Stacks */}
      <group ref={granaRef}>
        {[
          [-0.8, -0.2, -0.2],
          [0.8, -0.1, 0.3],
          [0.0, 0.2, -0.4],
          [-0.2, -0.3, 0.4],
        ].map(([gx, gy, gz], sIdx) => (
          <group key={sIdx} position={[gx, gy, gz]}>
            {[0, 0.12, 0.24, 0.36].map((dy, dIdx) => (
              <mesh key={dIdx} position={[0, dy, 0]}>
                <cylinderGeometry args={[0.35, 0.35, 0.07, 16]} />
                <meshStandardMaterial color="#10B981" emissive="#047857" emissiveIntensity={0.6} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      {/* Solar Photons Influx */}
      {[
        [-1.2, 1.2, 0],
        [0, 1.5, 0.3],
        [1.2, 1.1, -0.2],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={2} />
        </mesh>
      ))}
    </group>
  );
};

// 9. Newton's Cradle & Momentum Transfer
const NewtonPendulum3D: React.FC = () => {
  const leftBallRef = useRef<THREE.Group>(null);
  const rightBallRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 4;
    const sinVal = Math.sin(t);
    if (leftBallRef.current && rightBallRef.current) {
      if (sinVal > 0) {
        leftBallRef.current.rotation.z = -sinVal * 0.7;
        rightBallRef.current.rotation.z = 0;
      } else {
        leftBallRef.current.rotation.z = 0;
        rightBallRef.current.rotation.z = -sinVal * 0.7;
      }
    }
  });

  return (
    <group position={[0, -0.2, 0]}>
      {/* Supporting Overhead Bar */}
      <mesh position={[0, 1.4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 2.6, 12]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* 5 Hanging Steel Spheres */}
      {/* Ball 1 (Left swinging) */}
      <group ref={leftBallRef} position={[-0.8, 1.4, 0]}>
        <mesh position={[0, -0.7, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 1.4, 8]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
        </mesh>
        <mesh position={[0, -1.4, 0]}>
          <sphereGeometry args={[0.2, 24, 24]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.95} roughness={0.1} />
        </mesh>
      </group>
      {/* Middle Balls (2, 3, 4 - Stationary) */}
      {[-0.4, 0.0, 0.4].map((bx, idx) => (
        <group key={idx} position={[bx, 1.4, 0]}>
          <mesh position={[0, -0.7, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 1.4, 8]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
          </mesh>
          <mesh position={[0, -1.4, 0]}>
            <sphereGeometry args={[0.2, 24, 24]} />
            <meshStandardMaterial color="#F8FAFC" metalness={0.95} roughness={0.1} />
          </mesh>
        </group>
      ))}
      {/* Ball 5 (Right swinging) */}
      <group ref={rightBallRef} position={[0.8, 1.4, 0]}>
        <mesh position={[0, -0.7, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 1.4, 8]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
        </mesh>
        <mesh position={[0, -1.4, 0]}>
          <sphereGeometry args={[0.2, 24, 24]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.95} roughness={0.1} />
        </mesh>
      </group>
    </group>
  );
};

// 10. Generic Orbit System (Used only for atomic/orbital physics queries)
const GenericOrbit3D: React.FC = () => {
  const ringRef1 = useRef<THREE.Group>(null);
  const ringRef2 = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ringRef1.current) ringRef1.current.rotation.y = t * 0.6;
    if (ringRef2.current) ringRef2.current.rotation.x = t * 0.8;
  });

  return (
    <group position={[0, 0, 0]}>
      <mesh>
        <sphereGeometry args={[0.65, 24, 24]} />
        <meshStandardMaterial color="#3B82F6" emissive="#1D4ED8" emissiveIntensity={0.8} />
      </mesh>
      <group ref={ringRef1}>
        <mesh>
          <torusGeometry args={[1.5, 0.04, 12, 36]} />
          <meshBasicMaterial color="#38BDF8" />
        </mesh>
        <mesh position={[1.5, 0, 0]}>
          <sphereGeometry args={[0.15, 12, 12]} />
          <meshStandardMaterial color="#10B981" />
        </mesh>
      </group>
      <group ref={ringRef2}>
        <mesh>
          <torusGeometry args={[1.9, 0.04, 12, 36]} />
          <meshBasicMaterial color="#A855F7" />
        </mesh>
        <mesh position={[0, 1.9, 0]}>
          <sphereGeometry args={[0.15, 12, 12]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
      </group>
    </group>
  );
};

export const InteractiveConcept3DViewer: React.FC<InteractiveConcept3DViewerProps> = ({
  modelType,
  title,
}) => {
  const recognizedModels = [
    'nuclear_reactor',
    'quantum_qubit',
    'city_rain',
    'ev_powertrain',
    'black_hole',
    'human_heart',
    'cpu_chip',
    'photosynthesis_chloroplast',
    'newton_pendulum',
    'generic_orbit',
  ];

  if (!recognizedModels.includes(modelType)) {
    return null;
  }

  return (
    <div className="relative w-full h-64 md:h-80 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl overflow-hidden border border-slate-700/80 shadow-inner group">
      {/* 3D Canvas */}
      <Canvas camera={{ position: [0, 1.5, 4.2], fov: 45 }}>
        <ambientLight intensity={0.8} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <directionalLight position={[-6, 8, 4]} intensity={1.2} />

        <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.3}>
          {modelType === 'nuclear_reactor' && <NuclearReactor3D />}
          {modelType === 'quantum_qubit' && <QuantumQubit3D />}
          {modelType === 'city_rain' && <CityRain3D />}
          {modelType === 'ev_powertrain' && <EVPowertrain3D />}
          {modelType === 'black_hole' && <BlackHole3D />}
          {modelType === 'human_heart' && <HumanHeart3D />}
          {modelType === 'cpu_chip' && <CPUChip3D />}
          {modelType === 'photosynthesis_chloroplast' && <Chloroplast3D />}
          {modelType === 'newton_pendulum' && <NewtonPendulum3D />}
          {modelType === 'generic_orbit' && <GenericOrbit3D />}
        </Float>

        <OrbitControls enableZoom={true} enablePan={false} maxDistance={8} minDistance={2} />
      </Canvas>

      {/* Floating Badge & Controls Hint */}
      <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/60 text-xs font-semibold text-white flex items-center space-x-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>{title}</span>
      </div>

      <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded text-[10px] text-slate-300 pointer-events-none">
        Drag to rotate • Scroll to zoom
      </div>
    </div>
  );
};