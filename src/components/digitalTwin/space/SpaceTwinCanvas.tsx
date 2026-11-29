import React, { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Text } from '@react-three/drei';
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
import { UndergroundNetworkLayer } from '../engine/UndergroundNetworkLayer';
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
    const z = SPACE_ZONES.find((x) => x.floorNumber === selectedZone) || SPACE_ZONES[2];
    if (viewMode === 'interior' && selectedZone === 2) {
      camera.position.set(0, 5.5, 6.5);
      controlsRef.current.target.set(0, 0, 0);
    } else if (viewMode === 'interior' && selectedZone === 0) {
      camera.position.set(5.5, 5.0, 9.5);
      controlsRef.current.target.set(5.5, 0.8, 3.8);
    } else {
      camera.position.set(...z.cameraPosition);
      controlsRef.current.target.set(...z.cameraTarget);
    }
    controlsRef.current.update();
  }, [selectedZone, viewMode, camera]);

  return (
    <OrbitControls ref={controlsRef} enableDamping dampingFactor={0.07} minDistance={3} maxDistance={45} />
  );
};

// Zone 2: Modular Space Station with Exterior & Interior ECLSS/Lab cutaway + Debris Ring
const SpaceStationZone3D: React.FC<{
  state: SpaceSimulationState;
  viewMode: 'exterior' | 'interior';
  reducedMotion: boolean;
  onSelectObject: (obj: InspectableTwinObject) => void;
}> = ({ state, viewMode, reducedMotion, onSelectObject }) => {
  const debrisRef = useRef<THREE.Group>(null);
  const earthRef = useRef<THREE.Mesh>(null);
  const earthTextures = useMemo(() => getEarthTextures(), []);

  useFrame((_, delta) => {
    if (earthRef.current && !reducedMotion) {
      earthRef.current.rotation.y += delta * 0.025;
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
        {/* Central Integrated Truss Backbone */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[12, 0.4, 0.4]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.6} />
        </mesh>

        {/* Habitation & Research Cylinders (Always Glass Observation Window Cutaway so Astronauts Stay Visible!) */}
        <mesh position={[-1.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.15, 1.15, 3.6, 20]} />
          <meshStandardMaterial
            color={hot ? '#FCA5A5' : '#E2E8F0'}
            transparent
            opacity={viewMode === 'interior' ? 0.24 : 0.34}
            metalness={0.4}
          />
        </mesh>
        <mesh position={[2.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.15, 1.15, 3.6, 20]} />
          <meshStandardMaterial
            color="#F8FAFC"
            transparent
            opacity={viewMode === 'interior' ? 0.24 : 0.34}
            metalness={0.4}
          />
        </mesh>
        {/* Central Docking Node Sphere */}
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

        {/* Left & Right Articulating Dual Solar Array Wings */}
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

        {/* Thermal Radiator Panels (Rear Truss) */}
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

      {/* Clearly Labelled HYPOTHETICAL Orbital Debris Ring */}
      {state.debrisAlertActive && (
        <group ref={debrisRef}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const ang = (i / 8) * Math.PI * 2;
            const radius = state.appliedSolutions.includes('solar_shield_and_maneuver') ? 9.5 : 6.4;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * radius, (i % 3) - 1, Math.sin(ang) * radius]}
              >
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
  showUnderground,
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
  const earthTextures = useMemo(() => getEarthTextures(), []);
  const characters = useMemo(() => buildSpaceHumanCharacters(state), [state]);
  const [debugSummary, setDebugSummary] = useState<HumanDebugSummary | null>(null);
  const visibleChars = useMemo(
    () =>
      characters.filter(
        (c) => c.floorIndex === selectedZone || (selectedZone === 3 && c.floorIndex === 3)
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

  const satOrbitRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (satOrbitRef.current && !reducedMotion) {
      satOrbitRef.current.rotation.y += delta * 0.25;
    }
  });

  const isSpaceDark = selectedZone === 1 || selectedZone === 2 || selectedZone === 3;

  return (
    <div
      className={`relative w-full ${
        compactMode ? 'h-full' : 'h-[560px] md:h-[680px] lg:h-[720px]'
      } rounded-card-lg overflow-hidden bg-[#090F1E] border border-slate-700 shadow-soft select-none`}
    >
      <WebGLErrorBoundary environmentName="Space Infrastructure Twin">
        <Canvas
          shadows={qualityPreset !== 'low'}
          camera={{ position: [10, 7, 13], fov: 44 }}
          gl={{ preserveDrawingBuffer: true, antialias: qualityPreset !== 'low' }}
        >
          <color attach="background" args={[selectedZone === 0 ? '#C7D9EC' : '#060B18']} />
          <ambientLight intensity={selectedZone === 0 ? 0.85 : 0.65} />
          <directionalLight position={[18, 22, 16]} intensity={1.7} />
          {isSpaceDark && <Stars radius={70} depth={30} count={1800} factor={3} fade speed={0.4} />}

          {/* ZONE 0: LAUNCH COMPLEX, LAUNCH PAD, TOWER, VAB & MISSION CONTROL */}
          {selectedZone === 0 && (
            <group>
              <mesh position={[0, -0.15, 0]} receiveShadow>
                <boxGeometry args={[38, 0.3, 28]} />
                <meshStandardMaterial
                  color="#6B7D67"
                  transparent={showUnderground}
                  opacity={showUnderground ? 0.3 : 1}
                />
              </mesh>
              {/* Launch Pad Concrete Apron & Flame Trench */}
              <mesh position={[-5, 0.3, -4]} castShadow>
                <boxGeometry args={[8, 0.6, 8]} />
                <meshStandardMaterial color="#64748B" />
              </mesh>
              {/* Umbilical Launch Tower */}
              <mesh position={[-7.5, 4.5, -4]} castShadow>
                <boxGeometry args={[1.4, 8.6, 1.4]} />
                <meshStandardMaterial color="#D85D65" wireframe />
              </mesh>
              {/* Vertical Launch Vehicle Rocket */}
              <mesh position={[-5, 4.2, -4]} castShadow>
                <cylinderGeometry args={[0.55, 0.65, 7.6, 16]} />
                <meshStandardMaterial color="#F8FAFC" />
              </mesh>
              <mesh position={[-5, 8.4, -4]}>
                <coneGeometry args={[0.55, 1.4, 16]} />
                <meshStandardMaterial color="#526FC4" />
              </mesh>
              {/* Vehicle Assembly Building (VAB) */}
              <mesh position={[-12, 3.5, 5]} castShadow>
                <boxGeometry args={[6.5, 7.0, 5.5]} />
                <meshStandardMaterial color="#CBD5E1" />
              </mesh>
              {/* Mission Control Building (Always Glazed Front Cutaway so Operators Stay Visible!) */}
              <group position={[5.5, 0, 3.8]}>
                <mesh position={[0, 0.1, 0]}>
                  <boxGeometry args={[8, 0.2, 6]} />
                  <meshStandardMaterial color="#E2E8F0" />
                </mesh>
                <group>
                  <mesh position={[0, 1.8, -2.5]}>
                    <boxGeometry args={[6.4, 2.0, 0.2]} />
                    <meshBasicMaterial
                      color={state.primaryCommsOnline || state.backupRelayActive ? '#0F172A' : '#450A0A'}
                    />
                  </mesh>
                  <mesh position={[0, 0.6, -0.4]}>
                    <boxGeometry args={[5.5, 0.8, 0.9]} />
                    <meshStandardMaterial color="#475569" />
                  </mesh>
                </group>
                {viewMode === 'exterior' && (
                  <mesh position={[0, 1.8, 0]}>
                    <boxGeometry args={[7.8, 3.2, 5.8]} />
                    <meshStandardMaterial color="#334155" transparent opacity={0.28} />
                  </mesh>
                )}
                <Text position={[0, 3.8, 0]} fontSize={0.38} color="#22283A" anchorX="center">
                  MISSION CONTROL
                </Text>
              </group>
              {/* Tracking Ground Dish */}
              <group position={[9, 0, -5]}>
                <mesh position={[0, 1.2, 0]}>
                  <cylinderGeometry args={[0.3, 0.5, 2.4, 12]} />
                  <meshStandardMaterial color="#94A3B8" />
                </mesh>
                <mesh position={[0, 2.8, 0]} rotation={[0.5, 0, 0]}>
                  <coneGeometry args={[1.8, 0.8, 20, 1, true]} />
                  <meshStandardMaterial
                    color={state.primaryCommsOnline ? '#F8FAFC' : '#FCA5A5'}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
              <UndergroundNetworkLayer
                visible={showUnderground}
                spanWidth={28}
                spanDepth={20}
                powerLost={!state.lifeSupportPowered}
                fibreCutActive={!state.primaryCommsOnline}
                onInspectObject={onSelectObject}
              />
            </group>
          )}

          {/* ZONE 1: ORBITAL SATELLITES CONSTELLATION */}
          {selectedZone === 1 && (
            <group>
              <mesh>
                <sphereGeometry args={[2.5, 48, 48]} />
                <meshStandardMaterial map={earthTextures.colorMap} roughness={0.8} />
              </mesh>
              <group ref={satOrbitRef}>
                {[
                  { id: 'sat_comms', name: 'GEO Relay Comms Sat', angle: 0, rad: 4.5, col: '#526FC4' },
                  { id: 'sat_weather', name: 'GOES Weather Sat', angle: Math.PI / 2, rad: 4.0, col: '#70BFC1' },
                  { id: 'sat_eo', name: 'Earth Observation SAR', angle: Math.PI, rad: 3.6, col: '#319B70' },
                  { id: 'sat_nav', name: 'GNSS Navigation Sat', angle: (3 * Math.PI) / 2, rad: 4.9, col: '#D99B42' },
                ].map((s) => (
                  <group
                    key={s.id}
                    position={[Math.cos(s.angle) * s.rad, 0.4, Math.sin(s.angle) * s.rad]}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectObject({
                        id: s.id,
                        name: s.name,
                        category: 'Orbital Satellite',
                        status: state.primaryCommsOnline || state.backupRelayActive ? 'operational' : 'warning',
                        description:
                          'Scientific payload satellite featuring solar tracking wings, dish transponders, and optical telemetry relay.',
                        specifications: {
                          'Solar Output': `${state.solarOutputPercent}%`,
                          Link: state.backupRelayActive ? 'RELAY ACTIVE' : state.primaryCommsOnline ? 'DIRECT LINK' : 'INTERRUPTED',
                        },
                      });
                    }}
                  >
                    <mesh>
                      <boxGeometry args={[0.45, 0.45, 0.45]} />
                      <meshStandardMaterial color={s.col} />
                    </mesh>
                    <mesh position={[0.7, 0, 0]}>
                      <boxGeometry args={[0.9, 0.04, 0.35]} />
                      <meshStandardMaterial color="#1E3A8A" />
                    </mesh>
                    <mesh position={[-0.7, 0, 0]}>
                      <boxGeometry args={[0.9, 0.04, 0.35]} />
                      <meshStandardMaterial color="#1E3A8A" />
                    </mesh>
                  </group>
                ))}
              </group>
              <Text position={[0, 3.8, 0]} fontSize={0.35} color="#FFFFFF" anchorX="center">
                SCIENTIFIC ORBITAL CONSTELLATION (SCALED FOR VISUALIZATION)
              </Text>
            </group>
          )}

          {/* ZONE 2: SPACE STATION */}
          {selectedZone === 2 && (
            <SpaceStationZone3D
              state={state}
              viewMode={viewMode}
              reducedMotion={reducedMotion}
              onSelectObject={onSelectObject}
            />
          )}

          {/* ZONE 3: LUNAR RESEARCH INFRASTRUCTURE */}
          {selectedZone === 3 && (
            <group>
              {/* Lunar Regolith Terrain */}
              <mesh position={[0, -0.2, 0]} receiveShadow>
                <boxGeometry args={[36, 0.4, 28]} />
                <meshStandardMaterial color="#64748B" roughness={0.95} />
              </mesh>
              {/* Lunar Habitation Domes (Translucent Geodesic Shell so Lunar Astronauts Stay Visible!) */}
              <mesh position={[-2.5, 0.0, 0]}>
                <sphereGeometry args={[2.2, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial
                  color="#F8FAFC"
                  transparent
                  opacity={viewMode === 'interior' ? 0.24 : 0.34}
                />
              </mesh>
              <mesh position={[2.8, 1.0, -1.5]}>
                <boxGeometry args={[3.4, 2.0, 2.8]} />
                <meshStandardMaterial color="#CBD5E1" />
              </mesh>
              {/* Rover Garage + Lunar Rover */}
              <mesh position={[2.8, 0.5, 2.5]}>
                <boxGeometry args={[1.4, 0.55, 1.0]} />
                <meshStandardMaterial color="#D99B42" />
              </mesh>
              {/* Lunar Solar Array Field */}
              {[-7, -5].map((sx, i) => (
                <mesh key={i} position={[sx, 0.8, 3.2]} rotation={[0.45, 0, 0]}>
                  <boxGeometry args={[1.6, 0.06, 2.2]} />
                  <meshStandardMaterial color={state.solarOutputPercent < 60 ? '#475569' : '#1E3A8A'} />
                </mesh>
              ))}
              {/* Lunar Landing Pad */}
              <mesh position={[-7, 0.04, -5]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.6, 2.4, 24]} />
                <meshBasicMaterial color="#D99B42" side={THREE.DoubleSide} />
              </mesh>
              <Text position={[0, 3.8, 0]} fontSize={0.4} color="#FFFFFF" anchorX="center">
                LUNAR RESEARCH HABITAT (SOLAR: {state.solarOutputPercent}%)
              </Text>
            </group>
          )}

          <HumanCharacterSystem
            characters={visibleChars}
            selectedCharacterId={selectedCharacterId}
            onSelectCharacter={onSelectCharacter}
            showLabels={!compactMode}
            highlightAffected={highlightAffected}
          />

          <SpaceCameraRig selectedZone={selectedZone} viewMode={viewMode} />

          {!compactMode && (
            <HumanDebugSceneProbe
              environmentName={`Space Twin (Zone ${selectedZone})`}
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
        <div className="absolute top-3 left-3 bg-deepNavy/90 backdrop-blur-md text-white px-3 py-1.5 rounded-lg border border-white/15 text-xs font-bold flex items-center gap-2">
          <span>{SPACE_ZONES[selectedZone]?.label}</span>
          <span className="text-slate-300 font-mono pl-2 border-l border-white/20">
            Solar: {state.solarOutputPercent}% | Temp: {state.moduleInternalTempC}°C | Batt: {state.batteryReservePercent}%
          </span>
        </div>
      )}
    </div>
  );
};
