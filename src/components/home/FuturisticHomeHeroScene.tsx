import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function buildProceduralEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep ocean gradient
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, 256);
    oceanGrad.addColorStop(0, '#0C4A6E');
    oceanGrad.addColorStop(0.5, '#0284C7');
    oceanGrad.addColorStop(1, '#075985');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, 512, 256);

    // Continents stylized clusters
    const landMasses: Array<[number, number, number, number, number]> = [
      // Americas
      [118, 86, 46, 34, 0.25],
      [148, 128, 22, 18, 0.4],
      [168, 175, 28, 42, -0.2],
      // Africa & Europe
      [272, 136, 36, 44, 0.1],
      [268, 76, 34, 22, -0.15],
      // Asia & Oceania
      [355, 86, 68, 38, 0.1],
      [392, 182, 26, 16, 0.3],
      // Greenland
      [196, 42, 24, 15, 0.2],
    ];

    landMasses.forEach(([x, y, rx, ry, rot]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      const landGrad = ctx.createRadialGradient(-rx * 0.2, -ry * 0.2, 4, 0, 0, Math.max(rx, ry));
      landGrad.addColorStop(0, '#4ADE80');
      landGrad.addColorStop(0.65, '#16A34A');
      landGrad.addColorStop(1, '#065F46');
      ctx.fillStyle = landGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Polar ice caps
    ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 238, 512, 18);

    // Atmospheric cloud wisps
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    for (let i = 0; i < 26; i++) {
      const cx = ((i * 73) % 480) + 16;
      const cy = ((i * 41) % 190) + 32;
      const w = 36 + (i % 5) * 14;
      const h = 7 + (i % 3) * 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w, h, (i % 4) * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const RotatingEarthMesh: React.FC = () => {
  const earthRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => buildProceduralEarthTexture(), []);

  useFrame((_, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.24;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.15;
    }
  });

  return (
    <group>
      {/* Realistic 3D Earth Globe */}
      <mesh ref={earthRef} rotation={[0.22, -1.2, 0.1]}>
        <sphereGeometry args={[1.65, 48, 48]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.52}
          metalness={0.08}
        />
      </mesh>

      {/* Atmospheric Rim Halo */}
      <mesh scale={[1.07, 1.07, 1.07]}>
        <sphereGeometry args={[1.65, 36, 36]} />
        <meshBasicMaterial
          color="#38BDF8"
          transparent
          opacity={0.18}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Subtle Orbit Telemetry Arc */}
      <mesh ref={ringRef} rotation={[1.25, 0.4, 0]}>
        <torusGeometry args={[2.18, 0.015, 12, 72]} />
        <meshBasicMaterial color="#93C5FD" transparent opacity={0.45} />
      </mesh>
    </group>
  );
};

export const FuturisticEarthCanvas: React.FC = () => {
  return (
    <div className="w-56 h-56 sm:w-72 sm:h-72 lg:w-80 lg:h-80 pointer-events-none select-none">
      <Canvas camera={{ position: [0, 0.2, 4.6], fov: 40 }} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[-4, 3, 5]} intensity={1.75} color="#FFFFFF" />
        <pointLight position={[4, -2, 3]} intensity={0.7} color="#60A5FA" />
        <RotatingEarthMesh />
      </Canvas>
    </div>
  );
};
