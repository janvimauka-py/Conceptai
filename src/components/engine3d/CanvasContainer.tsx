import React, { useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene, VisualStyle, SceneObject } from '../../types/storyboard';
import { StyleEnvironment } from './StyleEnvironment';
import { AssetRenderer } from './AssetRenderer';
import { CameraRig } from './CameraRig';
import { VideoRecorderService } from '../../services/videoRecorder';
import { RotateCcw, Video, Maximize2, Sparkles, Volume2 } from 'lucide-react';

interface CanvasContainerProps {
  scene: Scene;
  visualStyle: VisualStyle;
  progress: number; // 0 to 1
  onObjectClick?: (object: SceneObject) => void;
  onResetView?: () => void;
}

export const CanvasContainer: React.FC<CanvasContainerProps> = ({
  scene,
  visualStyle,
  progress,
  onObjectClick,
  onResetView,
}) => {
  const [webGLSupported, setWebGLSupported] = useState<boolean>(true);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingMessage, setRecordingMessage] = useState<string | null>(null);
  const [manualOrbit, setManualOrbit] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      setWebGLSupported(Boolean(gl));
    } catch {
      setWebGLSupported(false);
    }
  }, []);

  const handleToggleRecording = async () => {
    if (isRecording) {
      const result = await VideoRecorderService.stopRecording();
      setIsRecording(false);
      if (result) {
        const a = document.createElement('a');
        a.href = result.url;
        a.download = result.fileName;
        a.click();
        setRecordingMessage('Visual WebM video downloaded! (Audio captured separately)');
        setTimeout(() => setRecordingMessage(null), 5000);
      }
    } else {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        const started = VideoRecorderService.startRecording(canvas);
        if (started) {
          setIsRecording(true);
          setRecordingMessage('Recording 3D visual stream (WebM)... Click again to finish & export.');
        } else {
          setRecordingMessage('MediaRecorder is not supported in this browser environment.');
          setTimeout(() => setRecordingMessage(null), 4000);
        }
      }
    }
  };

  if (!webGLSupported) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 rounded-card p-8 text-center border border-dashed border-gray-300">
        <Sparkles className="w-12 h-12 text-conceptPrimary mb-4 animate-bounce" />
        <h3 className="text-xl font-bold text-conceptText mb-2">WebGL Hardware Acceleration Unavailable</h3>
        <p className="text-sm text-conceptText-muted max-w-md mb-4">
          Your browser currently has WebGL disabled or unavailable. You can still read the interactive narration and step-by-step storyboard breakdown.
        </p>
        <div className="p-4 bg-white rounded-xl shadow-sm text-left w-full max-w-sm">
          <p className="font-semibold text-xs text-conceptPrimary uppercase mb-1">Scene: {scene.title}</p>
          <p className="text-sm text-conceptText">{scene.narrationText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full rounded-card overflow-hidden bg-white/40 shadow-soft border border-white/60">
      <Canvas
        shadows
        camera={{ position: scene.camera.position, fov: 45 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        onCreated={({ gl }) => {
          canvasRef.current = gl.domElement;
        }}
      >
        <StyleEnvironment style={visualStyle} />
        <CameraRig
          cameraMovement={scene.camera}
          sceneProgress={progress}
          enableManualOrbit={manualOrbit}
        />
        <group>
          {scene.objects.map((obj) => (
            <AssetRenderer
              key={obj.id}
              object={obj}
              visualStyle={visualStyle}
              progress={progress}
              onObjectClick={onObjectClick}
            />
          ))}
        </group>
      </Canvas>

      {/* Floating HUD Controls */}
      <div className="absolute top-4 right-4 flex items-center space-x-2 z-10">
        <button
          onClick={() => setManualOrbit(!manualOrbit)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-md transition-all shadow-sm ${
            manualOrbit
              ? 'bg-conceptPrimary text-white shadow-glow-primary'
              : 'bg-white/80 text-conceptText hover:bg-white'
          }`}
          title="Toggle Free 3D Camera Orbit"
        >
          {manualOrbit ? 'Free Orbit (Active)' : 'Guided Camera'}
        </button>

        <button
          onClick={handleToggleRecording}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-md transition-all shadow-sm ${
            isRecording
              ? 'bg-conceptDanger text-white animate-pulse'
              : 'bg-white/80 text-conceptText hover:bg-white'
          }`}
          title="Export 3D Visual as WebM Video"
        >
          <Video className="w-3.5 h-3.5" />
          <span>{isRecording ? 'Stop Recording' : 'Record Visual'}</span>
        </button>

        {onResetView && (
          <button
            onClick={onResetView}
            className="p-2 rounded-full bg-white/80 text-conceptText hover:bg-white backdrop-blur-md shadow-sm transition-all"
            title="Reset Camera View"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Recording Status Notification Pill */}
      {recordingMessage && (
        <div className="absolute top-16 right-4 z-20 bg-conceptText text-white text-xs px-3 py-2 rounded-xl shadow-lg max-w-xs animate-fade-in border border-white/20">
          <p className="font-medium">{recordingMessage}</p>
          <p className="text-[10px] text-gray-300 mt-1">
            Note: SpeechSynthesis is audio-only in browser; exported WebM captures high-fidelity canvas 3D animation.
          </p>
        </div>
      )}

      {/* Scene Progress Indicator Bar along bottom edge */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-conceptPrimary/20">
        <div
          className="h-full bg-conceptPrimary transition-all duration-150 ease-linear"
          style={{ width: `${Math.min(100, progress * 100)}%` }}
        />
      </div>
    </div>
  );
};
