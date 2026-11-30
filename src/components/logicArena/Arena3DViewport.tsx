import React, { useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Maximize2, Minimize2 } from 'lucide-react';

interface Arena3DViewportProps {
  environmentName: string;
  skyColor?: string;
  fogColor?: string;
  ambientIntensity?: number;
  cameraPosition?: [number, number, number];
  topOverlay?: React.ReactNode;
  bottomRightOverlay?: React.ReactNode;
  children: React.ReactNode;
}

export const Arena3DViewport: React.FC<Arena3DViewportProps> = ({
  environmentName,
  skyColor = '#090F1E',
  fogColor,
  ambientIntensity = 0.85,
  cameraPosition = [0, 4.8, 7.6],
  topOverlay,
  bottomRightOverlay,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handler = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen unavailable
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${
        isFullscreen ? 'h-screen rounded-none' : 'h-[390px] sm:h-[440px] lg:h-[480px] rounded-2xl'
      } bg-slate-950 overflow-hidden border border-slate-800 shadow-2xl select-none`}
    >
      <Canvas
        shadows
        camera={{ position: cameraPosition, fov: 44 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
      >
        <color attach="background" args={[skyColor]} />
        {fogColor && <fog attach="fog" args={[fogColor, 12, 34]} />}
        <ambientLight intensity={ambientIntensity} />
        <hemisphereLight args={['#E0F2FE', '#1E293B', 0.45]} />
        <directionalLight
          position={[8, 12, 8]}
          intensity={1.35}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <OrbitControls
          enableDamping
          dampingFactor={0.07}
          minDistance={3.2}
          maxDistance={18}
          maxPolarAngle={Math.PI / 2.05}
        />
        {children}
      </Canvas>

      {/* Top Left Status HUD */}
      {topOverlay && (
        <div className="absolute top-3 left-3 z-20 max-w-[75%] pointer-events-auto">
          {topOverlay}
        </div>
      )}

      {/* Top Right Fullscreen & Navigation Badge */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-2 pointer-events-auto">
        <span className="hidden sm:inline-block px-2.5 py-1 rounded-xl bg-slate-900/85 backdrop-blur-md border border-slate-700 text-[10px] font-bold text-slate-200">
          {environmentName} • Drag / Scroll 3D
        </span>
        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen 3D'}
          className="p-2 rounded-xl bg-slate-900/85 hover:bg-slate-800 backdrop-blur-md border border-slate-700 text-white transition-colors"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Bottom Right Action */}
      {bottomRightOverlay && (
        <div className="absolute bottom-3 right-3 z-20 pointer-events-auto">
          {bottomRightOverlay}
        </div>
      )}
    </div>
  );
};
