import React, { useEffect, useState } from 'react';
import { Storyboard } from '../../types/storyboard';
import { X, Check, RefreshCw, Edit3 } from 'lucide-react';

interface ConfirmStepsModalProps {
  isOpen: boolean;
  onClose: () => void;
  storyboard: Storyboard;
  onConfirm: (editedStoryboard: Storyboard) => void;
  onRegenerate: () => void;
}

export const ConfirmStepsModal: React.FC<ConfirmStepsModalProps> = ({
  isOpen,
  onClose,
  storyboard,
  onConfirm,
  onRegenerate,
}) => {
  const [editedScenes, setEditedScenes] = useState(storyboard.scenes);

  useEffect(() => {
    setEditedScenes(storyboard.scenes);
  }, [storyboard]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleUpdateDescription = (index: number, newText: string) => {
    const updated = [...editedScenes];
    updated[index].narrationText = newText;
    setEditedScenes(updated);
  };

  const handleUpdateTitle = (index: number, newTitle: string) => {
    const updated = [...editedScenes];
    updated[index].title = newTitle;
    setEditedScenes(updated);
  };

  const handleConfirmAndRender = () => {
    onConfirm({ ...storyboard, scenes: editedScenes });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-conceptText/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-card-lg shadow-xl w-full max-w-2xl overflow-hidden border border-white/60 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-conceptPrimary/10 text-conceptPrimary">
              Step 1 of 2: AI Storyboard Verification
            </span>
            <h3 className="text-lg font-bold text-conceptText mt-1">Review & Confirm 3D Scenes</h3>
            <p className="text-xs text-conceptText-muted">
              {storyboard.conceptTitle} ({editedScenes.length} 3D Scenes Planned)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scene List Editor */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {editedScenes.map((scene, idx) => (
            <div
              key={scene.sceneIndex ?? idx}
              className="p-4 bg-conceptBg rounded-card border border-gray-200/80 hover:border-conceptPrimary/40 transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-conceptPrimary text-white text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={scene.title}
                    onChange={(e) => handleUpdateTitle(idx, e.target.value)}
                    className="font-bold text-sm text-conceptText bg-transparent border-b border-transparent hover:border-conceptPrimary/30 focus:border-conceptPrimary outline-none px-1 py-0.5 transition-all"
                  />
                </div>
                <span className="text-xs text-conceptText-muted font-mono">
                  {scene.durationSeconds}s • {scene.camera.type}
                </span>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-conceptText-muted uppercase flex items-center space-x-1 mb-1">
                  <Edit3 className="w-3 h-3 text-conceptPrimary" />
                  <span>Narration & Visual Focus</span>
                </label>
                <textarea
                  rows={2}
                  value={scene.narrationText}
                  onChange={(e) => handleUpdateDescription(idx, e.target.value)}
                  className="w-full text-xs text-conceptText bg-white p-2.5 rounded-xl border border-gray-200 focus:border-conceptPrimary focus:ring-1 focus:ring-conceptPrimary outline-none transition-all resize-none"
                />
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {scene.objects.map((obj) => (
                  <span
                    key={obj.id}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-white text-conceptText-muted border border-gray-200"
                  >
                    {obj.label} ({obj.assetType})
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onRegenerate}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-full bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all"
          >
            <RefreshCw className="w-4 h-4 text-conceptPrimary" />
            <span>Regenerate Storyboard</span>
          </button>

          <button
            onClick={handleConfirmAndRender}
            className="flex items-center space-x-2 px-6 py-2.5 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all active:scale-95"
          >
            <Check className="w-4 h-4" />
            <span>Looks Good, Render 3D</span>
          </button>
        </div>
      </div>
    </div>
  );
};
