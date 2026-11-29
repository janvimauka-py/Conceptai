import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Volume2,
  VolumeX,
  Palette,
  Share2,
  HelpCircle,
} from 'lucide-react';

interface ControlsBarProps {
  title: string;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrevScene: () => void;
  onNextScene: () => void;
  onReset: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  volume: number;
  onVolumeChange: (vol: number) => void;
  onOpenStyleModal: () => void;
  onOpenQuizModal: () => void;
  onOpenShareModal: () => void;
  visualStyle: string;
  explanationLevel: string;
}

export const ControlsBar: React.FC<ControlsBarProps> = ({
  title,
  isPlaying,
  onTogglePlay,
  onPrevScene,
  onNextScene,
  onReset,
  hasPrev,
  hasNext,
  volume,
  onVolumeChange,
  onOpenStyleModal,
  onOpenQuizModal,
  onOpenShareModal,
  visualStyle,
  explanationLevel,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-card shadow-soft border border-white/60">
      {/* Title & Badge */}
      <div className="flex items-center space-x-3 min-w-0">
        <div>
          <h3 className="font-bold text-conceptText text-base truncate max-w-xs md:max-w-md">
            {title}
          </h3>
          <div className="flex items-center space-x-2 mt-0.5">
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-conceptPrimary/10 text-conceptPrimary font-medium capitalize">
              Style: {visualStyle}
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-conceptSecondary/15 text-conceptText font-medium capitalize">
              Level: {explanationLevel}
            </span>
          </div>
        </div>
      </div>

      {/* Playback Transport Controls */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onPrevScene}
          disabled={!hasPrev}
          className="p-2 rounded-full hover:bg-conceptBg disabled:opacity-30 disabled:hover:bg-transparent text-conceptText transition-all"
          title="Previous Scene"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        <button
          onClick={onTogglePlay}
          className="w-10 h-10 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white flex items-center justify-center shadow-md transition-all active:scale-95"
          title={isPlaying ? 'Pause Narration & Animation' : 'Play Narration & Animation'}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>

        <button
          onClick={onNextScene}
          disabled={!hasNext}
          className="p-2 rounded-full hover:bg-conceptBg disabled:opacity-30 disabled:hover:bg-transparent text-conceptText transition-all"
          title="Next Scene"
        >
          <SkipForward className="w-4 h-4" />
        </button>

        <button
          onClick={onReset}
          className="p-2 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all ml-1"
          title="Restart Concept Animation"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Volume & Utility Actions */}
      <div className="flex items-center space-x-3">
        {/* Volume Slider */}
        <div className="hidden sm:flex items-center space-x-1.5 bg-conceptBg px-2.5 py-1.5 rounded-full">
          <button
            onClick={() => onVolumeChange(volume === 0 ? 1 : 0)}
            className="text-conceptText-muted hover:text-conceptText"
          >
            {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-16 h-1 accent-conceptPrimary bg-gray-200 rounded-lg cursor-pointer"
          />
        </div>

        {/* Style & Level Button */}
        <button
          onClick={onOpenStyleModal}
          className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-conceptBg hover:bg-conceptAccent/20 text-xs font-semibold text-conceptText transition-all"
          title="Change 3D Style or Explanation Level"
        >
          <Palette className="w-3.5 h-3.5 text-conceptPrimary" />
          <span>Style</span>
        </button>

        {/* Quiz Button */}
        <button
          onClick={onOpenQuizModal}
          className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-conceptSuccess/10 hover:bg-conceptSuccess/20 text-xs font-semibold text-conceptSuccess transition-all"
          title="Take Knowledge Check Quiz"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Quiz</span>
        </button>

        {/* Share Button */}
        <button
          onClick={onOpenShareModal}
          className="p-2 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
          title="Share Concept Link"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
