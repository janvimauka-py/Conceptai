import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  BookOpen,
  Layers,
  ChevronRight,
  ChevronLeft,
  Cpu,
  Calculator,
  Play,
  RotateCcw,
  Zap,
  Globe,
  Share2,
  Atom,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { ScientificDiscovery } from '../../services/knowledgeUniverse/discoveriesCatalog';

interface DiscoveryDetailModalProps {
  discovery: ScientificDiscovery | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectScientist?: (scientistId: string) => void;
}

export const DiscoveryDetailModal: React.FC<DiscoveryDetailModalProps> = ({
  discovery,
  isOpen,
  onClose,
  onSelectScientist,
}) => {
  const [explanationMode, setExplanationMode] = useState<'simple' | 'deep'>('simple');
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlayingVisual, setIsPlayingVisual] = useState(true);

  // Reset step when discovery changes
  useEffect(() => {
    setCurrentStep(0);
  }, [discovery?.id]);

  if (!isOpen || !discovery) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      {/* Background click */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#070D1E] border border-cyan-500/30 rounded-2xl sm:rounded-3xl shadow-[0_0_50px_rgba(56,189,248,0.2)] overflow-hidden z-10 text-slate-100">
        
        {/* Top Gradient Ribbon */}
        <div className="h-1.5 w-full bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-600" />

        {/* Header Hero */}
        <div className="relative p-6 sm:p-7 bg-gradient-to-b from-[#0F1B36] to-[#070D1E] border-b border-slate-800">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700/80 border border-slate-700 transition"
            aria-label="Close discovery modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-xs font-semibold text-cyan-300 uppercase tracking-wider">
              {discovery.category.replace('_', ' ')}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-xs text-indigo-300 font-mono">
              Year {discovery.year}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-300">
              {discovery.era}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {discovery.title}
          </h2>

          <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-300">
            <span>Primary Pioneer:</span>
            <button
              onClick={() => onSelectScientist && onSelectScientist(discovery.primaryScientistId)}
              className="text-cyan-400 font-semibold hover:underline flex items-center gap-1"
            >
              <span>{discovery.primaryScientistName}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="mt-2.5 text-xs sm:text-sm text-cyan-200/90 italic bg-cyan-950/30 border border-cyan-500/20 p-2.5 rounded-xl">
            "{discovery.tagline}"
          </p>
        </div>

        {/* Content Scrollable Body */}
        <div className="flex-1 p-6 sm:p-7 overflow-y-auto space-y-6 max-h-[64vh] scrollbar-thin scrollbar-thumb-slate-700">
          
          {/* Section 1: Explanation Mode Selector */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Discovery Understanding
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800">
                <button
                  onClick={() => setExplanationMode('simple')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    explanationMode === 'simple'
                      ? 'bg-cyan-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Simple Analogy
                </button>
                <button
                  onClick={() => setExplanationMode('deep')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    explanationMode === 'deep'
                      ? 'bg-cyan-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Deep Scientific Theory
                </button>
              </div>
            </div>

            <div className="text-sm leading-relaxed text-slate-200">
              {explanationMode === 'simple' ? (
                <div className="flex items-start gap-3 bg-cyan-950/20 border border-cyan-500/20 p-4 rounded-xl">
                  <Sparkles className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-cyan-300 block mb-1">Simple Everyday Explanation:</strong>
                    {discovery.simpleExplanation}
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 bg-indigo-950/20 border border-indigo-500/20 p-4 rounded-xl">
                  <Atom className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-indigo-300 block mb-1">Deep Scientific & Mathematical Rigor:</strong>
                    {discovery.detailedScientificExplanation}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 2: Interactive Visual Demonstration */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden">
            <div className="p-3.5 px-5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                <Play className="w-3.5 h-3.5" />
                Interactive Visual Simulation: {discovery.interactiveVisualType.replace(/_/g, ' ')}
              </span>
              <button
                onClick={() => setIsPlayingVisual(!isPlayingVisual)}
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1.5 transition"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isPlayingVisual ? 'Pause' : 'Resume'}</span>
              </button>
            </div>

            {/* Simulation Canvas / Animated SVG */}
            <div className="p-6 flex items-center justify-center bg-black/40 min-h-[200px]">
              <DiscoverySimulationCanvas
                type={discovery.interactiveVisualType}
                isPlaying={isPlayingVisual}
              />
            </div>
          </div>

          {/* Section 3: Historical Context */}
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2">
            <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              Historical Context & Problem Solved
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {discovery.historicalBackground}
            </p>
          </div>

          {/* Section 4: Step-by-Step Mechanism */}
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                How It Works — Step by Step ({currentStep + 1} of {discovery.stepByStepWorking.length})
              </h3>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                  className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentStep(Math.min(discovery.stepByStepWorking.length - 1, currentStep + 1))}
                  disabled={currentStep === discovery.stepByStepWorking.length - 1}
                  className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/20">
              <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1">
                Step {discovery.stepByStepWorking[currentStep].step}: {discovery.stepByStepWorking[currentStep].title}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {discovery.stepByStepWorking[currentStep].description}
              </p>
            </div>

            <div className="flex gap-1.5 pt-1">
              {discovery.stepByStepWorking.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentStep(idx)}
                  className={`h-1.5 flex-1 rounded-full transition-all ${
                    idx === currentStep ? 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]' : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Section 5: Mathematical Formulas */}
          {discovery.relatedEquations && discovery.relatedEquations.length > 0 && (
            <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Calculator className="w-4 h-4 text-cyan-400" />
                Mathematical Formulas Associated
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {discovery.relatedEquations.map((eq, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800">
                    <div className="text-xs font-semibold text-cyan-300 mb-1">{eq.name}</div>
                    <div className="p-2.5 rounded-lg bg-black/60 font-mono text-center text-sm text-cyan-400 border border-cyan-500/20">
                      {eq.latex}
                    </div>
                    <div className="text-xs text-slate-400 mt-2">{eq.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 6: Real-World Applications */}
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              Modern Everyday Applications
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {discovery.realLifeExamples.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/25 flex items-start gap-2.5 text-xs text-slate-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 px-6 bg-[#080E1E] border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>ConceptAI Interactive Science Simulation</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// Specialized SVG Animated Visualizers
// ==========================================
const DiscoverySimulationCanvas: React.FC<{ type: string; isPlaying: boolean }> = ({ type, isPlaying }) => {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setFrame((f) => (f + 1) % 360);
    }, 40);
    return () => clearInterval(interval);
  }, [isPlaying]);

  switch (type) {
    case 'gravity_orbit': {
      const radiusX = 110;
      const radiusY = 60;
      const angle = (frame * Math.PI) / 180;
      const planetX = 160 + radiusX * Math.cos(angle);
      const planetY = 100 + radiusY * Math.sin(angle);
      return (
        <svg viewBox="0 0 320 200" className="w-full max-w-sm h-48 select-none">
          <ellipse cx="160" cy="100" rx={radiusX} ry={radiusY} fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />
          <circle cx="160" cy="100" r="18" fill="url(#sunGlow)" />
          <defs>
            <radialGradient id="sunGlow">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#EA580C" />
            </radialGradient>
          </defs>
          <line x1="160" y1="100" x2={planetX} y2={planetY} stroke="#38BDF8" strokeWidth="1" opacity="0.5" />
          <circle cx={planetX} cy={planetY} r="7" fill="#38BDF8" />
          <text x="160" y="104" textAnchor="middle" fill="#78350F" fontSize="9" fontWeight="bold">Sun</text>
          <text x="160" y="190" textAnchor="middle" fill="#94A3B8" fontSize="10">Newtonian Gravitational Centripetal Orbit</text>
        </svg>
      );
    }

    case 'double_slit': {
      return (
        <svg viewBox="0 0 320 180" className="w-full max-w-sm h-48 select-none">
          <rect x="20" y="20" width="8" height="140" fill="#38BDF8" opacity="0.8" />
          <text x="24" y="15" textAnchor="middle" fill="#38BDF8" fontSize="9">Source</text>
          <rect x="110" y="20" width="8" height="45" fill="#64748B" />
          <rect x="110" y="75" width="8" height="30" fill="#64748B" />
          <rect x="110" y="115" width="8" height="45" fill="#64748B" />
          {/* Wavefronts */}
          <circle cx="114" cy="70" r={((frame * 2) % 120)} fill="none" stroke="#818CF8" strokeWidth="1.5" opacity={(120 - ((frame * 2) % 120)) / 120} />
          <circle cx="114" cy="110" r={((frame * 2) % 120)} fill="none" stroke="#38BDF8" strokeWidth="1.5" opacity={(120 - ((frame * 2) % 120)) / 120} />
          {/* Interference Screen */}
          <rect x="280" y="20" width="6" height="140" fill="#E2E8F0" opacity="0.9" />
          <text x="283" y="15" textAnchor="middle" fill="#94A3B8" fontSize="9">Screen</text>
          <text x="160" y="175" textAnchor="middle" fill="#94A3B8" fontSize="10">Wave Interference Constructive & Destructive Bands</text>
        </svg>
      );
    }

    case 'turing_tape': {
      const offset = (frame % 8) * 4;
      return (
        <svg viewBox="0 0 320 180" className="w-full max-w-sm h-48 select-none">
          <g transform={`translate(${-offset}, 0)`}>
            {['1', '0', '1', '1', '0', 'B', '1', '0', '1', 'B'].map((sym, i) => (
              <g key={i} transform={`translate(${20 + i * 36}, 60)`}>
                <rect width="32" height="32" fill="#1E293B" stroke="#06B6D4" strokeWidth="1.5" rx="4" />
                <text x="16" y="21" textAnchor="middle" fill="#38BDF8" fontSize="14" fontWeight="bold">{sym}</text>
              </g>
            ))}
          </g>
          {/* Read/Write Head */}
          <polygon points="160,110 148,135 172,135" fill="#F59E0B" />
          <rect x="135" y="135" width="50" height="20" fill="#D97706" rx="4" />
          <text x="160" y="149" textAnchor="middle" fill="#0F172A" fontSize="9" fontWeight="bold">STATE q₀</text>
          <text x="160" y="175" textAnchor="middle" fill="#94A3B8" fontSize="10">Universal Turing Machine Infinite Tape & Head</text>
        </svg>
      );
    }

    case 'dna_helix': {
      const points = [];
      for (let i = 0; i < 20; i++) {
        const angle = ((frame * 2 + i * 20) * Math.PI) / 180;
        const x1 = 40 + i * 12;
        const y1 = 90 + 35 * Math.sin(angle);
        const y2 = 90 - 35 * Math.sin(angle);
        points.push({ x: x1, y1, y2, angle });
      }
      return (
        <svg viewBox="0 0 320 180" className="w-full max-w-sm h-48 select-none">
          {points.map((p, i) => (
            <g key={i}>
              <line x1={p.x} y1={p.y1} x2={p.x} y2={p.y2} stroke="#475569" strokeWidth="2" opacity="0.6" />
              <circle cx={p.x} cy={p.y1} r="4" fill="#38BDF8" />
              <circle cx={p.x} cy={p.y2} r="4" fill="#EC4899" />
            </g>
          ))}
          <text x="160" y="175" textAnchor="middle" fill="#94A3B8" fontSize="10">Double Helix Base-Pairing (A-T / G-C)</text>
        </svg>
      );
    }

    default: {
      return (
        <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400">
          <Atom className="w-12 h-12 text-cyan-400 animate-spin" />
          <span className="text-xs text-cyan-300 font-semibold mt-3">Dynamic Conceptual Model</span>
        </div>
      );
    }
  }
};
