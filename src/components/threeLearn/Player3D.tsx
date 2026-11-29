import React, { useState, useEffect, useRef } from 'react';
import { Storyboard, SceneObject } from '../../types/storyboard';
import { CanvasContainer } from '../engine3d/CanvasContainer';
import { SceneStrip } from './SceneStrip';
import { ControlsBar } from './ControlsBar';
import { NarrationService } from '../../services/speechService';
import { useLearning } from '../../context/LearningContext';
import { Info, X, Sparkles } from 'lucide-react';

interface Player3DProps {
  storyboard: Storyboard;
}

export const Player3D: React.FC<Player3DProps> = ({ storyboard }) => {
  const {
    visualStyle,
    explanationLevel,
    activeSceneIndex,
    setActiveSceneIndex,
    setShowStyleModal,
    setShowQuizModal,
    setShowShareModal,
  } = useLearning();

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [sceneProgress, setSceneProgress] = useState<number>(0); // 0 to 1
  const [volume, setVolume] = useState<number>(1.0);
  const [inspectedObject, setInspectedObject] = useState<SceneObject | null>(null);

  const activeScene = storyboard.scenes[activeSceneIndex] || storyboard.scenes[0];
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  // Handle scene playback and narration synchronization
  useEffect(() => {
    if (!activeScene) return;

    setSceneProgress(0);
    startTimeRef.current = Date.now();

    if (isPlaying) {
      // Start synchronized narration
      NarrationService.speak(activeScene.narrationText);
    } else {
      NarrationService.pause();
    }

    const durationMs = activeScene.durationSeconds * 1000;

    const interval = window.setInterval(() => {
      if (!isPlaying) {
        startTimeRef.current += 100; // pause elapsed calculation
        return;
      }

      const elapsed = Date.now() - startTimeRef.current;
      const progress = Math.min(1, elapsed / durationMs);
      setSceneProgress(progress);

      if (progress >= 1) {
        // Automatically advance to next scene or trigger end-of-animation quiz
        if (activeSceneIndex < storyboard.scenes.length - 1) {
          setActiveSceneIndex(activeSceneIndex + 1);
        } else {
          setIsPlaying(false);
          setShowQuizModal(true);
        }
      }
    }, 50);

    timerRef.current = interval;

    return () => {
      window.clearInterval(interval);
      NarrationService.cancel();
    };
  }, [activeSceneIndex, isPlaying, storyboard]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      NarrationService.pause();
      setIsPlaying(false);
    } else {
      NarrationService.resume();
      setIsPlaying(true);
    }
  };

  const handleSelectScene = (index: number) => {
    setActiveSceneIndex(index);
    setSceneProgress(0);
    startTimeRef.current = Date.now();
  };

  const handlePrevScene = () => {
    if (activeSceneIndex > 0) {
      handleSelectScene(activeSceneIndex - 1);
    }
  };

  const handleNextScene = () => {
    if (activeSceneIndex < storyboard.scenes.length - 1) {
      handleSelectScene(activeSceneIndex + 1);
    }
  };

  const handleReset = () => {
    handleSelectScene(0);
    setIsPlaying(true);
  };

  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    NarrationService.setVolume(vol);
  };

  return (
    <div className="w-full flex flex-col space-y-4">
      {/* Central 3D Canvas Stage */}
      <div className="relative w-full h-[420px] md:h-[500px] lg:h-[540px]">
        <CanvasContainer
          scene={activeScene}
          visualStyle={visualStyle}
          progress={sceneProgress}
          onObjectClick={(obj) => setInspectedObject(obj)}
          onResetView={() => handleSelectScene(activeSceneIndex)}
        />

        {/* Live Narration Subtitle Pill at Bottom Center of Canvas */}
        <div className="absolute bottom-4 left-4 right-4 md:left-12 md:right-12 z-10 pointer-events-none">
          <div className="bg-conceptText/90 text-white backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl max-w-2xl mx-auto text-center border border-white/20 transition-all">
            <p className="text-xs md:text-sm font-medium leading-relaxed">
              "{activeScene.narrationText}"
            </p>
          </div>
        </div>

        {/* Inspected 3D Object Drawer */}
        {inspectedObject && (
          <div className="absolute top-4 left-4 z-20 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-conceptPrimary/20 max-w-xs animate-fade-in">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-conceptPrimary" />
                <span className="font-bold text-sm text-conceptText">{inspectedObject.label}</span>
              </div>
              <button
                onClick={() => setInspectedObject(null)}
                className="p-1 rounded-full hover:bg-gray-100 text-conceptText-muted"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-conceptText-muted mb-2 font-mono">
              Type: {inspectedObject.assetType.replace('_', ' ')}
            </p>
            <p className="text-xs text-conceptText leading-relaxed">
              {inspectedObject.interactionDescription ||
                `An active component of the ${storyboard.conceptTitle} system, operating under defined state invariants.`}
            </p>
          </div>
        )}
      </div>

      {/* Synchronized Scene Strip */}
      <SceneStrip
        scenes={storyboard.scenes}
        activeSceneIndex={activeSceneIndex}
        onSelectScene={handleSelectScene}
      />

      {/* Control Transport Bar */}
      <ControlsBar
        title={storyboard.conceptTitle}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onPrevScene={handlePrevScene}
        onNextScene={handleNextScene}
        onReset={handleReset}
        hasPrev={activeSceneIndex > 0}
        hasNext={activeSceneIndex < storyboard.scenes.length - 1}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        onOpenStyleModal={() => setShowStyleModal(true)}
        onOpenQuizModal={() => setShowQuizModal(true)}
        onOpenShareModal={() => setShowShareModal(true)}
        visualStyle={visualStyle}
        explanationLevel={explanationLevel}
      />

      {/* Real-world Application Callout */}
      <div className="p-4 bg-conceptSecondary/10 rounded-card border border-conceptSecondary/30 flex items-start space-x-3">
        <Info className="w-5 h-5 text-conceptSecondary-dark flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-conceptSecondary-dark">
            Real-World Application
          </h4>
          <p className="text-xs md:text-sm text-conceptText mt-1 leading-relaxed">
            {storyboard.realWorldApplication}
          </p>
        </div>
      </div>
    </div>
  );
};
