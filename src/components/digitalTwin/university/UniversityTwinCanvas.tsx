import React, { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  UniversitySimulationState,
  UNIVERSITY_FLOORS,
  buildUniversityHumanCharacters,
} from '../../../services/simulationEngines/universitySimulationEngine';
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
import { EnvironmentalEffects3D } from '../engine/EnvironmentalEffectsEngine';
import { WebGLErrorBoundary } from '../engine/WebGLErrorBoundary';
import { getCityTextures } from '../../../utils/cityProceduralTextures';

interface UniversityTwinCanvasProps {
  state: UniversitySimulationState;
  viewMode: 'exterior' | 'interior';
  selectedFloor: number;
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

const UniversityCameraRig: React.FC<{
  viewMode: 'exterior' | 'interior';
  selectedFloor: number;
  showUnderground: boolean;
}> = ({ viewMode, selectedFloor, showUnderground }) => {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (!controlsRef.current) return;
    if (showUnderground && viewMode === 'exterior') {
      camera.position.set(16, 8, 22);
      controlsRef.current.target.set(0, -1, 0);
    } else if (viewMode === 'interior') {
      const f = UNIVERSITY_FLOORS.find((x) => x.floorNumber === selectedFloor) || UNIVERSITY_FLOORS[0];
      camera.position.set(...f.cameraPosition);
      controlsRef.current.target.set(...f.cameraTarget);
    } else {
      camera.position.set(22, 16, 24);
      controlsRef.current.target.set(0, 1, 0);
    }
    controlsRef.current.update();
  }, [viewMode, selectedFloor, showUnderground, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={Math.PI / 2 - 0.04}
      minDistance={6}
      maxDistance={52}
    />
  );
};

// Spinning Campus Lab Robot Arm inside AI & Robotics Wing
const CampusLabRobotArm: React.FC<{ powered: boolean; reducedMotion: boolean }> = ({
  powered,
  reducedMotion,
}) => {
  const armRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!armRef.current || !powered || reducedMotion) return;
    armRef.current.rotation.y = Math.sin(clock.elapsedTime * 1.8) * 0.7;
  });
  return (
    <group position={[-1.4, 0.35, -0.5]}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.25, 0.35, 0.5, 10]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <group ref={armRef} position={[0, 0.5, 0]}>
        <mesh position={[0, 0.45, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.16, 0.9, 0.16]} />
          <meshStandardMaterial color={powered ? '#526FC4' : '#64748B'} />
        </mesh>
      </group>
    </group>
  );
};

export const UniversityTwinCanvas: React.FC<UniversityTwinCanvasProps> = ({
  state,
  viewMode,
  selectedFloor,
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
  const textures = useMemo(() => getCityTextures(), []);
  const characters = useMemo(() => buildUniversityHumanCharacters(state), [state]);
  const [debugSummary, setDebugSummary] = useState<HumanDebugSummary | null>(null);

  const selectedChar = useMemo(
    () => characters.find((c) => c.id === selectedCharacterId) || characters[0] || null,
    [characters, selectedCharacterId]
  );
  const affectedCount = useMemo(
    () => characters.filter((c) => c.status !== 'normal').length,
    [characters]
  );

  const isRain = state.rainfallMMHr > 10;
  const isPowerOut = !state.mainGridAvailable;
  const hasCritical = state.electrical.criticalLoadPowered;
  const hasDrainFix = state.appliedSolutions.includes('better_drainage');
  const hasHarvesting = state.appliedSolutions.includes('rainwater_harvesting');
  const hasSolar = state.appliedSolutions.includes('campus_backup_solar');
  const hasEvacFix = state.appliedSolutions.includes('accessible_evacuation_campus');

  return (
    <div
      className={`relative w-full ${
        compactMode ? 'h-full' : 'h-[560px] md:h-[680px] lg:h-[720px]'
      } rounded-card-lg overflow-hidden bg-slate-900 border border-slate-300 shadow-soft select-none`}
    >
      <WebGLErrorBoundary environmentName="University Digital Twin">
        <Canvas
          shadows={qualityPreset !== 'low'}
          camera={{ position: [22, 16, 24], fov: 42 }}
          gl={{ preserveDrawingBuffer: true, antialias: qualityPreset !== 'low' }}
        >
          <color
            attach="background"
            args={[isPowerOut ? '#141B2D' : isRain ? '#78889C' : '#DCE8F5']}
          />
          <ambientLight intensity={isPowerOut ? 0.35 : isRain ? 0.65 : 0.9} />
          <directionalLight
            position={[24, 34, 20]}
            intensity={isPowerOut ? 0.35 : isRain ? 0.85 : 1.5}
            castShadow={qualityPreset !== 'low'}
          />

          {/* Campus Ground Plate (Wet sheen when raining, translucent when showing Underground) */}
          <mesh position={[0, -0.15, 0]} receiveShadow>
            <boxGeometry args={[42, 0.3, 32]} />
            <meshStandardMaterial
              color={hasDrainFix ? '#4F775A' : isRain ? '#475569' : '#658F6B'}
              roughness={isRain ? 0.25 : 0.85}
              metalness={isRain ? 0.25 : 0.05}
              transparent={showUnderground}
              opacity={showUnderground ? 0.25 : 1}
            />
          </mesh>

          {/* Campus Perimeter & Internal Roads */}
          <mesh position={[0, 0.02, 10.5]} receiveShadow>
            <boxGeometry args={[40, 0.05, 3.6]} />
            <meshStandardMaterial
              color="#1E293B"
              roughness={isRain ? 0.2 : 0.75}
              transparent={showUnderground}
              opacity={showUnderground ? 0.35 : 1}
            />
          </mesh>
          <mesh position={[-11, 0.02, 0]} receiveShadow>
            <boxGeometry args={[3.4, 0.05, 24]} />
            <meshStandardMaterial color="#1E293B" roughness={isRain ? 0.2 : 0.75} />
          </mesh>

          {/* Main Campus Entrance Gate Arch */}
          <group position={[-11, 0, 12.2]}>
            <mesh position={[-1.8, 1.8, 0]} castShadow>
              <boxGeometry args={[0.5, 3.6, 0.6]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[1.8, 1.8, 0]} castShadow>
              <boxGeometry args={[0.5, 3.6, 0.6]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 3.5, 0]} castShadow>
              <boxGeometry args={[4.4, 0.7, 0.7]} />
              <meshStandardMaterial color="#526FC4" />
            </mesh>
            <Text position={[0, 4.15, 0]} fontSize={0.35} color="#FFFFFF" anchorX="center">
              UNIVERSITY MAIN GATE
            </Text>
          </group>

          {/* Basement Parking Ramp Area (Vulnerable during Heavy Rain) */}
          <group
            position={[-15, 0, 4]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'uni_basement_parking',
                name: 'Campus Basement Parking & Drainage Sump',
                category: 'Campus Mobility & Drainage',
                status: state.runoff.estimatedDepthM > 0.3 ? 'alert' : 'operational',
                description:
                  'Subsurface student/faculty parking ramp adjacent to main stormwater catch basin.',
                specifications: {
                  'Standing Flood Depth': `${state.runoff.estimatedDepthM} m`,
                  'Drainage Capacity': `${hasDrainFix ? 'UPGRADED (4.4 m³/s)' : 'Standard (2.1 m³/s)'}`,
                },
                cascadeRisk: 'Low ramp grading accumulates overland runoff unless permeable courtyard pavers are active.',
              });
            }}
          >
            <mesh position={[0, 0.05, 0]}>
              <boxGeometry args={[4.5, 0.1, 6.5]} />
              <meshStandardMaterial
                color={state.runoff.estimatedDepthM > 0.3 ? '#0284C7' : '#334155'}
                roughness={0.5}
              />
            </mesh>
            <Text position={[0, 1.2, 0]} fontSize={0.3} color="#FFFFFF" anchorX="center">
              BASEMENT RAMP
            </Text>
          </group>

          {/* Stormwater Open Drainage Channel along Quad */}
          <mesh position={[-3.2, 0.03, 2]}>
            <boxGeometry args={[hasDrainFix ? 1.3 : 0.75, 0.12, 16]} />
            <meshStandardMaterial color={isRain ? '#38BDF8' : hasDrainFix ? '#319B70' : '#64748B'} />
          </mesh>

          {/* Raised Accessible Walkway Corridor (Used during Heavy Rain / Fire Evacuation) */}
          <mesh position={[-1.4, 0.25, 1.2]} receiveShadow>
            <boxGeometry args={[1.4, 0.2, 14]} />
            <meshStandardMaterial color={hasEvacFix || isRain ? '#319B70' : '#CBD5E1'} />
          </mesh>

          {/* 1. ACADEMIC BLOCK (Glazed Cutaway revealing AI & Robotics Lab + CS Servers) */}
          <group
            position={[-5.5, 0, -4.5]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'uni_academic_labs',
                name: 'Academic Engineering & Robotics Block',
                category: 'Academic Facilities',
                status: isPowerOut ? (hasCritical ? 'warning' : 'alert') : 'operational',
                description:
                  'Multi-departmental building housing CS servers, AI & Robotics arms, Electronics benches, and Mechanical/Civil testing bays.',
                specifications: {
                  'Lab Circuit Bus': hasCritical ? state.electrical.activeSource.replace('_', ' ') : 'OFFLINE',
                  'Solar Canopy': hasSolar ? 'ACTIVE' : 'None',
                },
              });
            }}
          >
            {/* Always render Interior Labs + Translucent Architectural Glazing Shell so Lab Staff Stay Visible */}
            <group position={[0, 0.15, 0]}>
              <mesh position={[0, 0, 0]} receiveShadow>
                <boxGeometry args={[10, 0.2, 7]} />
                <meshStandardMaterial color="#F1F5F9" />
              </mesh>
              <mesh position={[0, 1.1, 0]}>
                <boxGeometry args={[0.15, 2.2, 6.8]} />
                <meshStandardMaterial color="#CBD5E1" transparent opacity={0.45} />
              </mesh>
              <CampusLabRobotArm powered={hasCritical} reducedMotion={reducedMotion} />
              <mesh position={[-3.2, 0.9, 1.6]} castShadow>
                <boxGeometry args={[1.4, 1.8, 0.9]} />
                <meshStandardMaterial
                  color="#1E293B"
                  emissive={hasCritical ? '#319B70' : '#D85D65'}
                  emissiveIntensity={0.4}
                />
              </mesh>
              <mesh position={[2.6, 0.5, -1.2]} castShadow>
                <boxGeometry args={[3.2, 0.9, 1.2]} />
                <meshStandardMaterial color="#526FC4" />
              </mesh>
              <mesh position={[2.6, 0.65, 1.8]} castShadow>
                <boxGeometry args={[3.0, 1.2, 1.2]} />
                <meshStandardMaterial
                  color={state.electrical.nonEssentialLoadPowered ? '#D99B42' : '#475569'}
                />
              </mesh>
            </group>
            {viewMode === 'exterior' && (
              <group>
                <mesh position={[0, 2.5, 0]}>
                  <boxGeometry args={[10, 5.0, 7]} />
                  <meshStandardMaterial
                    map={isPowerOut && !hasSolar ? textures.nightFacadeDark : textures.dayFacadeBlue}
                    color="#E2E8F0"
                    transparent
                    opacity={0.26}
                  />
                </mesh>
                {hasSolar && (
                  <mesh position={[0, 5.15, 0]} rotation={[-0.18, 0, 0]}>
                    <boxGeometry args={[8.5, 0.12, 5.4]} />
                    <meshStandardMaterial map={textures.solarGrid} metalness={0.8} />
                  </mesh>
                )}
              </group>
            )}
            <Text position={[0, 5.8, 0]} fontSize={0.42} color="#22283A" anchorX="center">
              ACADEMIC &amp; LABS WING
            </Text>
          </group>

          {/* 2. CENTRAL LIBRARY & LECTURE THEATRE (Open Cutaway showing Whiteboard, Podium, Desks, Teacher & Seated Students) */}
          <group position={[5.2, 0, -4.5]}>
            {/* Classroom Floor & Furniture */}
            <mesh position={[0, 0.12, 0]} receiveShadow>
              <boxGeometry args={[7.5, 0.2, 6.2]} />
              <meshStandardMaterial color="#F8FAFC" />
            </mesh>
            {/* Whiteboard & Instructor Podium */}
            <mesh position={[0, 1.5, -2.5]}>
              <boxGeometry args={[3.6, 1.5, 0.14]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[0.2, 0.55, -1.6]} castShadow>
              <boxGeometry args={[1.4, 0.9, 0.7]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
            {/* Tiered Lecture Student Desks */}
            <mesh position={[0, 0.55, 0.6]} castShadow>
              <boxGeometry args={[5.4, 0.25, 0.75]} />
              <meshStandardMaterial color="#94A3B8" />
            </mesh>
            <mesh position={[0, 0.35, 1.1]} castShadow>
              <boxGeometry args={[5.2, 0.4, 0.55]} />
              <meshStandardMaterial color="#526FC4" />
            </mesh>
            {viewMode === 'exterior' && (
              <mesh position={[0, 2.1, 0]}>
                <boxGeometry args={[7.5, 4.2, 6.2]} />
                <meshStandardMaterial
                  map={isPowerOut ? textures.nightFacadeDark : textures.dayFacadeWarm}
                  color="#F8FAFC"
                  transparent
                  opacity={0.24}
                />
              </mesh>
            )}
            {hasSolar && (
              <mesh position={[0, 4.35, 0]} rotation={[-0.18, 0, 0]}>
                <boxGeometry args={[6.4, 0.12, 4.8]} />
                <meshStandardMaterial map={textures.solarGrid} metalness={0.8} />
              </mesh>
            )}
            <Text position={[0, 4.9, 0]} fontSize={0.38} color="#22283A" anchorX="center">
              LECTURE HALL &amp; LIBRARY
            </Text>
          </group>

          {/* 3. BOYS' HOSTEL, GIRLS' HOSTEL & DINING HALL COMPLEX */}
          <group position={[10, 0, 4.5]}>
            <mesh position={[-2.2, 2.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[4.0, 4.4, 5.5]} />
              <meshStandardMaterial
                map={isPowerOut && !hasSolar ? textures.nightFacadeDark : textures.dayFacadeWarm}
                color="#F1F5F9"
              />
            </mesh>
            <mesh position={[2.6, 2.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[4.0, 4.4, 5.5]} />
              <meshStandardMaterial
                map={isPowerOut && !hasSolar ? textures.nightFacadeDark : textures.dayFacadeWarm}
                color="#E2E8F0"
              />
            </mesh>
            <mesh position={[0.2, 1.1, 4.2]} castShadow>
              <boxGeometry args={[6.8, 2.2, 2.4]} />
              <meshStandardMaterial color="#CBD5E1" />
            </mesh>
            <Text position={[0, 5.0, 0]} fontSize={0.38} color="#22283A" anchorX="center">
              HOSTELS &amp; DINING HALL
            </Text>
          </group>

          {/* 4. SPORTS GROUND & EMERGENCY EVACUATION ASSEMBLY ZONE (South-West) */}
          <group position={[-4.5, 0.04, 15.8]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[12, 6.5]} />
              <meshStandardMaterial color="#319B70" roughness={0.9} />
            </mesh>
            <Text position={[0, 0.5, 0]} fontSize={0.42} color="#FFFFFF" anchorX="center">
              {state.fireAlarmActive
                ? '★ EVACUATION ASSEMBLY POINT ★'
                : 'SPORTS GROUND'}
            </Text>
          </group>

          {/* 5. CAMPUS UTILITIES: SUBSTATION, BACKUP GEN & WATER STORAGE TANK / HARVESTING */}
          <group position={[15.5, 0, -4.5]}>
            <mesh position={[0, 1.6, 0]} castShadow>
              <cylinderGeometry args={[1.5, 1.5, 3.2, 18]} />
              <meshStandardMaterial color={state.hydraulic.supplyShortage ? '#D99B42' : '#526FC4'} />
            </mesh>
            <Text position={[0, 3.6, 0]} fontSize={0.3} color="#22283A" anchorX="center">
              WATER TANK ({state.tankLevelPercent}%)
            </Text>

            <mesh position={[0, 0.9, 4.2]} castShadow>
              <boxGeometry args={[3.2, 1.8, 2.6]} />
              <meshStandardMaterial
                color={
                  state.electrical.activeSource === 'BACKUP_GENERATOR'
                    ? '#319B70'
                    : isPowerOut
                    ? '#D85D65'
                    : '#475569'
                }
              />
            </mesh>
            <Text position={[0, 2.2, 4.2]} fontSize={0.28} color="#22283A" anchorX="center">
              {hasHarvesting ? 'HARVESTING + SUBSTATION' : 'CAMPUS SUBSTATION'}
            </Text>
          </group>

          {/* Environmental Rain & Flood Effects Engine */}
          <EnvironmentalEffects3D
            rainIntensityMMHr={state.rainfallMMHr}
            windSpeedKmh={state.windSpeedKmh}
            floodWaterDepthM={state.runoff.estimatedDepthM}
            ambientTempC={24}
            qualityPreset={qualityPreset}
            reducedMotion={reducedMotion}
            areaWidth={42}
            areaDepth={32}
          />

          {/* Underground Infrastructure Trench */}
          <UndergroundNetworkLayer
            visible={showUnderground}
            spanWidth={34}
            spanDepth={24}
            floodedDrains={state.runoff.isDrainageOverloaded}
            powerLost={isPowerOut}
            waterLeakActive={state.hydraulic.supplyShortage}
            onInspectObject={onSelectObject}
          />

          {/* Campus Human Characters */}
          <HumanCharacterSystem
            characters={characters}
            selectedCharacterId={selectedCharacterId}
            onSelectCharacter={onSelectCharacter}
            showLabels={!compactMode}
            highlightAffected={highlightAffected}
            defaultScale={1.25}
          />

          <UniversityCameraRig
            viewMode={viewMode}
            selectedFloor={selectedFloor}
            showUnderground={showUnderground}
          />

          {!compactMode && (
            <HumanDebugSceneProbe environmentName="University Campus Twin" onReport={setDebugSummary} />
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
          totalCount={characters.length}
        />
      )}

      {!compactMode && <HumanDebugOverlayBadge summary={debugSummary} />}

      {!compactMode && (
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="bg-deepNavy/90 backdrop-blur-md text-white px-3 py-1.5 rounded-lg border border-white/15 text-xs font-bold flex items-center gap-2 pointer-events-auto">
            <span>University Campus Twin ({viewMode === 'exterior' ? 'Campus Exterior' : 'Lab & Facility Interior'})</span>
            <span className="text-slate-300 font-mono pl-2 border-l border-white/20">
              Q = {state.runoff.peakRunoffM3s} m³/s | Courtyard Water: {state.runoff.estimatedDepthM}m
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
