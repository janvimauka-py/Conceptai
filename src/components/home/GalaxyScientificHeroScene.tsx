import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import * as THREE from 'three';
import { Sparkles, Compass, Award, ArrowDown, BookOpen, Layers } from 'lucide-react';

// 3D Spiral Galaxy Particle System
const SpiralGalaxy3D: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null);

  // Generate logarithmic spiral galaxy particles
  const [positions, colors] = useMemo(() => {
    const count = 3200;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const colorInside = new THREE.Color('#38BDF8'); // Cyan/sky
    const colorMiddle = new THREE.Color('#818CF8'); // Indigo
    const colorOutside = new THREE.Color('#EC4899'); // Rose/violet

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = Math.random() * 8.5;
      const spinAngle = radius * 1.8;
      const branchAngle = ((i % 3) * (2 * Math.PI)) / 3;

      // Random scatter
      const randomX = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.5 * radius;
      const randomY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.35 * radius;
      const randomZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.5 * radius;

      pos[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
      pos[i3 + 1] = randomY;
      pos[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

      // Color interpolation from core to outer arms
      const mixedColor =
        radius < 2.5
          ? colorInside.clone().lerp(colorMiddle, radius / 2.5)
          : colorMiddle.clone().lerp(colorOutside, (radius - 2.5) / 6.0);

      col[i3] = mixedColor.r;
      col[i3 + 1] = mixedColor.g;
      col[i3 + 2] = mixedColor.b;
    }

    return [pos, col];
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.045;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.065}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexColors
        transparent
        opacity={0.85}
      />
    </points>
  );
};

// Orbiting Atomic Rings & Glowing Core
const AtomCore3D: React.FC = () => {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.x = t * 0.5;
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = t * 0.6;
      ring2Ref.current.rotation.z = t * 0.3;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x = -t * 0.4;
      ring3Ref.current.rotation.y = t * 0.4;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Glowing Nucleus */}
      <mesh>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={1.8}
          roughness={0.1}
        />
      </mesh>

      {/* Orbiting Quantum Electron Shell Rings */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.6, 0.018, 16, 64]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.65} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.0, 0.018, 16, 64]} />
        <meshBasicMaterial color="#818CF8" transparent opacity={0.65} />
      </mesh>
      <mesh ref={ring3Ref} rotation={[-Math.PI / 3, Math.PI / 4, 0]}>
        <torusGeometry args={[2.4, 0.018, 16, 64]} />
        <meshBasicMaterial color="#EC4899" transparent opacity={0.65} />
      </mesh>
    </group>
  );
};

interface GalaxyScientificHeroSceneProps {
  onScrollToExplorer: () => void;
  onScrollToTimeline: () => void;
  onScrollToTheories: () => void;
  onSelectCategory?: (category: string) => void;
}

export const GalaxyScientificHeroScene: React.FC<GalaxyScientificHeroSceneProps> = ({
  onScrollToExplorer,
  onScrollToTimeline,
  onScrollToTheories,
  onSelectCategory,
}) => {
  const FLOATING_EQUATIONS = [
    { label: 'E = mc²', scientist: 'Einstein', color: 'from-cyan-400 to-blue-500', top: '18%', left: '8%' },
    { label: 'F = ma', scientist: 'Newton', color: 'from-amber-400 to-orange-500', top: '24%', right: '10%' },
    { label: 'iℏ ∂ψ/∂t = Ĥψ', scientist: 'Schrödinger', color: 'from-violet-400 to-purple-500', top: '68%', left: '6%' },
    { label: 'e^(iπ) + 1 = 0', scientist: 'Euler', color: 'from-pink-400 to-rose-500', top: '72%', right: '8%' },
    { label: 'Δx · Δp ≥ ℏ/2', scientist: 'Heisenberg', color: 'from-emerald-400 to-teal-500', top: '42%', left: '3%' },
    { label: '∇ × B = μ₀J + μ₀ε₀ ∂E/∂t', scientist: 'Maxwell', color: 'from-sky-400 to-indigo-500', top: '48%', right: '4%' },
  ];

  return (
    <div className="relative w-full min-h-[580px] md:min-h-[640px] rounded-3xl overflow-hidden bg-gradient-to-b from-[#050B17] via-[#0A1226] to-[#070D1B] border border-cyan-500/25 shadow-2xl flex flex-col justify-between p-6 sm:p-10 select-none">
      {/* Three.js Interactive 3D Galaxy Canvas */}
      <div className="absolute inset-0 z-0 pointer-events-auto opacity-75">
        <Canvas camera={{ position: [0, 5, 9.5], fov: 48 }}>
          <ambientLight intensity={0.4} />
          <pointLight position={[0, 0, 0]} intensity={2.5} color="#38BDF8" />
          <Float speed={1.5} rotationIntensity={0.6} floatIntensity={0.8}>
            <SpiralGalaxy3D />
            <AtomCore3D />
          </Float>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.35}
            maxPolarAngle={Math.PI / 2.1}
            minPolarAngle={Math.PI / 3.8}
          />
        </Canvas>
      </div>

      {/* Radial vignette overlay */}
      <div className="absolute inset-0 z-1 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_20%,rgba(5,11,23,0.85)_85%)]" />

      {/* Floating Mathematical Equations */}
      {FLOATING_EQUATIONS.map((eq, i) => (
        <div
          key={i}
          style={{ top: eq.top, left: eq.left, right: eq.right }}
          className="hidden md:flex absolute z-10 pointer-events-none items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/75 border border-white/10 backdrop-blur-md shadow-lg animate-float"
        >
          <span className={`text-xs font-black bg-gradient-to-r ${eq.color} bg-clip-text text-transparent font-mono tracking-wide`}>
            {eq.label}
          </span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            ({eq.scientist})
          </span>
        </div>
      ))}

      {/* Top Header Badge */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-400/40 backdrop-blur-md shadow-lg">
          <Sparkles className="w-4 h-4 text-cyan-300 animate-spin-slow" />
          <span className="text-xs font-black uppercase tracking-widest bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 bg-clip-text text-transparent">
            ConceptAI • Scientific Museum &amp; Discovery Explorer
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">
            56 Verified Minds • 2,500+ Years of Science
          </span>
        </div>
      </div>

      {/* Center Hero Heading & Subtitle */}
      <div className="relative z-10 max-w-4xl mx-auto text-center my-auto py-6">
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight sm:leading-none">
          DISCOVER THE MINDS THAT{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(56,189,248,0.4)]">
            CHANGED THE WORLD
          </span>
        </h1>

        <p className="mt-4 sm:mt-5 text-sm sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
          Explore the greatest scientific minds, revolutionary discoveries, mathematical breakthroughs, and theories that shaped our universe.
        </p>

        {/* Quick Action Buttons */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onScrollToExplorer}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-sm shadow-[0_0_25px_rgba(56,189,248,0.35)] transition-all flex items-center gap-2 active:scale-95"
          >
            <Compass className="w-4 h-4" />
            <span>Explore 56 Scientists</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onScrollToTimeline}
            className="px-5 py-3 rounded-2xl bg-slate-900/85 hover:bg-slate-800 text-cyan-200 border border-cyan-400/40 backdrop-blur-md font-bold text-sm transition-all flex items-center gap-2 active:scale-95"
          >
            <BookOpen className="w-4 h-4 text-cyan-300" />
            <span>Historical Timeline (600 BCE – Present)</span>
          </button>

          <button
            onClick={onScrollToTheories}
            className="px-4 py-3 rounded-2xl bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-200 border border-indigo-400/40 backdrop-blur-md font-bold text-sm transition-all flex items-center gap-2 active:scale-95"
          >
            <Award className="w-4 h-4 text-indigo-300" />
            <span>Greatest Theories</span>
          </button>
        </div>

        {/* Quick Category Jump Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 text-xs">
          <span className="text-slate-400 font-bold mr-1 text-[11px] uppercase tracking-wider">
            Jump to:
          </span>
          {[
            { id: 'mathematics', label: 'Mathematics (16)', color: 'border-cyan-500/40 text-cyan-300 bg-cyan-950/40' },
            { id: 'physics', label: 'Physics (22)', color: 'border-indigo-500/40 text-indigo-300 bg-indigo-950/40' },
            { id: 'computer_science', label: 'Logic & CS (13)', color: 'border-blue-500/40 text-blue-300 bg-blue-950/40' },
            { id: 'astronomy', label: 'Astronomy', color: 'border-amber-500/40 text-amber-300 bg-amber-950/40' },
            { id: 'chemistry', label: 'Chemistry', color: 'border-pink-500/40 text-pink-300 bg-pink-950/40' },
            { id: 'biology_medicine', label: 'Biology & Medicine', color: 'border-emerald-500/40 text-emerald-300 bg-emerald-950/40' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                if (onSelectCategory) onSelectCategory(cat.id);
                onScrollToExplorer();
              }}
              className={`px-3 py-1 rounded-xl border backdrop-blur-md font-bold transition-all hover:scale-105 active:scale-95 ${cat.color}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Metrics Bar */}
      <div className="relative z-10 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="p-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
          <p className="text-lg sm:text-xl font-black text-cyan-300">56</p>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Verified Scientists</p>
        </div>
        <div className="p-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
          <p className="text-lg sm:text-xl font-black text-indigo-300">2,600 Yrs</p>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Discovery Timeline</p>
        </div>
        <div className="p-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
          <p className="text-lg sm:text-xl font-black text-pink-300">25+</p>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Nobel &amp; Field Medals</p>
        </div>
        <div className="p-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
          <p className="text-lg sm:text-xl font-black text-emerald-300">100%</p>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Historical Grounding</p>
        </div>
      </div>
    </div>
  );
};
