import React from 'react';
import { Scene } from '../../types/storyboard';
import { Play, CheckCircle2 } from 'lucide-react';

interface SceneStripProps {
  scenes: Scene[];
  activeSceneIndex: number;
  onSelectScene: (index: number) => void;
}

export const SceneStrip: React.FC<SceneStripProps> = ({
  scenes,
  activeSceneIndex,
  onSelectScene,
}) => {
  return (
    <div className="w-full overflow-x-auto py-2 no-scrollbar">
      <div className="flex items-center space-x-3 min-w-max px-1">
        {scenes.map((scene, idx) => {
          const isActive = idx === activeSceneIndex;
          const isPast = idx < activeSceneIndex;

          return (
            <button
              key={scene.sceneIndex ?? idx}
              onClick={() => onSelectScene(idx)}
              className={`flex items-start text-left p-3 rounded-card transition-all duration-200 border w-56 ${
                isActive
                  ? 'bg-white border-conceptPrimary shadow-soft ring-2 ring-conceptPrimary/20'
                  : 'bg-white/70 hover:bg-white border-transparent hover:border-conceptAccent/40'
              }`}
            >
              <div className="mr-2.5 mt-0.5">
                {isActive ? (
                  <div className="w-5 h-5 rounded-full bg-conceptPrimary text-white flex items-center justify-center text-xs font-bold">
                    <Play className="w-3 h-3 fill-current ml-0.5" />
                  </div>
                ) : isPast ? (
                  <CheckCircle2 className="w-5 h-5 text-conceptSuccess" />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-conceptPrimary/10 text-conceptPrimary flex items-center justify-center text-xs font-bold">
                    {idx + 1}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-conceptPrimary">
                    Scene {idx + 1}
                  </span>
                  <span className="text-[10px] text-conceptText-muted font-mono">
                    {scene.durationSeconds}s
                  </span>
                </div>
                <h4 className="text-xs font-bold text-conceptText truncate mt-0.5">
                  {scene.title}
                </h4>
                <p className="text-[11px] text-conceptText-muted line-clamp-1 mt-0.5">
                  {scene.narrationText}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
