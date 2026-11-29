import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QualityPreset } from '../../../types/digitalTwin';

interface EnvironmentalEffectsEngineProps {
  rainIntensityMMHr: number; // 0..150
  windSpeedKmh: number; // 0..130
  floodWaterDepthM: number; // 0..3.5
  ambientTempC: number; // -10..48
  earthquakeMagnitude?: number; // 0..7 (controlled educational vibration)
  qualityPreset?: QualityPreset;
  reducedMotion?: boolean;
  areaWidth?: number;
  areaDepth?: number;
}

export const EnvironmentalEffects3D: React.FC<EnvironmentalEffectsEngineProps> = ({
  rainIntensityMMHr,
  windSpeedKmh,
  floodWaterDepthM,
  ambientTempC,
  earthquakeMagnitude = 0,
  qualityPreset = 'standard',
  reducedMotion = false,
  areaWidth = 44,
  areaDepth = 38,
}) => {
  const rainMeshRef = useRef<THREE.InstancedMesh>(null);
  const puddleGroupRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Group>(null);

  const maxDrops = qualityPreset === 'low' ? 220 : qualityPreset === 'high' ? 1200 : 650;
  const activeDrops =
    rainIntensityMMHr <= 2
      ? 0
      : Math.min(maxDrops, Math.max(80, Math.round((rainIntensityMMHr / 140) * maxDrops)));

  const drops = useMemo(() => {
    return Array.from({ length: 1200 }, (_, i) => ({
      x: ((i * 53.7) % areaWidth) - areaWidth / 2,
      y: ((i * 19.3) % 19) + 0.5,
      z: ((i * 37.9) % areaDepth) - areaDepth / 2,
      speed: 15 + (i % 9) * 1.8,
    }));
  }, [areaWidth, areaDepth]);

  const windTiltRad = Math.min(0.42, (windSpeedKmh / 120) * 0.42);
  const windDriftPerSec = (windSpeedKmh / 35) * 4.5;

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;

    if (cloudsRef.current && !reducedMotion) {
      cloudsRef.current.children.forEach((cloud, idx) => {
        cloud.position.x += Math.max(0.25, windSpeedKmh * 0.025) * delta * (1 + (idx % 3) * 0.2);
        if (cloud.position.x > areaWidth / 2 + 8) cloud.position.x = -areaWidth / 2 - 8;
      });
    }

    if (rainMeshRef.current && activeDrops > 0 && !reducedMotion) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < activeDrops; i++) {
        const d = drops[i];
        d.y -= d.speed * delta;
        d.x += windDriftPerSec * delta;
        if (d.y < 0.05) {
          d.y = 18.5;
          d.x = ((i * 53.7 + t * 7) % areaWidth) - areaWidth / 2;
        }
        if (d.x > areaWidth / 2) d.x = -areaWidth / 2;
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(0, 0, -windTiltRad);
        dummy.updateMatrix();
        rainMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      rainMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (puddleGroupRef.current && rainIntensityMMHr > 10 && !reducedMotion) {
      puddleGroupRef.current.children.forEach((ring, idx) => {
        const phase = (t * 2.2 + idx * 0.35) % 1;
        ring.scale.set(0.3 + phase * 1.1, 0.3 + phase * 1.1, 1);
      });
    }
  });

  const showStormClouds = rainIntensityMMHr > 15 || windSpeedKmh > 65;
  const showHeatShimmer = ambientTempC >= 37 && rainIntensityMMHr === 0;

  return (
    <group>
      {/* 1. Volumetric Storm Clouds */}
      {showStormClouds && (
        <group ref={cloudsRef} position={[0, 17, 0]}>
          {[-14, -6, 2, 10, 16].map((cx, i) => (
            <group key={i} position={[cx, (i % 2) * 1.2, ((i * 7) % 18) - 9]}>
              <mesh>
                <sphereGeometry args={[3.2, 12, 10]} />
                <meshStandardMaterial
                  color={rainIntensityMMHr > 70 ? '#475569' : '#94A3B8'}
                  transparent
                  opacity={0.78}
                  roughness={1}
                />
              </mesh>
              <mesh position={[2.2, -0.4, 0.6]}>
                <sphereGeometry args={[2.3, 10, 8]} />
                <meshStandardMaterial
                  color={rainIntensityMMHr > 70 ? '#334155' : '#CBD5E1'}
                  transparent
                  opacity={0.72}
                  roughness={1}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 2. Wind-Angled Falling Rain Particles (InstancedMesh) */}
      {activeDrops > 0 && (
        <instancedMesh ref={rainMeshRef} args={[undefined, undefined, activeDrops]}>
          <cylinderGeometry args={[0.015, 0.015, 0.85, 4]} />
          <meshBasicMaterial color="#BAE6FD" transparent opacity={0.55} />
        </instancedMesh>
      )}

      {/* 3. Wet Roadway Puddles & Splash Rings during Rainfall */}
      {rainIntensityMMHr > 12 && (
        <group ref={puddleGroupRef} position={[0, 0.04, 0]}>
          {[
            [-6, 4],
            [-2, -2],
            [4, 3],
            [-10, -4],
            [6, -5],
            [1, 8],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, 0, pz]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.15, 0.65, 16]} />
              <meshBasicMaterial color="#7DD3FC" transparent opacity={0.4} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      )}

      {/* 4. Surface Urban/Campus Flooding Depth Layer */}
      {floodWaterDepthM > 0.08 && (
        <mesh
          position={[0, Math.min(1.8, floodWaterDepthM * 0.55), 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[areaWidth, areaDepth]} />
          <meshStandardMaterial
            color={floodWaterDepthM > 0.9 ? '#1D4ED8' : '#38BDF8'}
            transparent
            opacity={Math.min(0.6, 0.22 + floodWaterDepthM * 0.2)}
            roughness={0.18}
            metalness={0.35}
          />
        </mesh>
      )}

      {/* 5. Heatwave Urban Heat Island Ground & Canopy Warm Tint */}
      {showHeatShimmer && (
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[areaWidth, areaDepth]} />
          <meshBasicMaterial color="#D99B42" transparent opacity={0.12} />
        </mesh>
      )}

      {/* 6. Controlled Educational Earthquake Seismic Wave Rings */}
      {earthquakeMagnitude > 0 && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.5, 4.2, 32]} />
          <meshBasicMaterial color="#D85D65" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};
