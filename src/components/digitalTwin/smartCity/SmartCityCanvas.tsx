import React, { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { SmartCityState, InspectableTwinObject } from '../../../types/digitalTwin';
import { CityTerrainAndWater } from './CityTerrainAndWater';
import { CityTransportNetwork } from './CityTransportNetwork';
import { CityArchitectureAndGrid } from './CityArchitectureAndGrid';
import { Eye, Layers, AlertTriangle, CheckCircle2, Camera } from 'lucide-react';

interface SmartCityCanvasProps {
  state: SmartCityState;
  onSelectObject: (obj: InspectableTwinObject) => void;
  onToggleXRay?: () => void;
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
}) => {
  const controlsRef = useRef<any>(null);
  const [activeCamera, setActiveCamera] = useState('overview');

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

  const handleSelectCameraPreset = (preset: (typeof CAMERA_PRESETS)[number]) => {
    setActiveCamera(preset.id);
    if (controlsRef.current) {
      controlsRef.current.object.position.set(...preset.position);
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
    }
  };

  return (
    <div className="relative w-full h-[540px] rounded-card-xl overflow-hidden bg-slate-900 shadow-soft-xl border border-white/60 select-none">
      <Canvas
        shadows
        camera={{ position: [24, 21, 28], fov: 42, near: 0.5, far: 160 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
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
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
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
            <span>{state.showUndergroundXRay ? 'Underground Pipes: ON' : 'Underground Pipes X-Ray'}</span>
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
      </div>

      {/* Bottom Right Failure Alert Summary Pill */}
      {state.detectedFailures.length > 0 ? (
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

      {/* Bottom Left Controls Legend */}
      <div className="absolute bottom-3 left-3 bg-deepNavy/80 backdrop-blur-md px-3 py-1.5 rounded-xl text-[11px] text-slate-200 font-medium border border-white/15 flex items-center space-x-1.5">
        <Eye className="w-3.5 h-3.5 text-aquaCyan" />
        <span>Drag: Orbit • Right-Drag: Pan • Scroll: Zoom • Click 3D assets to inspect</span>
      </div>
    </div>
  );
};
