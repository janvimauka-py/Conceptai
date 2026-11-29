import React, { useEffect } from 'react';
import { VisualStyle, ExplanationLevel } from '../../types/storyboard';
import { X, Check, Palette, Sparkles } from 'lucide-react';

interface StyleAndLevelModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStyle: VisualStyle;
  onSelectStyle: (style: VisualStyle) => void;
  currentLevel: ExplanationLevel;
  onSelectLevel: (level: ExplanationLevel) => void;
}

export const StyleAndLevelModal: React.FC<StyleAndLevelModalProps> = ({
  isOpen,
  onClose,
  currentStyle,
  onSelectStyle,
  currentLevel,
  onSelectLevel,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const styles: Array<{ id: VisualStyle; name: string; desc: string; icon: string }> = [
    {
      id: 'cartoon',
      name: 'Cartoon (Default)',
      desc: 'Soft rounded shaders, vibrant pastel lighting, and friendly beveled shapes.',
      icon: '🎨',
    },
    {
      id: 'minimal',
      name: 'Minimal',
      desc: 'Clean matte clay shaders, crisp silhouettes, and zero visual clutter.',
      icon: '📐',
    },
    {
      id: 'chalkboard',
      name: 'Chalkboard',
      desc: 'Dark lecture slate background with neon-wireframe chalk aesthetic.',
      icon: '📝',
    },
    {
      id: 'realistic',
      name: 'Realistic',
      desc: 'Physically based rendering (PBR) with metallic reflections and specular lighting.',
      icon: '✨',
    },
  ];

  const levels: Array<{ id: ExplanationLevel; name: string; desc: string }> = [
    {
      id: 'simple',
      name: 'Simple (Intuitive)',
      desc: 'High-level metaphors, visual analogies, and straightforward step-by-step logic.',
    },
    {
      id: 'detailed',
      name: 'Detailed (Rigorous)',
      desc: 'In-depth architectural analysis, edge cases, state invariants, and asymptotic analysis.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-conceptText/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-card-lg shadow-xl w-full max-w-lg overflow-hidden border border-white/60">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Palette className="w-5 h-5 text-conceptPrimary" />
            <h3 className="text-base font-bold text-conceptText">Visualization & Explanation Preferences</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Visual Style Selection */}
          <div>
            <label className="text-xs font-bold text-conceptText uppercase tracking-wider block mb-2">
              3D Visual Style
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {styles.map((s) => {
                const isSelected = currentStyle === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => onSelectStyle(s.id)}
                    className={`p-3 rounded-card text-left transition-all border ${
                      isSelected
                        ? 'border-conceptPrimary bg-conceptPrimary/10 shadow-sm ring-1 ring-conceptPrimary'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-base">{s.icon}</span>
                      {isSelected && <Check className="w-4 h-4 text-conceptPrimary" />}
                    </div>
                    <h4 className="font-bold text-xs text-conceptText">{s.name}</h4>
                    <p className="text-[11px] text-conceptText-muted line-clamp-2 mt-0.5">{s.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Explanation Level Selection */}
          <div>
            <label className="text-xs font-bold text-conceptText uppercase tracking-wider block mb-2">
              Explanation Depth
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {levels.map((lvl) => {
                const isSelected = currentLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    onClick={() => onSelectLevel(lvl.id)}
                    className={`p-3 rounded-card text-left transition-all border ${
                      isSelected
                        ? 'border-conceptSecondary bg-conceptSecondary/15 shadow-sm ring-1 ring-conceptSecondary'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-bold text-xs text-conceptText">{lvl.name}</h4>
                      {isSelected && <Check className="w-4 h-4 text-conceptText" />}
                    </div>
                    <p className="text-[11px] text-conceptText-muted line-clamp-2">{lvl.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
