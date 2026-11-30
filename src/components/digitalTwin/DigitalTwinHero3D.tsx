import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getEarthTextures } from '../../utils/earthTextures';

const HeroAnimatedOverlay: React.FC = () => {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const drone1Ref = useRef<THREE.Group>(null);
  const drone2Ref = useRef<THREE.Group>(null);
  const drone3Ref = useRef<THREE.Group>(null);
  const trafficRef = useRef<THREE.Group>(null);
  const earthTextures = useMemo(() => getEarthTextures(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (earthRef.current) {
      earthRef.current.rotation.y = t * 0.14;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = t * 0.19;
    }
    if (drone1Ref.current) {
      drone1Ref.current.position.x = Math.sin(t * 0.8) * 2.2 + 0.5;
      drone1Ref.current.position.y = Math.cos(t * 1.4) * 0.25 + 1.2;
      drone1Ref.current.position.z = Math.cos(t * 0.8) * 1.1;
    }
    if (drone2Ref.current) {
      drone2Ref.current.position.x = Math.cos(t * 0.65) * 2.5 - 0.2;
      drone2Ref.current.position.y = Math.sin(t * 1.2) * 0.22 + 0.5;
      drone2Ref.current.position.z = Math.sin(t * 0.65) * 1.2;
    }
    if (drone3Ref.current) {
      drone3Ref.current.position.x = Math.sin(t * 0.5 + 2) * 3.0 + 1.5;
      drone3Ref.current.position.y = Math.cos(t * 1.1 + 1) * 0.2 + 1.8;
    }
    if (trafficRef.current) {
      trafficRef.current.children.forEach((child, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        child.position.x = ((((t * 1.8 * dir + idx * 1.7) % 10) + 10) % 10) - 5;
      });
    }
  });

  return (
    <group>
      <ambientLight intensity={1.1} />
      <directionalLight position={[6, 8, 6]} intensity={1.8} />

      {/* Rotating 3D Earth Floating Above City */}
      <group position={[2.7, 0.85, -1.5]}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[1.38, 36, 36]} />
          <meshStandardMaterial
            map={earthTextures.colorMap}
            roughness={0.65}
            metalness={0.08}
            transparent
            opacity={0.92}
          />
        </mesh>
        {/* Atmospheric Cloud & Ozone Glow Halo */}
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[1.44, 32, 32]} />
          <meshStandardMaterial
            color="#93C5FD"
            transparent
            opacity={0.18}
            roughness={0.4}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.52, 24, 24]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.09} side={THREE.BackSide} />
        </mesh>
      </group>

      {/* Flying Autonomous Smart Drones */}
      {[drone1Ref, drone2Ref, drone3Ref].map((ref, idx) => (
        <group key={idx} ref={ref}>
          <mesh>
            <boxGeometry args={[0.24, 0.06, 0.16]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#38BDF8" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[-0.14, 0.04, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.015, 8]} />
            <meshBasicMaterial color="#38BDF8" transparent opacity={0.75} />
          </mesh>
          <mesh position={[0.14, 0.04, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.015, 8]} />
            <meshBasicMaterial color="#38BDF8" transparent opacity={0.75} />
          </mesh>
        </group>
      ))}

      {/* Moving City Light Streaks */}
      <group ref={trafficRef} position={[1.2, -1.85, 0.5]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[i * 1.5 - 3, 0, (i % 2) * 0.4]}>
            <boxGeometry args={[0.35, 0.04, 0.07]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#38BDF8' : '#A78BFA'} transparent opacity={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const DigitalTwinHero3D: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0.4, 6.2], fov: 42 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 1.5]}
      >
        <HeroAnimatedOverlay />
      </Canvas>
    </div>
  );
};
