import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import {
  SmartCityState,
  InspectableTwinObject,
  HumanCharacterSpec,
  QualityPreset,
} from '../../../types/digitalTwin';
import { CityTerrainAndWater } from './CityTerrainAndWater';
import { CityTransportNetwork } from './CityTransportNetwork';
import { CityArchitectureAndGrid } from './CityArchitectureAndGrid';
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
import { Eye, Layers, AlertTriangle, CheckCircle2, Camera, Maximize2, Minimize2 } from 'lucide-react';

interface SmartCityCanvasProps {
  state: SmartCityState;
  onSelectObject: (obj: InspectableTwinObject) => void;
  onToggleXRay?: () => void;
  characters?: HumanCharacterSpec[];
  selectedCharacterId?: string | null;
  onSelectCharacter?: (c: HumanCharacterSpec) => void;
  onClearCharacter?: () => void;
  highlightAffected?: boolean;
  onToggleHighlightAffected?: () => void;
  onOpenSolutions?: () => void;
  viewMode?: 'exterior' | 'interior';
  qualityPreset?: QualityPreset;
  reducedMotion?: boolean;
  compactMode?: boolean;
}

const CAMERA_PRESETS: Array<{
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}> = [
  { id: 'overview', label: 'City Overview', position: [24, 21, 28], target: [0, 0, 0] },
  { id: 'bridge', label: 'Bridge & River', position: [24, 9, 12], target: [12, 1, 0] },
  { id: 'substation', label: 'Substation & Grid', position: [-28, 11, 18], target: [-19, 1, 7] },
  { id: 'tunnel', label: 'Tunnel & Rail', position: [4, 11, -6], target: [-6, 1, -18] },
  { id: 'reservoir', label: 'Reservoir & Dam', position: [28, 12, -8], target: [19, 1, -18] },
];

export const SmartCityCanvas: React.FC<SmartCityCanvasProps> = ({
  state,
  onSelectObject,
  onToggleXRay,
  characters = [],
  selectedCharacterId = null,
  onSelectCharacter,
  onClearCharacter,
  highlightAffected = false,
  onToggleHighlightAffected,
  onOpenSolutions,
  viewMode = 'exterior',
  qualityPreset = 'standard',
  reducedMotion = false,
  compactMode = false,
}) => {
  const controlsRef = useRef<any>(null);
  const [activeCamera, setActiveCamera] = useState('overview');
  const [debugSummary, setDebugSummary] = useState<HumanDebugSummary | null>(null);

  const selectedChar = useMemo(
    () => characters.find((c) => c.id === selectedCharacterId) || characters[0] || null,
    [characters, selectedCharacterId]
  );
  const affectedCount = useMemo(
    () => characters.filter((c) => c.status !== 'normal').length,
    [characters]
  );

  const isNight = state.weather === 'night';
  const isRain = state.weather === 'rainy' || state.rainfallMMHr > 20;
  const isHeatwave = state.weather === 'heatwave' || state.ambientTempC > 36;

  const skyColor = isNight
    ? '#0A1020'
    : isRain
    ? '#64748B'
    : isHeatwave
    ? '#FEF3C7'
    : '#DCEEFB';

  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleSelectCameraPreset = (preset: (typeof CAMERA_PRESETS)[number]) => {
    setActiveCamera(preset.id);
    if (controlsRef.current) {
      controlsRef.current.object.position.set(...preset.position);
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${
        compactMode
          ? 'h-full'
          : isFullscreen
          ? 'h-screen w-screen fixed inset-0 z-50 rounded-none'
          : 'h-[560px] md:h-[680px] lg:h-[720px] rounded-card-xl'
      } overflow-hidden bg-slate-900 shadow-soft-xl border border-white/60 select-none`}
    >
      <WebGLErrorBoundary environmentName="Smart City Digital Twin">
        <Canvas
          shadows={qualityPreset !== 'low'}
          camera={{
            position: viewMode === 'interior' ? [0.5, 8, 8] : [24, 21, 28],
            fov: 42,
            near: 0.5,
            far: 160,
          }}
          gl={{ preserveDrawingBuffer: true, antialias: qualityPreset !== 'low' }}
        >
          <color attach="background" args={[skyColor]} />
          <fog attach="fog" args={[skyColor, 48, 115]} />

          {/* Physically plausible atmospheric lighting */}
          <ambientLight intensity={isNight ? 0.35 : isRain ? 0.65 : 0.95} />
          <hemisphereLight
            args={[isNight ? '#1E3A8A' : '#E0F2FE', '#334155', isNight ? 0.3 : 0.6]}
          />
          <directionalLight
            position={[30, 42, 24]}
            intensity={isNight ? 0.4 : isRain ? 0.9 : isHeatwave ? 2.1 : 1.55}
            color={isHeatwave ? '#FDE68A' : '#FFFFFF'}
            castShadow={qualityPreset !== 'low'}
            shadow-mapSize-width={qualityPreset === 'high' ? 2048 : 1024}
            shadow-mapSize-height={qualityPreset === 'high' ? 2048 : 1024}
            shadow-camera-left={-32}
            shadow-camera-right={32}
            shadow-camera-top={32}
            shadow-camera-bottom={-32}
          />

          {isNight && (
            <pointLight position={[-6, 10, 0]} intensity={2.2} color="#FDE047" distance={34} />
          )}

          {/* Realistic Modular 3D Regional Infrastructure Subsystems */}
          <CityTerrainAndWater state={state} onSelectObject={onSelectObject} />
          <CityTransportNetwork state={state} onSelectObject={onSelectObject} />
          <CityArchitectureAndGrid state={state} onSelectObject={onSelectObject} />

          {/* Public School, Metro Station, Smart Parking, Waste Facility & Monitoring Sensors */}
          <group position={[-20.5, 0, -18.5]}>
            <Text position={[0, 7.3, 0]} fontSize={0.42} color="#FFFFFF" anchorX="center">
              MUNICIPAL SCHOOL
            </Text>
          </group>

          {/* Metro Transit Hub */}
          <group
            position={[-12.5, 0, 12.6]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'metro_transit_hub',
                name: 'Central Metro Rail & EV Shuttle Hub',
                category: 'Public Transportation',
                position: [-12.5, 1.5, 12.6],
                status: state.publicTransitFleetActive < 45 ? 'alert' : 'operational',
                description:
                  'Automated light-rail terminal and inductive electric bus charging bays moving commuters off congested highways.',
                specifications: {
                  'Active Fleet': `${state.publicTransitFleetActive}%`,
                  'Congestion Index': `${state.congestionIndex}/100`,
                  'Signal Mode': state.trafficSignalState.toUpperCase(),
                },
              });
            }}
          >
            <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
              <boxGeometry args={[6.2, 2.2, 3.2]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.3} />
            </mesh>
            <mesh position={[0, 2.35, 0]} castShadow>
              <boxGeometry args={[6.6, 0.35, 3.6]} />
              <meshStandardMaterial color={state.publicTransitFleetActive < 45 ? '#D85D65' : '#0284C7'} metalness={0.4} roughness={0.25} />
            </mesh>
            <Text position={[0, 2.85, 0]} fontSize={0.38} color="#FFFFFF" anchorX="center">
              METRO STATION
            </Text>
          </group>

          {/* Smart Parking & EV Charging Deck */}
          <group
            position={[14.5, 0, 12.4]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'smart_parking_deck',
                name: 'Multi-Level Smart Parking & V2G Hub',
                category: 'Urban Mobility',
                position: [14.5, 1.4, 12.4],
                status: state.activeScenario === 'power_outage' ? 'alert' : 'operational',
                description:
                  'Automated parking structure with ultrasonic stall occupancy sensors and bi-directional vehicle-to-grid EV chargers.',
                specifications: {
                  'Traffic Density': `${state.trafficDensity}%`,
                  'Solar Array': `${state.solarGenerationKW} kW`,
                },
              });
            }}
          >
            <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[5.2, 2.4, 3.4]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.6} />
            </mesh>
            <mesh position={[0, 2.46, 0]}>
              <boxGeometry args={[4.6, 0.12, 2.8]} />
              <meshStandardMaterial color="#1E3A8A" metalness={0.5} roughness={0.2} />
            </mesh>
            <Text position={[0, 2.9, 0]} fontSize={0.34} color="#FFFFFF" anchorX="center">
              SMART PARKING
            </Text>
          </group>

          {/* Clean Material Recovery & Waste-to-Energy Facility */}
          <group
            position={[20.5, 0, -15.5]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'waste_management_plant',
                name: 'Circular Waste Sorting & Biogas Plant',
                category: 'Urban Sanitation',
                position: [20.5, 1.5, -15.5],
                status: state.floodWaterLevelM > 0.8 ? 'warning' : 'operational',
                description:
                  'Automated optical-sorting recycling center converting municipal organic waste into compressed biogas and clean grid heat.',
                specifications: {
                  'Grid Support': `${Math.round(state.windGenerationKW * 0.45)} kW biogas`,
                  'Flood Margin': `${Math.max(0, 1.6 - state.floodWaterLevelM).toFixed(2)} m`,
                },
              });
            }}
          >
            <mesh position={[0, 1.4, 0]} castShadow>
              <boxGeometry args={[5.4, 2.8, 4.0]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.55} />
            </mesh>
            <mesh position={[1.4, 3.4, 0]}>
              <cylinderGeometry args={[0.38, 0.48, 2.0, 12]} />
              <meshStandardMaterial color="#475569" metalness={0.5} />
            </mesh>
            <Text position={[0, 4.7, 0]} fontSize={0.34} color="#FFFFFF" anchorX="center">
              WASTE RECOVERY
            </Text>
          </group>
          <group
            position={[3.8, 0, 12.2]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'env_monitor_station',
                name: 'Urban Environmental & AQI Monitoring Mast',
                category: 'Environmental Sensing',
                position: [3.8, 1, 12.2],
                status: state.airQualityIndex > 120 ? 'alert' : 'operational',
                description:
                  'Solar-powered urban telemetry post measuring PM2.5 particulate density, ambient temperature, wind speed, and precipitation.',
                specifications: {
                  'AQI / CO2': `${state.airQualityIndex} AQI / ${state.co2EmissionsPPM} ppm`,
                  'Ambient Temp': `${state.ambientTempC} °C`,
                  'Rain / Wind': `${state.rainfallMMHr} mm/h | ${state.windSpeedKmh} km/h`,
                },
              });
            }}
          >
            <mesh position={[0, 1.5, 0]}>
              <cylinderGeometry args={[0.12, 0.16, 3.0, 10]} />
              <meshStandardMaterial color="#F8FAFC" />
            </mesh>
            <mesh position={[0, 3.1, 0]}>
              <boxGeometry args={[0.6, 0.5, 0.4]} />
              <meshStandardMaterial
                color={state.airQualityIndex > 120 ? '#D85D65' : '#319B70'}
                emissive={state.airQualityIndex > 120 ? '#D85D65' : '#319B70'}
                emissiveIntensity={0.5}
              />
            </mesh>
          </group>

          {/* Selectable Control Room / Lobby Interior Cutaway inside Downtown Solaris Tower */}
          {viewMode === 'interior' && (
            <group position={[0.5, 0.9, -4.8]}>
              <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[4.8, 0.2, 4.4]} />
                <meshStandardMaterial color="#F1F5F9" />
              </mesh>
              <mesh position={[0, 1.4, -1.6]}>
                <boxGeometry args={[3.4, 1.2, 0.25]} />
                <meshBasicMaterial
                  color={state.health === 'critical' ? '#D85D65' : '#526FC4'}
                />
              </mesh>
              <Text position={[0, 2.3, 0]} fontSize={0.34} color="#22283A" anchorX="center">
                CITY OPERATIONS &amp; HVAC CONTROL FLOOR
              </Text>
            </group>
          )}

          {/* Complete Underground Network (Water, Storm, Sewage, HV, Fibre & Utility Tunnel) */}
          <UndergroundNetworkLayer
            visible={state.showUndergroundXRay}
            spanWidth={38}
            spanDepth={26}
            floodedDrains={state.floodWaterLevelM > 0.45}
            powerLost={state.activeScenario === 'power_outage'}
            waterLeakActive={state.pipelineLeakActive}
            onInspectObject={onSelectObject}
          />

          {/* Reusable Weather & Runoff Environmental Effects */}
          <EnvironmentalEffects3D
            rainIntensityMMHr={state.rainfallMMHr}
            windSpeedKmh={state.windSpeedKmh}
            floodWaterDepthM={state.floodWaterLevelM}
            ambientTempC={state.ambientTempC}
            qualityPreset={qualityPreset}
            reducedMotion={reducedMotion}
            areaWidth={48}
            areaDepth={44}
          />

          {/* City Human Characters (Residents, Commuters, Engineers, Responders) */}
          {characters.length > 0 && onSelectCharacter && (
            <HumanCharacterSystem
              characters={characters}
              selectedCharacterId={selectedCharacterId}
              onSelectCharacter={onSelectCharacter}
              showLabels={!compactMode}
              highlightAffected={highlightAffected}
              defaultScale={1.35}
            />
          )}

          {!compactMode && characters.length > 0 && (
            <HumanDebugSceneProbe environmentName="Smart City Twin" onReport={setDebugSummary} />
          )}

          <OrbitControls
            ref={controlsRef}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            enableDamping={true}
            dampingFactor={0.06}
            maxPolarAngle={Math.PI / 2 - 0.04}
            minDistance={6}
            maxDistance={62}
          />
        </Canvas>
      </WebGLErrorBoundary>

      {!compactMode && (
        <>
          {/* Top Left Status & X-Ray Toggle */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
            <div className="bg-deepNavy/85 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-white shadow-md border border-white/15 flex items-center space-x-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  state.health === 'optimal'
                    ? 'bg-mintGreen animate-pulse'
                    : state.health === 'warning'
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-red-500 animate-ping'
                }`}
              />
              <span>
                {state.health === 'optimal'
                  ? 'Systems Nominal'
                  : `${state.detectedFailures.length} Active Failure${
                      state.detectedFailures.length === 1 ? '' : 's'
                    }`}
              </span>
              {state.floodWaterLevelM > 0.1 && (
                <span className="text-aquaCyan font-mono pl-1 border-l border-white/20">
                  Flood: +{state.floodWaterLevelM}m
                </span>
              )}
            </div>

            {onToggleXRay && (
              <button
                onClick={onToggleXRay}
                className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-md border flex items-center space-x-1.5 transition-all ${
                  state.showUndergroundXRay
                    ? 'bg-aquaCyan text-deepNavy border-white'
                    : 'bg-deepNavy/80 text-white border-white/20 hover:bg-deepNavy'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{state.showUndergroundXRay ? 'Underground ON' : 'Show Underground'}</span>
              </button>
            )}
          </div>

          {/* Top Right Quick Camera Views */}
          <div className="hidden sm:flex absolute top-3 right-3 bg-deepNavy/80 backdrop-blur-md p-1 rounded-xl border border-white/15 items-center space-x-1">
            <Camera className="w-3.5 h-3.5 text-aquaCyan ml-1.5 mr-0.5" />
            {CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handleSelectCameraPreset(preset)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  activeCamera === preset.id
                    ? 'bg-electricBlue text-white'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {preset.label}
              </button>
            ))}
            <div className="w-px h-4 bg-white/20 mx-1" />
            <button
              onClick={toggleFullscreen}
              className="p-1 rounded-lg text-slate-200 hover:bg-white/10 hover:text-white transition-all flex items-center gap-1 text-[10px] font-bold px-1.5"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-aquaCyan" />
                  <span>Exit</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-aquaCyan" />
                  <span>Full</span>
                </>
              )}
            </button>
          </div>

          {!compactMode && selectedChar && (highlightAffected || selectedCharacterId) ? (
            <HumanViewportOverlayCard
              character={selectedChar}
              onClose={() => onClearCharacter?.()}
              onOpenSolutions={onOpenSolutions}
              highlightAffected={highlightAffected}
              onToggleHighlightAffected={onToggleHighlightAffected}
              affectedCount={affectedCount}
              totalCount={characters.length}
            />
          ) : state.detectedFailures.length > 0 ? (
            <div className="absolute bottom-3 right-3 bg-red-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl text-[11px] text-red-200 font-semibold border border-red-400/40 flex items-center space-x-1.5 max-w-xs">
              <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span className="truncate">{state.detectedFailures[0].componentName}</span>
            </div>
          ) : (
            <div className="absolute bottom-3 right-3 bg-emerald-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl text-[11px] text-emerald-200 font-semibold border border-emerald-400/30 flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-mintGreen" />
              <span>All Infrastructure Protected</span>
            </div>
          )}

          <HumanDebugOverlayBadge summary={debugSummary} />

          <div className="absolute bottom-3 left-3 bg-deepNavy/80 backdrop-blur-md px-3 py-1.5 rounded-xl text-[11px] text-slate-200 font-medium border border-white/15 flex items-center space-x-1.5">
            <Eye className="w-3.5 h-3.5 text-aquaCyan" />
            <span>Drag: Orbit • Right-Drag: Pan • Scroll: Zoom • Click assets or humans</span>
          </div>
        </>
      )}
    </div>
  );
};
