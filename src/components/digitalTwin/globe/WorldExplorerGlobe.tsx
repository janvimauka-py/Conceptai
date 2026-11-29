import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { ENVIRONMENTS_CATALOG } from '../../../services/simulationEngines/environmentsCatalog';
import {
  getCategoryForEnvironment,
  HUB_IMPLEMENTATION_STAGE,
} from '../../../services/simulationEngines/infrastructureLibrary';
import { EnvironmentMetadata, TwinEnvironmentId } from '../../../types/digitalTwin';
import { getEarthTextures } from '../../../utils/earthTextures';
import { DataProvenanceBadge } from '../../common/DataProvenanceBadge';
import { WebGLErrorBoundary } from '../engine/WebGLErrorBoundary';
import {
  Globe,
  MapPin,
  ArrowRight,
  Navigation,
  Compass,
  CloudRain,
  Flame,
  Wind,
  ShieldAlert,
  Layers,
} from 'lucide-react';

interface WorldExplorerGlobeProps {
  onSelectEnvironment: (id: TwinEnvironmentId) => void;
  selectedEnvId?: TwinEnvironmentId | null;
}

type GlobeHazardLayer = 'geography' | 'flood' | 'heat' | 'grid';

// Convert Lat/Lng to 3D Cartesian coordinates matching Three.js SphereGeometry equirectangular UV
function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}

// Hazard telemetry metadata per region for realistic environmental impact preview
const REGIONAL_HAZARD_PROFILES: Record<
  string,
  { floodRisk: string; heatStress: string; gridVulnerability: string; primaryEvent: string }
> = {
  smart_city: {
    floodRisk: 'High (Coastal Typhoon Surge)',
    heatStress: 'Elevated (Urban Heat Island +3.8°C)',
    gridVulnerability: 'Peak HVAC + Transit Load',
    primaryEvent: 'Stormwater Runoff & Substation Protection',
  },
  renewable_energy: {
    floodRisk: 'Offshore Gale Waves (6.2m)',
    heatStress: 'Low (Marine Temperate)',
    gridVulnerability: 'Intermittent Wind Ramp',
    primaryEvent: 'High-Wind Turbine Feathering & BESS Balance',
  },
  water_management: {
    floodRisk: 'Snowmelt Reservoir Spillway Stress',
    heatStress: 'Severe Evaporation Deficit',
    gridVulnerability: 'Hydro Generation Head Loss',
    primaryEvent: 'Aqueduct Pressure & Drought Allocation',
  },
  smart_agriculture: {
    floodRisk: 'Low (Alluvial Basin)',
    heatStress: 'Extreme (+42°C Evapotranspiration)',
    gridVulnerability: 'Irrigation Pumping Peak',
    primaryEvent: 'Soil Moisture Depletion & Precision Drip',
  },
};

// Pin marker component on the 3D globe surface oriented along radial normal
const GlobeMarker: React.FC<{
  env: EnvironmentMetadata;
  isSelected: boolean;
  onSelect: (env: EnvironmentMetadata) => void;
  globeRadius: number;
  hazardLayer: GlobeHazardLayer;
}> = ({ env, isSelected, onSelect, globeRadius, hazardLayer }) => {
  const { position, quaternion } = useMemo(() => {
    const posArr = latLngToVector3(env.geographicLocation.lat, env.geographicLocation.lng, globeRadius);
    const vec = new THREE.Vector3(...posArr);
    const up = new THREE.Vector3(0, 1, 0);
    const quat = new THREE.Quaternion().setFromUnitVectors(up, vec.clone().normalize());
    return { position: posArr, quaternion: quat };
  }, [env.geographicLocation, globeRadius]);

  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 1.4;
      const pulse = 1 + Math.sin(Date.now() * 0.004) * 0.15;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const pinColor = useMemo(() => {
    if (hazardLayer === 'flood') return '#22C6D6';
    if (hazardLayer === 'heat') return '#FF936B';
    if (hazardLayer === 'grid') return '#F59E0B';
    return env.accentColor;
  }, [hazardLayer, env.accentColor]);

  return (
    <group position={position} quaternion={quaternion}>
      {/* Surface contact ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.055, 0.095, 24]} />
        <meshBasicMaterial
          color={pinColor}
          transparent
          opacity={hovered || isSelected ? 0.95 : 0.55}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Vertical beacon mast */}
      <mesh
        position={[0, 0.11, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(env);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <cylinderGeometry args={[0.015, 0.03, 0.22, 8]} />
        <meshStandardMaterial
          color={pinColor}
          emissive={pinColor}
          emissiveIntensity={hovered || isSelected ? 1.8 : 0.7}
        />
      </mesh>

      {/* Beacon orb */}
      <mesh
        position={[0, 0.24, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(env);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[hovered || isSelected ? 0.075 : 0.052, 16, 16]} />
        <meshStandardMaterial
          color={pinColor}
          emissive={pinColor}
          emissiveIntensity={hovered || isSelected ? 2.4 : 1.1}
        />
      </mesh>

      {/* Interactive HTML Pin Badge */}
      {(hovered || isSelected) && (
        <Html distanceFactor={10} position={[0, 0.38, 0]} center>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelect(env);
            }}
            className="px-2.5 py-1 rounded-full glass-panel-dark text-[10px] font-bold whitespace-nowrap shadow-xl border border-white/25 flex items-center space-x-1.5 cursor-pointer pointer-events-auto transform -translate-y-1 hover:scale-105 transition-all"
          >
            <span
              className="w-2 h-2 rounded-full animate-ping"
              style={{ backgroundColor: pinColor }}
            />
            <span className="text-white">{env.name}</span>
            <span className="text-aquaCyan text-[9px] font-mono">
              {env.geographicLocation.name.split(' ')[0]}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
};

// Realistic 3D Earth Globe with Continents, Oceans, Bump Relief, Clouds & Atmosphere
const RealisticEarthMesh: React.FC<{
  onSelect: (env: EnvironmentMetadata) => void;
  selectedEnv: EnvironmentMetadata | null;
  locations: EnvironmentMetadata[];
  hazardLayer: GlobeHazardLayer;
  autoRotate: boolean;
}> = ({ onSelect, selectedEnv, locations, hazardLayer, autoRotate }) => {
  const globeGroupRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const globeRadius = 2.45;

  const textures = useMemo(() => getEarthTextures(), []);

  useFrame((_, delta) => {
    if (globeGroupRef.current && autoRotate) {
      globeGroupRef.current.rotation.y += delta * 0.045;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.065;
    }
  });

  return (
    <group ref={globeGroupRef} rotation={[0.18, -1.8, 0]}>
      {/* Primary Realistic Earth Sphere */}
      <mesh receiveShadow castShadow>
        <sphereGeometry args={[globeRadius, 64, 64]} />
        <meshStandardMaterial
          map={textures.colorMap}
          bumpMap={textures.bumpMap}
          bumpScale={0.045}
          roughnessMap={textures.roughnessMap}
          roughness={0.85}
          metalness={0.12}
        />
      </mesh>

      {/* Translucent Drifting Cloud Sphere */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[globeRadius + 0.028, 48, 48]} />
        <meshStandardMaterial
          map={textures.cloudsMap}
          transparent
          opacity={hazardLayer === 'flood' ? 0.72 : 0.48}
          depthWrite={false}
          roughness={0.9}
        />
      </mesh>

      {/* Subtle Coordinate Latitude/Longitude Overlay */}
      <mesh>
        <sphereGeometry args={[globeRadius + 0.008, 36, 18]} />
        <meshBasicMaterial color="#38BDF8" wireframe transparent opacity={0.06} />
      </mesh>

      {/* Atmospheric Outer Glow Halo */}
      <mesh>
        <sphereGeometry args={[globeRadius + 0.14, 48, 48]} />
        <meshBasicMaterial
          color={hazardLayer === 'heat' ? '#FF936B' : '#3978E8'}
          transparent
          opacity={0.11}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Geographically Grounded Regional Digital Twin Pins */}
      {locations.map((env) => (
        <GlobeMarker
          key={env.id}
          env={env}
          globeRadius={globeRadius}
          isSelected={selectedEnv?.id === env.id}
          onSelect={onSelect}
          hazardLayer={hazardLayer}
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
  const [hazardLayer, setHazardLayer] = useState<GlobeHazardLayer>('geography');
  const [autoRotate, setAutoRotate] = useState(true);

  const filteredLocations = useMemo(() => {
    if (activeFilterGroup === 'all') return ENVIRONMENTS_CATALOG;
    return ENVIRONMENTS_CATALOG.filter((e) => e.group === activeFilterGroup);
  }, [activeFilterGroup]);

  const hazardProfile = selectedEnv
    ? REGIONAL_HAZARD_PROFILES[selectedEnv.id] || {
        floodRisk: 'Moderate (Seasonal Precipitation)',
        heatStress: 'Nominal (+1.5°C Baseline)',
        gridVulnerability: 'Standard Regional Feeder',
        primaryEvent: 'Multi-Hazard Infrastructure Resilience Testing',
      }
    : null;

  return (
    <div className="relative w-full rounded-card-xl bg-gradient-to-br from-deepNavy via-[#162447] to-[#0D162E] p-4 md:p-8 shadow-soft-xl border border-white/10 text-white overflow-hidden">
      {/* Ambient lighting accents */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-electricBlue/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-96 h-96 bg-aquaCyan/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header bar */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4 pb-4 border-b border-white/10">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electricBlue/20 text-aquaCyan border border-aquaCyan/30 text-xs font-bold mb-2">
            <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '12s' }} />
            <span>Global Digital Twin & Environmental Impact Earth Explorer</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            Global Infrastructure & Climate Simulator
          </h2>
          <p className="text-xs md:text-sm text-slate-300 max-w-2xl mt-1">
            Inspect realistic global terrain, monitor regional environmental hazard telemetry, and open any city or engineering twin in full 3D.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white/5 p-1.5 rounded-2xl border border-white/10">
          {[
            { id: 'all', label: `All ${ENVIRONMENTS_CATALOG.length} Regions` },
            { id: 'urban', label: 'Urban' },
            { id: 'industry', label: 'Industry' },
            { id: 'transportation', label: 'Transit' },
            { id: 'energy', label: 'Energy & Env' },
            { id: 'advanced', label: 'Health / Space / EOC' },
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

      {/* Main Grid: Realistic 3D Earth Canvas + Regional Telemetry Sidebar */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[480px]">
        {/* Left 8 Columns: Realistic 3D Globe */}
        <div className="lg:col-span-8 h-[400px] md:h-[490px] rounded-2xl bg-[#070D1D] border border-white/15 relative overflow-hidden">
          <WebGLErrorBoundary environmentName="3D Earth Globe">
            <Canvas
              camera={{ position: [0, 1.4, 5.8], fov: 42 }}
              gl={{ antialias: true, alpha: true }}
            >
              <ambientLight intensity={0.75} />
              <directionalLight position={[8, 6, 8]} intensity={2.1} color="#FFFDF5" />
              <pointLight position={[-10, -4, -6]} intensity={0.45} color="#3978E8" />
              <Stars radius={50} depth={30} count={1600} factor={2.5} fade speed={0.4} />

              <RealisticEarthMesh
                selectedEnv={selectedEnv}
                onSelect={(env) => {
                  setSelectedEnv(env);
                  setAutoRotate(false);
                }}
                locations={filteredLocations}
                hazardLayer={hazardLayer}
                autoRotate={autoRotate}
              />

              <OrbitControls
                enablePan={false}
                minDistance={3.3}
                maxDistance={8.0}
                rotateSpeed={0.55}
                zoomSpeed={0.8}
                onStart={() => setAutoRotate(false)}
              />
            </Canvas>
          </WebGLErrorBoundary>

          {/* Top Left Layer Overlay Selector */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 bg-black/55 backdrop-blur-md p-1.5 rounded-xl border border-white/15">
            <span className="text-[10px] font-bold text-slate-300 px-1.5 flex items-center space-x-1">
              <Layers className="w-3 h-3 text-aquaCyan" />
              <span>Layer:</span>
            </span>
            {[
              { id: 'geography', label: 'Geography', icon: <Globe className="w-3 h-3" /> },
              { id: 'flood', label: 'Flood & Storm', icon: <CloudRain className="w-3 h-3" /> },
              { id: 'heat', label: 'Heat Stress', icon: <Flame className="w-3 h-3" /> },
              { id: 'grid', label: 'Grid Risk', icon: <Wind className="w-3 h-3" /> },
            ].map((l) => (
              <button
                key={l.id}
                onClick={() => setHazardLayer(l.id as GlobeHazardLayer)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center space-x-1 transition-all ${
                  hazardLayer === l.id
                    ? 'bg-aquaCyan text-deepNavy'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {l.icon}
                <span>{l.label}</span>
              </button>
            ))}
          </div>

          {/* Top Right Spin Toggle */}
          <button
            onClick={() => setAutoRotate((r) => !r)}
            className="absolute top-3 right-3 bg-black/55 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/15 text-[10px] text-slate-200 font-bold hover:bg-white/15 transition-all"
          >
            {autoRotate ? '⏸ Pause Spin' : '▶ Auto-Spin'}
          </button>

          {/* Bottom Navigation Tips */}
          <div className="absolute bottom-3 left-3 bg-black/55 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/15 text-[11px] text-slate-200 flex items-center space-x-2">
            <Navigation className="w-3.5 h-3.5 text-aquaCyan animate-pulse" />
            <span>Drag Earth to rotate • Scroll to zoom • Select any regional beacon</span>
          </div>
        </div>

        {/* Right 4 Columns: Regional Environmental & Infrastructure Inspector */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-3">
          {selectedEnv && hazardProfile ? (
            <div className="h-full rounded-2xl bg-white/5 backdrop-blur-md border border-white/15 p-5 flex flex-col justify-between space-y-4 shadow-soft-lg">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
                    style={{
                      borderColor: `${selectedEnv.accentColor}60`,
                      color: selectedEnv.accentColor,
                      backgroundColor: `${selectedEnv.accentColor}15`,
                    }}
                  >
                    Cat {getCategoryForEnvironment(selectedEnv.id).code} • {getCategoryForEnvironment(selectedEnv.id).shortLabel}
                  </span>
                  <DataProvenanceBadge
                    type={getCategoryForEnvironment(selectedEnv.id).defaultProvenance}
                    compact
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-black text-white">{selectedEnv.name}</h3>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-300">
                      <MapPin className="w-3 h-3 text-coralOrange" />
                      {selectedEnv.geographicLocation.lat.toFixed(1)}°, {selectedEnv.geographicLocation.lng.toFixed(1)}°
                    </span>
                  </div>
                  <p className="text-xs text-aquaCyan font-semibold mt-0.5">
                    {selectedEnv.geographicLocation.name} ({selectedEnv.geographicLocation.region})
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Illustrative regional engineering model anchored to real coordinates.{' '}
                    {HUB_IMPLEMENTATION_STAGE[selectedEnv.id] === 'ready'
                      ? 'Full 3D twin ready.'
                      : 'Human-centered full upgrade in progress.'}
                  </p>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedEnv.shortDescription}
                </p>

                {/* Environmental Hazard Telemetry Box */}
                <div className="p-3 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
                  <div className="flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider text-coralOrange">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Regional Environmental Risk Profile</span>
                  </div>
                  <div className="text-[11px] space-y-1 text-slate-200">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Hydrological:</span>
                      <span className="font-semibold text-right">{hazardProfile.floodRisk}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Thermal:</span>
                      <span className="font-semibold text-right">{hazardProfile.heatStress}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Focus Simulation:</span>
                      <span className="font-semibold text-aquaCyan text-right">
                        {hazardProfile.primaryEvent}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Key Subsystems */}
                <div>
                  <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 tracking-wider">
                    Modeled 3D Infrastructure
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEnv.keyComponents.slice(0, 4).map((comp, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-lg bg-white/10 text-slate-200 text-[10px] font-medium"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>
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
                  <span>Enter Realistic 3D Regional Twin</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center text-[10px] text-slate-400">
                  Simulate floods, heatwaves, pipe bursts & deploy engineering solutions
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full rounded-2xl bg-white/5 border border-white/10 p-6 flex flex-col items-center justify-center text-center">
              <Globe className="w-10 h-10 text-slate-500 mb-3 animate-pulse" />
              <p className="text-xs text-slate-300 font-medium">
                Click any regional beacon on the Earth to inspect its infrastructure twin.
              </p>
            </div>
          )}

          {/* Quick Regional Switcher */}
          <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between overflow-x-auto gap-2">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex-shrink-0 pl-1">
              Regions:
            </span>
            <div className="flex items-center space-x-1.5">
              {filteredLocations.slice(0, 5).map((e) => (
                <button
                  key={e.id}
                  onClick={() => {
                    setSelectedEnv(e);
                    setAutoRotate(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all whitespace-nowrap ${
                    selectedEnv?.id === e.id
                      ? 'bg-aquaCyan text-deepNavy'
                      : 'bg-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {e.geographicLocation.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
