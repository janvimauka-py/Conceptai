import React, { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Text } from '@react-three/drei';
import { Maximize2, Minimize2 } from 'lucide-react';
import * as THREE from 'three';
import {
  SpaceSimulationState,
  SPACE_ZONES,
  buildSpaceHumanCharacters,
} from '../../../services/simulationEngines/spaceSimulationEngine';
import {
  HumanCharacterSpec,
  InspectableTwinObject,
  QualityPreset,
} from '../../../types/digitalTwin';
import { HumanCharacterSystem } from '../engine/HumanCharacterSystem';
import { HumanViewportOverlayCard } from '../engine/HumanViewportOverlayCard';
import {
  HumanDebugOverlayBadge,
  HumanDebugSceneProbe,
  HumanDebugSummary,
} from '../engine/HumanCharacterDebugCheck';
import { WebGLErrorBoundary } from '../engine/WebGLErrorBoundary';
import { getEarthTextures } from '../../../utils/earthTextures';

interface SpaceTwinCanvasProps {
  state: SpaceSimulationState;
  viewMode: 'exterior' | 'interior';
  selectedZone: number;
  showUnderground: boolean;
  selectedCharacterId: string | null;
  onSelectCharacter: (c: HumanCharacterSpec) => void;
  onClearCharacter?: () => void;
  onSelectObject: (obj: InspectableTwinObject) => void;
  highlightAffected?: boolean;
  onToggleHighlightAffected?: () => void;
  onOpenSolutions?: () => void;
  qualityPreset?: QualityPreset;
  reducedMotion?: boolean;
  compactMode?: boolean;
}

const SpaceCameraRig: React.FC<{ selectedZone: number; viewMode: 'exterior' | 'interior' }> = ({
  selectedZone,
  viewMode,
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (!controlsRef.current) return;
    const z = SPACE_ZONES.find((x) => x.floorNumber === selectedZone) || SPACE_ZONES[0];
    if (viewMode === 'interior' && selectedZone === 2) {
      camera.position.set(0, 5.5, 6.8);
      controlsRef.current.target.set(0, 0, 0);
    } else {
      camera.position.set(...z.cameraPosition);
      controlsRef.current.target.set(...z.cameraTarget);
    }
    controlsRef.current.update();
  }, [selectedZone, viewMode, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      minDistance={2.5}
      maxDistance={60}
    />
  );
};

// ZONE 0: Immersive Solar System, Sun, Planets, Earth+Moon, Asteroids, Nebulae, Galaxies & Asteroid Threat
const SolarSystemUniverse3D: React.FC<{
  state: SpaceSimulationState;
  reducedMotion: boolean;
  onSelectObject: (obj: InspectableTwinObject) => void;
}> = ({ state, reducedMotion, onSelectObject }) => {
  const earthTextures = useMemo(() => getEarthTextures(), []);
  const orbitGroupRef = useRef<THREE.Group>(null);
  const asteroidRef = useRef<THREE.Group>(null);
  const cmeWaveRef = useRef<THREE.Mesh>(null);
  const galaxyRef = useRef<THREE.Group>(null);

  const planets = useMemo(
    () => [
      { name: 'Mercury', r: 0.25, dist: 3.4, speed: 1.6, color: '#94A3B8', info: 'Innermost rocky planet orbiting at 47.4 km/s.' },
      { name: 'Venus', r: 0.42, dist: 5.0, speed: 1.15, color: '#FBBF24', info: 'Dense CO2 greenhouse atmosphere and 465°C surface.' },
      { name: 'Earth', r: 0.56, dist: 7.2, speed: 0.85, color: '#3B82F6', isEarth: true, info: 'Habitable ocean world protected by magnetosphere and atmosphere.' },
      { name: 'Mars', r: 0.36, dist: 9.4, speed: 0.65, color: '#EF4444', info: 'Iron-oxide desert world hosting robotic rovers.' },
      { name: 'Jupiter', r: 1.1, dist: 13.4, speed: 0.38, color: '#F59E0B', info: 'Largest gas giant deflecting many outer comets.' },
      { name: 'Saturn', r: 0.9, dist: 17.0, speed: 0.28, color: '#FDE68A', hasRings: true, info: 'Ringed gas giant composed of ice and rock particles.' },
    ],
    []
  );

  const planetRefs = useRef<Array<THREE.Group | null>>([]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    planets.forEach((p, idx) => {
      const grp = planetRefs.current[idx];
      if (grp) {
        const ang = t * p.speed * 0.35 + idx * 1.1;
        grp.position.set(Math.cos(ang) * p.dist, 0, Math.sin(ang) * p.dist);
        grp.rotation.y += delta * 0.6;
      }
    });
    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.y += delta * 0.04;
    }
    if (galaxyRef.current) {
      galaxyRef.current.rotation.y += delta * 0.015;
    }
    if (asteroidRef.current && state.asteroidThreatActive) {
      const deflected = state.appliedSolutions.includes('solar_shield_and_maneuver');
      const progress = (t * 0.35) % 1;
      asteroidRef.current.position.set(
        THREE.MathUtils.lerp(-14, deflected ? 10 : 7.2, progress),
        THREE.MathUtils.lerp(4.5, deflected ? 3.5 : 0.2, progress),
        THREE.MathUtils.lerp(-10, deflected ? 8 : 0, progress)
      );
      asteroidRef.current.rotation.x += delta * 1.4;
      asteroidRef.current.rotation.y += delta * 1.1;
    }
    if (cmeWaveRef.current && state.solarStormActive) {
      const s = 1 + ((t * 1.8) % 6);
      cmeWaveRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group>
      {/* Distant Spiral Galaxy & Nebula Backdrop Clouds */}
      <group ref={galaxyRef} position={[0, 6, -28]} rotation={[0.5, 0.2, 0.3]}>
        <mesh>
          <torusGeometry args={[9, 1.8, 12, 48]} />
          <meshBasicMaterial color="#7C3AED" transparent opacity={0.14} />
        </mesh>
        <mesh>
          <torusGeometry args={[5.5, 1.2, 12, 36]} />
          <meshBasicMaterial color="#0EA5E9" transparent opacity={0.16} />
        </mesh>
        <mesh>
          <sphereGeometry args={[2.4, 16, 16]} />
          <meshBasicMaterial color="#FDE68A" transparent opacity={0.35} />
        </mesh>
      </group>

      {/* Radiant Sun & Corona */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'sun_star',
            name: 'The Sun (G-Type Main-Sequence Star)',
            category: 'Stellar Core',
            status: state.solarStormActive ? 'alert' : 'operational',
            description:
              'Nuclear fusion core converting hydrogen into helium, illuminating the Solar System and driving space weather.',
            specifications: {
              'Surface Temp': '5,778 K',
              'Solar Output': `${state.solarOutputPercent}%`,
              'CME Storm': state.solarStormActive ? 'ACTIVE ALERT' : 'Quiet Solar Wind',
            },
          });
        }}
      >
        <mesh>
          <sphereGeometry args={[2.0, 32, 32]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive={state.solarStormActive ? '#EF4444' : '#F97316'}
            emissiveIntensity={state.solarStormActive ? 1.8 : 1.1}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[2.35, 24, 24]} />
          <meshBasicMaterial color="#FDE047" transparent opacity={0.18} />
        </mesh>
        {state.solarStormActive && (
          <mesh ref={cmeWaveRef}>
            <sphereGeometry args={[2.2, 24, 24]} />
            <meshBasicMaterial color="#EF4444" transparent opacity={0.22} wireframe />
          </mesh>
        )}
      </group>

      {/* Planetary Orbit Paths & 6 Planets + Earth's Moon */}
      {planets.map((p, idx) => (
        <React.Fragment key={p.name}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[p.dist - 0.03, p.dist + 0.03, 64]} />
            <meshBasicMaterial color="#475569" transparent opacity={0.45} side={THREE.DoubleSide} />
          </mesh>
          <group
            ref={(el) => {
              planetRefs.current[idx] = el;
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: `planet_${p.name.toLowerCase()}`,
                name: p.name,
                category: 'Solar System Planet',
                status: p.isEarth && state.asteroidThreatActive ? 'warning' : 'operational',
                description: p.info,
                specifications: {
                  'Orbit Radius': `${p.dist} AU (Scaled)`,
                  'Visual Diameter': `${(p.r * 2).toFixed(2)} units`,
                },
              });
            }}
          >
            <mesh>
              <sphereGeometry args={[p.r, 28, 28]} />
              {p.isEarth ? (
                <meshStandardMaterial map={earthTextures.colorMap} roughness={0.65} />
              ) : (
                <meshStandardMaterial color={p.color} roughness={0.6} />
              )}
            </mesh>
            {/* Earth's Orbiting Moon + Satellite */}
            {p.isEarth && (
              <group>
                <mesh position={[1.15, 0.15, 0]}>
                  <sphereGeometry args={[0.16, 16, 16]} />
                  <meshStandardMaterial color="#CBD5E1" roughness={0.9} />
                </mesh>
                <mesh position={[-0.9, 0.35, 0.2]}>
                  <boxGeometry args={[0.14, 0.14, 0.14]} />
                  <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.6} />
                </mesh>
              </group>
            )}
            {/* Saturn's Rings */}
            {p.hasRings && (
              <mesh rotation={[Math.PI / 2.4, 0, 0]}>
                <ringGeometry args={[1.2, 1.95, 36]} />
                <meshStandardMaterial color="#E2C799" side={THREE.DoubleSide} transparent opacity={0.85} />
              </mesh>
            )}
          </group>
        </React.Fragment>
      ))}

      {/* Main Asteroid Belt */}
      <group ref={orbitGroupRef}>
        {Array.from({ length: 42 }).map((_, i) => {
          const ang = (i / 42) * Math.PI * 2;
          const rad = 11.1 + (i % 3) * 0.35;
          return (
            <mesh key={i} position={[Math.cos(ang) * rad, ((i % 5) - 2) * 0.25, Math.sin(ang) * rad]}>
              <dodecahedronGeometry args={[0.11 + (i % 3) * 0.04, 0]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.9} />
            </mesh>
          );
        })}
      </group>

      {/* Hypothetical Near-Earth Asteroid Scenario */}
      {state.asteroidThreatActive && (
        <group>
          <group ref={asteroidRef}>
            <mesh>
              <dodecahedronGeometry args={[0.48, 1]} />
              <meshStandardMaterial
                color={state.appliedSolutions.includes('solar_shield_and_maneuver') ? '#10B981' : '#EF4444'}
                emissive={state.appliedSolutions.includes('solar_shield_and_maneuver') ? '#10B981' : '#DC2626'}
                emissiveIntensity={0.7}
              />
            </mesh>
          </group>
          <Text position={[0, 6.2, 0]} fontSize={0.55} color="#FCA5A5" anchorX="center">
            {state.appliedSolutions.includes('solar_shield_and_maneuver')
              ? 'KINETIC IMPACTOR DEFLECTION SUCCESSFUL (SAFE TRAJECTORY)'
              : 'HYPOTHETICAL NEAR-EARTH ASTEROID APPROACH (SIMULATED)'}
          </Text>
        </group>
      )}

      <Text position={[0, -5.2, 0]} fontSize={0.52} color="#CBD5E1" anchorX="center">
        SOLAR SYSTEM, ASTEROID BELT &amp; DEEP SPACE NEBULAE (SCALED EDUCATIONAL VIEW)
      </Text>
    </group>
  );
};

// ZONE 1: Highly Detailed 3D Black Hole (Accretion Disk, Event Horizon, Gravitational Lensing, Distorted Light)
const BlackHoleUniverse3D: React.FC<{
  reducedMotion: boolean;
  onSelectObject: (obj: InspectableTwinObject) => void;
}> = ({ reducedMotion, onSelectObject }) => {
  const diskRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (diskRef.current) {
      diskRef.current.rotation.y += delta * 0.75;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y -= delta * 0.35;
    }
  });

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelectObject({
          id: 'black_hole_core',
          name: 'Supermassive Black Hole & Accretion Disk',
          category: 'Relativistic Astrophysics',
          status: 'operational',
          description:
            'A spacetime region of extreme gravity where escape velocity exceeds the speed of light. Surrounding plasma forms a superheated accretion disk while light bends around the photon sphere (gravitational lensing).',
          specifications: {
            'Schwarzschild Radius': 'r_s = 2GM / c²',
            'Accretion Plasma Temp': '> 10,000,000 K (Simulated)',
            'Optical Effect': 'Einstein Ring & Doppler Beaming',
          },
        });
      }}
    >
      {/* Event Horizon Pitch-Black Singularity Sphere */}
      <mesh>
        <sphereGeometry args={[1.65, 48, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Photon Sphere Sharp Glowing Rim */}
      <mesh>
        <sphereGeometry args={[1.76, 48, 48]} />
        <meshBasicMaterial color="#FDBA74" transparent opacity={0.28} side={THREE.BackSide} />
      </mesh>

      {/* Gravitational Lensing Halo (Vertical Distorted Light Ring Bending Over & Under Horizon) */}
      <mesh>
        <torusGeometry args={[2.12, 0.12, 24, 80]} />
        <meshBasicMaterial color="#FDE68A" transparent opacity={0.85} />
      </mesh>
      <mesh rotation={[0, Math.PI / 6, 0]}>
        <torusGeometry args={[2.28, 0.08, 20, 80]} />
        <meshBasicMaterial color="#FB923C" transparent opacity={0.45} />
      </mesh>

      {/* Relativistic Polar Plasma Jets */}
      <mesh position={[0, 4.4, 0]}>
        <coneGeometry args={[0.35, 6.2, 20, 1, true]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.32} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -4.4, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.35, 6.2, 20, 1, true]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.32} side={THREE.DoubleSide} />
      </mesh>

      {/* Multi-Layered Swirling Accretion Disk */}
      <group ref={diskRef} rotation={[0.18, 0, 0.08]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.0, 3.2, 64]} />
          <meshBasicMaterial color="#FEF08A" transparent opacity={0.92} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.1, 4.8, 64]} />
          <meshBasicMaterial color="#F97316" transparent opacity={0.75} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[4.7, 6.8, 64]} />
          <meshBasicMaterial color="#B91C1C" transparent opacity={0.42} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Spiraling Infalling Matter Particles */}
      <group ref={particlesRef}>
        {Array.from({ length: 64 }).map((_, i) => {
          const ang = (i / 64) * Math.PI * 2;
          const r = 2.4 + (i % 7) * 0.65;
          return (
            <mesh key={i} position={[Math.cos(ang) * r, ((i % 5) - 2) * 0.14, Math.sin(ang) * r]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshBasicMaterial color={i % 2 === 0 ? '#FDE047' : '#38BDF8'} />
            </mesh>
          );
        })}
      </group>

      <Text position={[0, 5.2, 0]} fontSize={0.42} color="#FDE68A" anchorX="center">
        3D BLACK HOLE: EVENT HORIZON, ACCRETION DISK &amp; GRAVITATIONAL LENSING
      </Text>
      <Text position={[0, -5.0, 0]} fontSize={0.32} color="#94A3B8" anchorX="center">
        Click the Black Hole or drag/scroll to explore relativistic light bending
      </Text>
    </group>
  );
};

// ZONE 2: Modular Space Station with Exterior & Interior ECLSS/Lab cutaway + Satellites + Debris Ring
const SpaceStationZone3D: React.FC<{
  state: SpaceSimulationState;
  viewMode: 'exterior' | 'interior';
  reducedMotion: boolean;
  onSelectObject: (obj: InspectableTwinObject) => void;
}> = ({ state, viewMode, reducedMotion, onSelectObject }) => {
  const debrisRef = useRef<THREE.Group>(null);
  const satOrbitRef = useRef<THREE.Group>(null);
  const earthRef = useRef<THREE.Mesh>(null);
  const earthTextures = useMemo(() => getEarthTextures(), []);

  useFrame((_, delta) => {
    if (earthRef.current && !reducedMotion) {
      earthRef.current.rotation.y += delta * 0.025;
    }
    if (satOrbitRef.current && !reducedMotion) {
      satOrbitRef.current.rotation.y += delta * 0.2;
    }
    if (debrisRef.current && state.debrisAlertActive && !reducedMotion) {
      debrisRef.current.rotation.y += delta * 0.6;
    }
  });

  const hasThermalFix = state.appliedSolutions.includes('redundant_thermal_radiators');
  const hasPowerFix = state.appliedSolutions.includes('redundant_power_bus');
  const hot = state.moduleInternalTempC >= 32;

  return (
    <group>
      {/* Realistic Earth Backdrop Sphere Below Orbit */}
      <mesh ref={earthRef} position={[0, -24, -6]}>
        <sphereGeometry args={[20, 48, 48]} />
        <meshStandardMaterial map={earthTextures.colorMap} roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Main Space Station Assembly */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'space_station_core',
            name: 'Modular Orbital Research Station',
            category: 'Orbital Habitat & Labs',
            status: hot ? 'alert' : state.lifeSupportPowered ? 'operational' : 'warning',
            description:
              'Pressurized research laboratory, crew habitation module, docking node, ECLSS life-support racks, radiator panels, and photovoltaic wings.',
            specifications: {
              'Solar Yield': `${state.solarOutputPercent}%`,
              'Cabin Temp': `${state.moduleInternalTempC} °C`,
              'Battery Reserve': `${state.batteryReservePercent}%`,
            },
          });
        }}
      >
        <mesh>
          <boxGeometry args={[12, 0.4, 0.4]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.6} />
        </mesh>

        {/* Habitation & Research Cylinders */}
        <mesh position={[-1.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.15, 1.15, 3.6, 20]} />
          <meshStandardMaterial
            color={hot ? '#FCA5A5' : '#E2E8F0'}
            transparent
            opacity={viewMode === 'interior' ? 0.24 : 0.36}
            metalness={0.4}
          />
        </mesh>
        <mesh position={[2.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.15, 1.15, 3.6, 20]} />
          <meshStandardMaterial
            color="#F8FAFC"
            transparent
            opacity={viewMode === 'interior' ? 0.24 : 0.36}
            metalness={0.4}
          />
        </mesh>
        <mesh position={[0.2, 0, 0]}>
          <sphereGeometry args={[1.05, 16, 16]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.5} />
        </mesh>

        {/* Interior Visible Life-Support ECLSS & Lab Racks */}
        <mesh position={[-1.8, -0.45, 0]}>
          <boxGeometry args={[3.2, 0.15, 1.6]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[-2.4, 0.1, -0.5]}>
          <boxGeometry args={[0.9, 0.9, 0.5]} />
          <meshStandardMaterial
            color={state.lifeSupportPowered ? '#319B70' : '#D85D65'}
            emissive={state.lifeSupportPowered ? '#319B70' : '#D85D65'}
            emissiveIntensity={0.4}
          />
        </mesh>
        <mesh position={[2.1, 0.1, -0.5]}>
          <boxGeometry args={[1.2, 0.9, 0.5]} />
          <meshStandardMaterial color={state.nonEssentialLabsPaused ? '#475569' : '#526FC4'} />
        </mesh>

        {/* Left & Right Dual Solar Array Wings */}
        {[-4.8, 4.8].map((sx, i) => (
          <group key={i} position={[sx, 0, 0]}>
            <mesh position={[0, 0, 1.9]}>
              <boxGeometry args={[1.6, 0.05, 3.2]} />
              <meshStandardMaterial
                color="#1E3A8A"
                emissive={hasPowerFix ? '#526FC4' : '#000000'}
                emissiveIntensity={0.35}
                metalness={0.85}
              />
            </mesh>
            <mesh position={[0, 0, -1.9]}>
              <boxGeometry args={[1.6, 0.05, 3.2]} />
              <meshStandardMaterial color="#1E3A8A" metalness={0.85} />
            </mesh>
          </group>
        ))}

        {/* Thermal Radiator Panels */}
        <mesh position={[0, 1.2, -1.6]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[3.6, 1.5, 0.08]} />
          <meshStandardMaterial
            color={hasThermalFix ? '#70BFC1' : hot ? '#D85D65' : '#F8FAFC'}
            emissive={hasThermalFix ? '#70BFC1' : '#000000'}
            emissiveIntensity={0.35}
          />
        </mesh>

        {/* Ground Communication Link Beam */}
        <mesh position={[0.2, -3.5, 0]}>
          <cylinderGeometry args={[0.04, 0.16, 6, 8]} />
          <meshBasicMaterial
            color={
              state.backupRelayActive
                ? '#319B70'
                : state.primaryCommsOnline
                ? '#70BFC1'
                : '#D85D65'
            }
            transparent
            opacity={0.75}
          />
        </mesh>

        <Text position={[0, 2.5, 0]} fontSize={0.38} color="#FFFFFF" anchorX="center">
          SPACE STATION ({state.moduleInternalTempC}°C | {state.batteryReservePercent}% BATT)
        </Text>
      </group>

      {/* Orbiting Scientific Satellites */}
      <group ref={satOrbitRef}>
        {[
          { name: 'GEO Optical Relay Sat', ang: 0, rad: 8.2, col: '#526FC4' },
          { name: 'Weather Sentinel Sat', ang: Math.PI, rad: 8.2, col: '#38BDF8' },
        ].map((sat) => (
          <group
            key={sat.name}
            position={[Math.cos(sat.ang) * sat.rad, 1.2, Math.sin(sat.ang) * sat.rad]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'sat_comms',
                name: sat.name,
                category: 'Orbital Satellite',
                status: state.primaryCommsOnline || state.backupRelayActive ? 'operational' : 'warning',
                description: 'Scientific satellite carrying solar wings and telemetry relay dish.',
                specifications: { Link: state.backupRelayActive ? 'RELAY ACTIVE' : state.primaryCommsOnline ? 'DIRECT' : 'INTERRUPTED' },
              });
            }}
          >
            <mesh>
              <boxGeometry args={[0.5, 0.5, 0.5]} />
              <meshStandardMaterial color={sat.col} />
            </mesh>
            <mesh position={[0.85, 0, 0]}>
              <boxGeometry args={[1.0, 0.04, 0.4]} />
              <meshStandardMaterial color="#1E3A8A" />
            </mesh>
            <mesh position={[-0.85, 0, 0]}>
              <boxGeometry args={[1.0, 0.04, 0.4]} />
              <meshStandardMaterial color="#1E3A8A" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Hypothetical Orbital Debris Field */}
      {state.debrisAlertActive && (
        <group ref={debrisRef}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const ang = (i / 8) * Math.PI * 2;
            const radius = state.appliedSolutions.includes('solar_shield_and_maneuver') ? 10.5 : 6.4;
            return (
              <mesh key={i} position={[Math.cos(ang) * radius, (i % 3) - 1, Math.sin(ang) * radius]}>
                <dodecahedronGeometry args={[0.22, 0]} />
                <meshStandardMaterial color="#D85D65" emissive="#D85D65" emissiveIntensity={0.6} />
              </mesh>
            );
          })}
          <Text position={[0, -2.5, 6]} fontSize={0.35} color="#FCA5A5" anchorX="center">
            HYPOTHETICAL ORBITAL DEBRIS FIELD (EDUCATIONAL MODEL)
          </Text>
        </group>
      )}
    </group>
  );
};

export const SpaceTwinCanvas: React.FC<SpaceTwinCanvasProps> = ({
  state,
  viewMode,
  selectedZone,
  selectedCharacterId,
  onSelectCharacter,
  onClearCharacter,
  onSelectObject,
  highlightAffected = false,
  onToggleHighlightAffected,
  onOpenSolutions,
  qualityPreset = 'standard',
  reducedMotion = false,
  compactMode = false,
}) => {
  const characters = useMemo(() => buildSpaceHumanCharacters(state), [state]);
  const [debugSummary, setDebugSummary] = useState<HumanDebugSummary | null>(null);
  const visibleChars = useMemo(
    () =>
      characters.filter(
        (c) => (selectedZone === 2 || selectedZone === 3) && c.floorIndex === selectedZone
      ),
    [characters, selectedZone]
  );

  const selectedChar = useMemo(
    () => visibleChars.find((c) => c.id === selectedCharacterId) || visibleChars[0] || null,
    [visibleChars, selectedCharacterId]
  );
  const affectedCount = useMemo(
    () => visibleChars.filter((c) => c.status !== 'normal').length,
    [visibleChars]
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) containerRef.current.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${
        isFullscreen ? 'h-screen' : compactMode ? 'h-full' : 'h-[560px] md:h-[680px] lg:h-[720px]'
      } rounded-card-lg overflow-hidden bg-[#060B18] border border-slate-700 shadow-soft select-none`}
    >
      <WebGLErrorBoundary environmentName="Space Mission Twin">
        <Canvas
          shadows={qualityPreset !== 'low'}
          camera={{ position: [0, 14, 24], fov: 44 }}
          gl={{ preserveDrawingBuffer: true, antialias: qualityPreset !== 'low' }}
        >
          <color attach="background" args={['#050814']} />
          <ambientLight intensity={0.75} />
          <directionalLight position={[18, 22, 16]} intensity={1.7} />
          <Stars radius={90} depth={40} count={2800} factor={3.8} fade speed={0.5} />

          {/* ZONE 0: SOLAR SYSTEM & DEEP SPACE UNIVERSE */}
          {selectedZone === 0 && (
            <SolarSystemUniverse3D
              state={state}
              reducedMotion={reducedMotion}
              onSelectObject={onSelectObject}
            />
          )}

          {/* ZONE 1: 3D BLACK HOLE LAB */}
          {selectedZone === 1 && (
            <BlackHoleUniverse3D reducedMotion={reducedMotion} onSelectObject={onSelectObject} />
          )}

          {/* ZONE 2: SPACE STATION & SATELLITES */}
          {selectedZone === 2 && (
            <SpaceStationZone3D
              state={state}
              viewMode={viewMode}
              reducedMotion={reducedMotion}
              onSelectObject={onSelectObject}
            />
          )}

          {/* ZONE 3: LUNAR RESEARCH BASE & LAUNCH SPACECRAFT */}
          {selectedZone === 3 && (
            <group>
              <mesh position={[0, -0.2, 0]} receiveShadow>
                <boxGeometry args={[36, 0.4, 28]} />
                <meshStandardMaterial color="#64748B" roughness={0.95} />
              </mesh>
              {/* Lunar Habitation Domes */}
              <mesh position={[-2.5, 0.0, 0]}>
                <sphereGeometry args={[2.2, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#F8FAFC" transparent opacity={0.28} />
              </mesh>
              <mesh position={[2.8, 1.0, -1.5]}>
                <boxGeometry args={[3.4, 2.0, 2.8]} />
                <meshStandardMaterial color="#CBD5E1" />
              </mesh>
              {/* Rover */}
              <mesh position={[2.8, 0.5, 2.5]}>
                <boxGeometry args={[1.4, 0.55, 1.0]} />
                <meshStandardMaterial color="#D99B42" />
              </mesh>
              {/* Spacecraft Rocket on Lunar Launch Pad */}
              <group position={[-7, 0, -5]}>
                <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[1.6, 2.4, 24]} />
                  <meshBasicMaterial color="#D99B42" side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[0, 2.6, 0]}>
                  <cylinderGeometry args={[0.45, 0.55, 4.8, 16]} />
                  <meshStandardMaterial color="#F8FAFC" />
                </mesh>
                <mesh position={[0, 5.4, 0]}>
                  <coneGeometry args={[0.45, 1.0, 16]} />
                  <meshStandardMaterial color="#526FC4" />
                </mesh>
              </group>
              {/* Lunar Solar Arrays */}
              {[-7, -5].map((sx, i) => (
                <mesh key={i} position={[sx, 0.8, 3.2]} rotation={[0.45, 0, 0]}>
                  <boxGeometry args={[1.6, 0.06, 2.2]} />
                  <meshStandardMaterial color={state.solarOutputPercent < 60 ? '#475569' : '#1E3A8A'} />
                </mesh>
              ))}
              <Text position={[0, 4.2, 0]} fontSize={0.4} color="#FFFFFF" anchorX="center">
                LUNAR RESEARCH HABITAT &amp; SPACECRAFT (SOLAR: {state.solarOutputPercent}%)
              </Text>
            </group>
          )}

          {visibleChars.length > 0 && (
            <HumanCharacterSystem
              characters={visibleChars}
              selectedCharacterId={selectedCharacterId}
              onSelectCharacter={onSelectCharacter}
              showLabels={!compactMode}
              highlightAffected={highlightAffected}
            />
          )}

          <SpaceCameraRig selectedZone={selectedZone} viewMode={viewMode} />

          {!compactMode && (
            <HumanDebugSceneProbe
              environmentName={`Space Mission Twin (Zone ${selectedZone})`}
              onReport={setDebugSummary}
            />
          )}
        </Canvas>
      </WebGLErrorBoundary>

      {!compactMode && selectedChar && (highlightAffected || selectedCharacterId) && (
        <HumanViewportOverlayCard
          character={selectedChar}
          onClose={() => onClearCharacter?.()}
          onOpenSolutions={onOpenSolutions}
          highlightAffected={highlightAffected}
          onToggleHighlightAffected={onToggleHighlightAffected}
          affectedCount={affectedCount}
          totalCount={visibleChars.length}
        />
      )}

      {!compactMode && <HumanDebugOverlayBadge summary={debugSummary} />}

      {!compactMode && (
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="bg-slate-900/90 backdrop-blur-md text-white px-3 py-1.5 rounded-lg border border-white/15 text-xs font-bold flex items-center gap-2 pointer-events-auto">
            <span>{SPACE_ZONES[selectedZone]?.label}</span>
            <span className="text-slate-300 font-mono pl-2 border-l border-white/20">
              Solar: {state.solarOutputPercent}% | Temp: {state.moduleInternalTempC}°C | Batt: {state.batteryReservePercent}%
            </span>
          </div>
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen 3D'}
            className="pointer-events-auto p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-white border border-white/20 shadow-md"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      )}
    </div>
  );
};
