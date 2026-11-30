import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Text } from '@react-three/drei';
import { Maximize2, Minimize2 } from 'lucide-react';
import * as THREE from 'three';
import {
  buildDomainHumanCharacters,
  DomainSimulationState,
  ManagedDomainEnvId,
} from '../../../services/simulationEngines/domainRegistry';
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

import {
  DisasterManagementScene,
  InfrastructureBridgeScene,
  EarthClimateScene,
} from './scenes/Batch1Scenes';
import {
  WaterManagementScene,
  SmartAgricultureScene,
  OceanPortScene,
  RailwayNetworkScene,
} from './scenes/Batch2Scenes';
import {
  AirportHubScene,
  AutomotiveEVScene,
  DataCentreScene,
  SmartFactoryScene,
} from './scenes/Batch3Scenes';

interface Domain3DCanvasProps {
  state: DomainSimulationState;
  viewMode: 'exterior' | 'interior';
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

const DomainGeometryRouter: React.FC<{
  state: DomainSimulationState;
  viewMode: 'exterior' | 'interior';
  reducedMotion: boolean;
  onSelectObject: (obj: InspectableTwinObject) => void;
  earthLayerMode: 'all' | 'troposphere' | 'stratosphere' | 'mesosphere' | 'thermosphere' | 'exosphere';
  ozoneHoleFocus: boolean;
  evExplodedView: boolean;
}> = ({
  state,
  viewMode,
  reducedMotion,
  onSelectObject,
  earthLayerMode,
  ozoneHoleFocus,
  evExplodedView,
}) => {
  const textures = useMemo(() => getCityTextures(), []);
  const animRef1 = useRef<THREE.Group>(null);
  const quakeGroupRef = useRef<THREE.Group>(null);

  const isPowerOut = !state.mainGridAvailable;
  const hasCritical = state.electrical.criticalLoadPowered;
  const isFixed = state.appliedSolutions.length > 0;

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (reducedMotion) return;

    if (animRef1.current) {
      if (state.envId === 'renewable_energy') {
        animRef1.current.rotation.z += delta * (state.windSpeedKmh > 90 ? 0.15 : 2.2);
      } else if (state.envId === 'mining_facility') {
        animRef1.current.rotation.y += delta * (isPowerOut && !isFixed ? 0.1 : 5.0);
      }
    }

    if (quakeGroupRef.current) {
      if (state.earthquakeMag > 0) {
        const amp = isFixed ? 0.025 : 0.11;
        quakeGroupRef.current.position.x = Math.sin(t * 18) * amp;
        quakeGroupRef.current.position.z = Math.cos(t * 15) * amp;
      } else {
        quakeGroupRef.current.position.set(0, 0, 0);
      }
    }
  });

  const envId: ManagedDomainEnvId = state.envId;

  return (
    <group ref={quakeGroupRef}>
      {envId === 'disaster_management' && (
        <DisasterManagementScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
        />
      )}
      {envId === 'infrastructure_bridge' && (
        <InfrastructureBridgeScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
        />
      )}
      {envId === 'earth_climate' && (
        <EarthClimateScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
          earthLayerMode={earthLayerMode}
          ozoneHoleFocus={ozoneHoleFocus}
        />
      )}
      {envId === 'water_management' && (
        <WaterManagementScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
        />
      )}
      {envId === 'smart_agriculture' && (
        <SmartAgricultureScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
        />
      )}
      {envId === 'ocean_port' && (
        <OceanPortScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
        />
      )}
      {envId === 'railway_network' && (
        <RailwayNetworkScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
        />
      )}
      {envId === 'airport_hub' && (
        <AirportHubScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
        />
      )}
      {envId === 'automotive_ev' && (
        <AutomotiveEVScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
          explodedView={evExplodedView}
        />
      )}
      {envId === 'data_center' && (
        <DataCentreScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
        />
      )}
      {envId === 'smart_factory' && (
        <SmartFactoryScene
          state={state}
          viewMode={viewMode}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
        />
      )}

      {/* Preserved Legacy Environments (Mining & Renewable Energy) */}
      {envId === 'mining_facility' && (
        <group>
          <mesh position={[-4, 4.5, -2]} castShadow>
            <boxGeometry args={[2.2, 9.0, 2.2]} />
            <meshStandardMaterial color="#64748B" wireframe />
          </mesh>
          <mesh position={[3, 2.2, -3]} castShadow>
            <cylinderGeometry args={[1.4, 1.8, 4.4, 16]} />
            <meshStandardMaterial color={isPowerOut && !isFixed ? '#D85D65' : '#D99B42'} />
          </mesh>
          <group ref={animRef1} position={[3, 4.6, -3]}>
            <mesh>
              <boxGeometry args={[2.2, 0.12, 0.3]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
          </group>
          <mesh position={[0, 0.9, 2.5]} castShadow>
            <boxGeometry args={[12, 0.8, 1.4]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <Text position={[0, 6.2, -2]} fontSize={0.4} color="#22283A" anchorX="center">
            MINE SHAFT &amp; VENTILATION ({isPowerOut && !isFixed ? 'FAN OFF' : 'ACTIVE'})
          </Text>
        </group>
      )}

      {envId === 'renewable_energy' && (
        <group>
          <group position={[-7, 0, -4]}>
            <mesh position={[0, 3.2, 0]}>
              <cylinderGeometry args={[0.12, 0.25, 6.4, 12]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            <group ref={animRef1} position={[0, 6.4, 0.35]}>
              {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
                <group key={i} rotation={[0, 0, ang]}>
                  <mesh position={[0, 1.6, 0]}>
                    <boxGeometry args={[0.16, 3.2, 0.04]} />
                    <meshStandardMaterial color="#FFFFFF" />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
          {[-2, 1, 4].map((sx, i) => (
            <mesh key={i} position={[sx, 0.9, -3.5]} rotation={[0.45, 0, 0]}>
              <boxGeometry args={[2.2, 0.08, 2.6]} />
              <meshStandardMaterial map={textures.solarGrid} />
            </mesh>
          ))}
          <mesh position={[-5, 1.0, 4.5]} castShadow>
            <boxGeometry args={[4.5, 2.0, 3.2]} />
            <meshStandardMaterial color={isFixed ? '#319B70' : '#475569'} />
          </mesh>
          <mesh position={[10, 1.0, 6]} castShadow>
            <boxGeometry args={[3.5, 2.0, 3.0]} />
            <meshStandardMaterial color={hasCritical ? '#FDE047' : '#334155'} />
          </mesh>
          <Text position={[0, 7.6, -2]} fontSize={0.42} color="#22283A" anchorX="center">
            REGIONAL ENERGY &amp; GRID DISPATCH
          </Text>
        </group>
      )}
    </group>
  );
};

export const Domain3DCanvas: React.FC<Domain3DCanvasProps> = ({
  state,
  viewMode,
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
  const characters = useMemo(() => buildDomainHumanCharacters(state), [state]);
  const [debugSummary, setDebugSummary] = useState<HumanDebugSummary | null>(null);

  // Interactive Scene-Specific Controls
  const [earthLayerMode, setEarthLayerMode] = useState<
    'all' | 'troposphere' | 'stratosphere' | 'mesosphere' | 'thermosphere' | 'exosphere'
  >('all');
  const [ozoneHoleFocus, setOzoneHoleFocus] = useState(false);
  const [evExplodedView, setEvExplodedView] = useState(false);
  const [showRailTimetable, setShowRailTimetable] = useState(true);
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

  const selectedChar = useMemo(
    () => characters.find((c) => c.id === selectedCharacterId) || characters[0] || null,
    [characters, selectedCharacterId]
  );
  const affectedCount = useMemo(
    () => characters.filter((c) => c.status !== 'normal').length,
    [characters]
  );

  const isEarthScene = state.envId === 'earth_climate';
  const isNight = !state.mainGridAvailable && state.appliedSolutions.length === 0;
  const isRain = state.rainfallMMHr > 10;
  const isFixed = state.appliedSolutions.length > 0;

  const groundColor =
    state.envId === 'smart_agriculture'
      ? '#4D7C0F'
      : state.envId === 'infrastructure_bridge'
      ? '#3F6212'
      : state.envId === 'ocean_port' || state.envId === 'disaster_management'
      ? '#94A3B8'
      : '#CBD5E1';

  const railDelayed =
    (state.eventId === 'signal_failure' ||
      state.eventId === 'track_obstruction' ||
      state.eventId === 'train_delay' ||
      !state.mainGridAvailable) &&
    !isFixed;

  const simulatedTrains = [
    {
      no: '12951',
      name: 'Rajdhani Express',
      plat: 'PF 1',
      arr: '10:15',
      dep: '10:25',
      board: '10:18',
      delay: railDelayed ? '+25 min' : 'On Time',
      dest: 'New Delhi',
      coach: 'B1-B10',
    },
    {
      no: '22436',
      name: 'Vande Bharat',
      plat: 'PF 2',
      arr: '10:30',
      dep: '10:40',
      board: '10:32',
      delay: railDelayed ? '+18 min' : 'On Time',
      dest: 'Varanasi',
      coach: 'C1-C14',
    },
    {
      no: '12002',
      name: 'Shatabdi Exp',
      plat: 'PF 3',
      arr: '10:55',
      dep: '11:05',
      board: '10:58',
      delay: 'On Time',
      dest: 'Bhopal',
      coach: 'E1-E12',
    },
  ];

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${
        isFullscreen ? 'h-screen' : compactMode ? 'h-full' : 'h-[560px] md:h-[680px] lg:h-[720px]'
      } rounded-card-lg overflow-hidden bg-slate-900 border border-slate-300 shadow-soft select-none`}
    >
      <WebGLErrorBoundary environmentName={state.envId}>
        <Canvas
          shadows={qualityPreset !== 'low'}
          camera={{ position: isEarthScene ? [0, 2.5, 13.5] : [16, 11, 18], fov: 44 }}
          gl={{ preserveDrawingBuffer: true, antialias: qualityPreset !== 'low' }}
        >
          <color
            attach="background"
            args={[
              isEarthScene
                ? '#050918'
                : isNight
                ? '#141B2D'
                : isRain
                ? '#748498'
                : '#DCE8F5',
            ]}
          />
          <ambientLight intensity={isEarthScene ? 0.65 : isNight ? 0.35 : isRain ? 0.65 : 0.88} />
          <directionalLight
            position={[22, 32, 18]}
            intensity={isEarthScene ? 1.85 : isNight ? 0.4 : 1.45}
            castShadow={qualityPreset !== 'low'}
          />

          {isEarthScene && <Stars radius={80} depth={30} count={2000} factor={3.5} fade />}

          {/* Ground Pad (Hidden in Earth Space View) */}
          {!isEarthScene && (
            <mesh position={[0, -0.15, 0]} receiveShadow>
              <boxGeometry args={[38, 0.3, 30]} />
              <meshStandardMaterial
                color={groundColor}
                roughness={0.85}
                transparent={showUnderground}
                opacity={showUnderground ? 0.25 : 1}
              />
            </mesh>
          )}

          <DomainGeometryRouter
            state={state}
            viewMode={viewMode}
            reducedMotion={reducedMotion}
            onSelectObject={onSelectObject}
            earthLayerMode={earthLayerMode}
            ozoneHoleFocus={ozoneHoleFocus}
            evExplodedView={evExplodedView}
          />

          {!isEarthScene && (
            <EnvironmentalEffects3D
              rainIntensityMMHr={state.rainfallMMHr}
              windSpeedKmh={state.windSpeedKmh}
              floodWaterDepthM={state.runoff.estimatedDepthM}
              ambientTempC={state.ambientTempC}
              earthquakeMagnitude={state.earthquakeMag}
              qualityPreset={qualityPreset}
              reducedMotion={reducedMotion}
              areaWidth={38}
              areaDepth={30}
            />
          )}

          {!isEarthScene && (
            <UndergroundNetworkLayer
              visible={showUnderground}
              spanWidth={32}
              spanDepth={24}
              floodedDrains={state.runoff.isDrainageOverloaded}
              powerLost={!state.mainGridAvailable}
              waterLeakActive={state.waterLeakActive && state.appliedSolutions.length === 0}
              fibreCutActive={state.commsCutActive && state.appliedSolutions.length === 0}
              onInspectObject={onSelectObject}
            />
          )}

          {!isEarthScene && (
            <HumanCharacterSystem
              characters={characters}
              selectedCharacterId={selectedCharacterId}
              onSelectCharacter={onSelectCharacter}
              showLabels={!compactMode}
              highlightAffected={highlightAffected}
              defaultScale={1.22}
            />
          )}

          <OrbitControls
            enableDamping
            dampingFactor={0.07}
            maxPolarAngle={isEarthScene ? Math.PI : Math.PI / 2 - 0.04}
            minDistance={isEarthScene ? 4.8 : 5}
            maxDistance={isEarthScene ? 28 : 46}
          />

          {!compactMode && !isEarthScene && (
            <HumanDebugSceneProbe
              environmentName={`${state.envId} Domain Twin`}
              onReport={setDebugSummary}
            />
          )}
        </Canvas>
      </WebGLErrorBoundary>

      {/* Specialized Interactive Controls Overlay for Earth Atmosphere/Ozone */}
      {!compactMode && isEarthScene && (
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 bg-slate-950/85 backdrop-blur-md p-2.5 rounded-2xl border border-white/15 text-xs text-white">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All 5 Layers' },
                { id: 'troposphere', label: '1. Troposphere' },
                { id: 'stratosphere', label: '2. Stratosphere (Ozone)' },
                { id: 'mesosphere', label: '3. Mesosphere' },
                { id: 'thermosphere', label: '4. Thermosphere' },
                { id: 'exosphere', label: '5. Exosphere' },
              ] as const
            ).map((l) => (
              <button
                key={l.id}
                onClick={() => setEarthLayerMode(l.id)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                  earthLayerMode === l.id
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setOzoneHoleFocus((f) => !f);
              setEarthLayerMode('stratosphere');
            }}
            className={`px-3 py-1.5 rounded-xl font-extrabold transition-colors ${
              ozoneHoleFocus
                ? 'bg-purple-500 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {ozoneHoleFocus ? 'Exit Antarctic Ozone View' : 'Explore Antarctic Ozone Hole'}
          </button>
        </div>
      )}

      {/* Specialized Interactive Control for Automotive EV Exploded View */}
      {!compactMode && state.envId === 'automotive_ev' && (
        <button
          onClick={() => setEvExplodedView((v) => !v)}
          className={`absolute bottom-3 left-3 px-4 py-2 rounded-xl text-xs font-extrabold shadow-lg border transition-all ${
            evExplodedView
              ? 'bg-emerald-500 text-slate-950 border-emerald-300'
              : 'bg-slate-900/90 text-white border-white/25 hover:bg-slate-800'
          }`}
        >
          {evExplodedView ? 'Assemble EV Components' : 'Exploded View: Inspect EV Internals'}
        </button>
      )}

      {/* Specialized Working Simulated Station Timetable Display Board for Railway */}
      {!compactMode && state.envId === 'railway_network' && (
        <div className="absolute bottom-3 left-3 max-w-xl bg-slate-950/92 backdrop-blur-md text-white rounded-2xl border border-sky-500/30 p-3 shadow-xl text-[10px]">
          <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-white/15">
            <span className="font-extrabold text-sky-300 uppercase tracking-wider">
              Station Info Board (SIMULATED TIMETABLE — NOT ACTUAL DATA)
            </span>
            <button
              onClick={() => setShowRailTimetable((s) => !s)}
              className="text-slate-400 hover:text-white font-bold"
            >
              {showRailTimetable ? 'Hide' : 'Show'}
            </button>
          </div>
          {showRailTimetable && (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono">
                <thead>
                  <tr className="text-slate-400 border-b border-white/10">
                    <th className="pr-2">Train</th>
                    <th className="pr-2">Name</th>
                    <th className="pr-2">PF</th>
                    <th className="pr-2">Arr/Dep</th>
                    <th className="pr-2">Board</th>
                    <th className="pr-2">Status</th>
                    <th className="pr-2">Dest</th>
                    <th>Coach</th>
                  </tr>
                </thead>
                <tbody>
                  {simulatedTrains.map((tr) => (
                    <tr key={tr.no} className="border-b border-white/5 last:border-0">
                      <td className="pr-2 text-cyan-300">{tr.no}</td>
                      <td className="pr-2 font-sans font-bold">{tr.name}</td>
                      <td className="pr-2">{tr.plat}</td>
                      <td className="pr-2">
                        {tr.arr}/{tr.dep}
                      </td>
                      <td className="pr-2">{tr.board}</td>
                      <td
                        className={`pr-2 font-bold ${
                          tr.delay === 'On Time' ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {tr.delay}
                      </td>
                      <td className="pr-2">{tr.dest}</td>
                      <td>{tr.coach}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!compactMode && !isEarthScene && selectedChar && (highlightAffected || selectedCharacterId) && (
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

      {!compactMode && !isEarthScene && <HumanDebugOverlayBadge summary={debugSummary} />}

      {!compactMode && (
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="bg-slate-900/90 backdrop-blur-md text-white px-3 py-1.5 rounded-lg border border-white/15 text-xs font-bold flex items-center gap-2 pointer-events-auto">
            <span className="capitalize">{state.envId.replace('_', ' ')} Twin</span>
            <span className="text-slate-300 font-mono pl-2 border-l border-white/20">
              Power: {state.electrical.activeSource.replace('_', ' ')} | Runoff: {state.runoff.peakRunoffM3s} m³/s | {state.thermal.indoorTempC}°C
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
