import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { ENVIRONMENTS_CATALOG } from '../../../services/simulationEngines/environmentsCatalog';
import { EnvironmentMetadata, TwinEnvironmentId } from '../../../types/digitalTwin';
import { Globe, MapPin, ArrowRight, Sparkles, Navigation, Layers, Compass } from 'lucide-react';

interface WorldExplorerGlobeProps {
  onSelectEnvironment: (id: TwinEnvironmentId) => void;
  selectedEnvId?: TwinEnvironmentId | null;
}

// Convert Lat/Lng to 3D Cartesian coordinates on sphere
function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}

// Pin marker component on the 3D globe surface
const GlobeMarker: React.FC<{
  env: EnvironmentMetadata;
  isSelected: boolean;
  onSelect: (env: EnvironmentMetadata) => void;
  globeRadius: number;
}> = ({ env, isSelected, onSelect, globeRadius }) => {
  const pos = useMemo(
    () => latLngToVector3(env.geographicLocation.lat, env.geographicLocation.lng, globeRadius + 0.05),
    [env.geographicLocation, globeRadius]
  );

  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 1.5;
    }
  });

  return (
    <group position={pos}>
      {/* Clickable 3D beacon pole */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(env);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        position={[0, 0.12, 0]}
      >
        <cylinderGeometry args={[0.02, 0.04, 0.25, 8]} />
        <meshStandardMaterial
          color={env.accentColor}
          emissive={env.accentColor}
          emissiveIntensity={hovered || isSelected ? 1.5 : 0.6}
        />
      </mesh>

      {/* Glowing tip beacon sphere */}
      <mesh
        position={[0, 0.28, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(env);
        }}
      >
        <sphereGeometry args={[hovered || isSelected ? 0.09 : 0.065, 16, 16]} />
        <meshStandardMaterial
          color={env.accentColor}
          emissive={env.accentColor}
          emissiveIntensity={hovered || isSelected ? 2.5 : 1.2}
        />
      </mesh>

      {/* Pulsing base ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.07, 0.11, 24]} />
        <meshBasicMaterial
          color={env.accentColor}
          transparent
          opacity={hovered || isSelected ? 0.9 : 0.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floating text label on hover or select */}
      {(hovered || isSelected) && (
        <Html distanceFactor={12} position={[0, 0.45, 0]} center>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelect(env);
            }}
            className="px-2.5 py-1 rounded-full glass-panel-dark text-[10px] font-bold whitespace-nowrap shadow-xl border border-white/20 flex items-center space-x-1.5 cursor-pointer pointer-events-auto transform -translate-y-2 hover:scale-105 transition-all"
          >
            <span
              className="w-2 h-2 rounded-full animate-ping"
              style={{ backgroundColor: env.accentColor }}
            />
            <span className="text-white">{env.name}</span>
            <span className="text-white/60 text-[9px] font-mono">
              ({env.geographicLocation.name.split(' ')[0]})
            </span>
          </div>
        </Html>
      )}
    </group>
  );
};

// Central 3D Globe with atmosphere and latitude/longitude grid rings
const EarthGlobeMesh: React.FC<{
  onSelect: (env: EnvironmentMetadata) => void;
  selectedEnv: EnvironmentMetadata | null;
}> = ({ onSelect, selectedEnv }) => {
  const globeGroupRef = useRef<THREE.Group>(null);
  const globeRadius = 2.4;

  // Slow continuous rotation when not interacting
  useFrame((_, delta) => {
    if (globeGroupRef.current && !selectedEnv) {
      globeGroupRef.current.rotation.y += delta * 0.04;
    }
  });

  return (
    <group ref={globeGroupRef}>
      {/* Main terrestrial oceanic sphere */}
      <mesh receiveShadow castShadow>
        <sphereGeometry args={[globeRadius, 48, 48]} />
        <meshStandardMaterial
          color="#16274B"
          roughness={0.65}
          metalness={0.2}
          emissive="#0D1933"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Atmospheric glowing rim */}
      <mesh>
        <sphereGeometry args={[globeRadius + 0.08, 32, 32]} />
        <meshStandardMaterial
          color="#3978E8"
          transparent
          opacity={0.12}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Coordinate wireframe grid */}
      <mesh>
        <sphereGeometry args={[globeRadius + 0.01, 24, 16]} />
        <meshBasicMaterial
          color="#3978E8"
          wireframe
          transparent
          opacity={0.08}
        />
      </mesh>

      {/* Equator & Prime Meridian rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[globeRadius + 0.015, globeRadius + 0.025, 64]} />
        <meshBasicMaterial color="#22C6D6" transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* Render all 16 geographic marker pins */}
      {ENVIRONMENTS_CATALOG.map((env) => (
        <GlobeMarker
          key={env.id}
          env={env}
          globeRadius={globeRadius}
          isSelected={selectedEnv?.id === env.id}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
};

export const WorldExplorerGlobe: React.FC<WorldExplorerGlobeProps> = ({
  onSelectEnvironment,
  selectedEnvId,
}) => {
  const [selectedEnv, setSelectedEnv] = useState<EnvironmentMetadata | null>(() => {
    if (selectedEnvId) {
      return ENVIRONMENTS_CATALOG.find((e) => e.id === selectedEnvId) || null;
    }
    return ENVIRONMENTS_CATALOG[0];
  });

  const [activeFilterGroup, setActiveFilterGroup] = useState<string>('all');

  const filteredLocations = useMemo(() => {
    if (activeFilterGroup === 'all') return ENVIRONMENTS_CATALOG;
    return ENVIRONMENTS_CATALOG.filter((e) => e.group === activeFilterGroup);
  }, [activeFilterGroup]);

  return (
    <div className="relative w-full rounded-card-xl bg-gradient-to-br from-deepNavy via-[#1B294D] to-[#141E38] p-4 md:p-8 shadow-soft-xl border border-white/10 text-white overflow-hidden">
      {/* Subtle ambient lighting glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-electricBlue/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-96 h-96 bg-vibrantViolet/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header bar */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-4 border-b border-white/10">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electricBlue/20 text-aquaCyan border border-aquaCyan/30 text-xs font-bold mb-2">
            <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '10s' }} />
            <span>Interactive World Explorer</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-2">
            <span>Global Digital Twin Infrastructure</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-300 max-w-xl mt-1">
            Rotate the 3D Earth, explore geographically grounded systems, and launch regional digital twin simulations.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white/5 p-1.5 rounded-2xl border border-white/10">
          {[
            { id: 'all', label: 'All 16 Twins' },
            { id: 'urban', label: 'Urban' },
            { id: 'industry', label: 'Industry' },
            { id: 'transportation', label: 'Transit' },
            { id: 'energy', label: 'Energy' },
            { id: 'advanced', label: 'Advanced' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilterGroup(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilterGroup === tab.id
                  ? 'bg-electricBlue text-white shadow-glow-primary'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: 3D Interactive Canvas + Regional Inspector Sidebar */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[460px]">
        {/* Left 8 Columns: 3D Canvas with Globe */}
        <div className="lg:col-span-8 h-[380px] md:h-[460px] rounded-2xl bg-deepNavy/60 border border-white/10 relative overflow-hidden flex items-center justify-center">
          <Canvas
            camera={{ position: [0, 1.2, 5.2], fov: 45 }}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={0.9} />
            <directionalLight position={[10, 10, 5]} intensity={1.4} color="#E4F9FB" />
            <pointLight position={[-10, -5, -5]} intensity={0.6} color="#8062D9" />

            <EarthGlobeMesh
              selectedEnv={selectedEnv}
              onSelect={(env) => setSelectedEnv(env)}
            />

            <OrbitControls
              enablePan={false}
              minDistance={3.2}
              maxDistance={7.5}
              rotateSpeed={0.6}
              zoomSpeed={0.8}
            />
          </Canvas>

          {/* Quick HUD controls overlay */}
          <div className="absolute bottom-3 left-3 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-[11px] text-slate-300 flex items-center space-x-2">
            <Navigation className="w-3.5 h-3.5 text-aquaCyan animate-pulse" />
            <span>Drag to rotate • Scroll to zoom • Click pin to inspect</span>
          </div>

          <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/10 text-[11px] text-slate-300 font-mono">
            <span>{filteredLocations.length} Regional Hubs</span>
          </div>
        </div>

        {/* Right 4 Columns: Interactive Selected Region Card */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
          {selectedEnv ? (
            <div className="h-full rounded-2xl bg-white/5 backdrop-blur-md border border-white/15 p-5 flex flex-col justify-between space-y-4 shadow-soft-lg">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
                    style={{
                      borderColor: `${selectedEnv.accentColor}60`,
                      color: selectedEnv.accentColor,
                      backgroundColor: `${selectedEnv.accentColor}15`,
                    }}
                  >
                    {selectedEnv.groupLabel}
                  </span>
                  <div className="flex items-center space-x-1 text-slate-400 text-xs font-mono">
                    <MapPin className="w-3 h-3 text-coralOrange" />
                    <span>{selectedEnv.geographicLocation.region}</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-black text-white">{selectedEnv.name}</h3>
                  <p className="text-xs text-aquaCyan font-medium mt-0.5">
                    {selectedEnv.geographicLocation.name}
                  </p>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedEnv.shortDescription}
                </p>

                {/* Key Subsystems */}
                <div>
                  <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 tracking-wider">
                    Key Infrastructure Subsystems
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEnv.keyComponents.slice(0, 4).map((comp, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-lg bg-white/10 text-slate-200 text-[11px] font-medium"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Primary Telemetry Metrics */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                  {selectedEnv.primaryMetrics.slice(0, 2).map((m) => (
                    <div key={m.id} className="p-2 rounded-xl bg-white/5 border border-white/10">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">{m.label}</div>
                      <div className="text-sm font-bold text-white font-mono mt-0.5">
                        {m.unit} telemetry
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => onSelectEnvironment(selectedEnv.id)}
                  className="w-full py-3 rounded-xl font-extrabold text-xs text-white shadow-glow-primary flex items-center justify-center space-x-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: `linear-gradient(135deg, ${selectedEnv.accentColor}, #3978E8)`,
                  }}
                >
                  <span>Launch 3D Digital Twin</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center text-[10px] text-slate-400">
                  Includes 7 Control Modes, What-If Lab & Telemetry
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full rounded-2xl bg-white/5 border border-white/10 p-6 flex flex-col items-center justify-center text-center">
              <Globe className="w-10 h-10 text-slate-500 mb-3 animate-pulse" />
              <p className="text-xs text-slate-300 font-medium">
                Click any regional beacon on the globe to inspect its digital twin.
              </p>
            </div>
          )}

          {/* Quick Hub Navigation list */}
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between overflow-x-auto gap-2">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex-shrink-0">
              Quick Jump:
            </span>
            <div className="flex items-center space-x-2">
              {filteredLocations.slice(0, 4).map((e) => (
                <button
                  key={e.id}
                  onClick={() => setSelectedEnv(e)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all whitespace-nowrap ${
                    selectedEnv?.id === e.id
                      ? 'bg-white text-deepNavy'
                      : 'bg-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {e.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
