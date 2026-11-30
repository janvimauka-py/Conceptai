import React, { useEffect } from 'react';
import { Sparkles, CheckCircle2, Brain, Box, BarChart3, ArrowRight, X } from 'lucide-react';

interface WelcomePopupModalProps {
  isOpen: boolean;
  displayName: string;
  onClose: () => void;
}

export const WelcomePopupModal: React.FC<WelcomePopupModalProps> = ({
  isOpen,
  displayName,
  onClose,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm animate-fade-in"
    >
      <div className="relative bg-white rounded-3xl shadow-2xl border border-white w-full max-w-md overflow-hidden">
        <div className="bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] p-6 text-white relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close welcome popup"
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-3 shadow-inner">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h2 id="welcome-popup-title" className="text-xl font-extrabold tracking-tight">
            Welcome to ConceptAI, {displayName}!
          </h2>
          <p className="text-xs text-blue-100 mt-1">
            Your account has been created and your private learning workspace is ready.
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-blue-50/70 border border-blue-100">
              <Brain className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <div className="text-xs text-slate-700">
                <span className="font-bold text-slate-900">17 Logic Arena Worlds</span> — solve 3D
                puzzles and track your streaks &amp; scores automatically.
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100">
              <Box className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
              <div className="text-xs text-slate-700">
                <span className="font-bold text-slate-900">14 Digital Twin 3D Labs</span> — explore
                real-world engineering simulations.
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <BarChart3 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              <div className="text-xs text-slate-700">
                <span className="font-bold text-slate-900">Auto-Saved Progress</span> — every
                search, puzzle, simulation, and preference stays saved to your account.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Registration complete — your session stays active across refreshes.</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white text-sm font-bold shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 hover:opacity-95 transition-all"
          >
            <span>Start Exploring ConceptAI</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
