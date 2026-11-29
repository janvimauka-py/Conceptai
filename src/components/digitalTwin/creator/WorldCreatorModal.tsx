import React, { useState } from 'react';
import { Sparkles, Wand2, X, ArrowRight, Loader2, Info, Layers, Sliders, CheckCircle2 } from 'lucide-react';
import { CustomWorldSpec } from '../../../types/digitalTwin';

interface WorldCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchWorld: (world: CustomWorldSpec) => void;
}

export const WorldCreatorModal: React.FC<WorldCreatorModalProps> = ({
  isOpen,
  onClose,
  onLaunchWorld,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedWorld, setGeneratedWorld] = useState<CustomWorldSpec | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const samplePrompts = [
    'Create an automated robotic warehouse with sorting conveyors',
    'Create a renewable offshore wind and solar microgrid plant',
    'Create a smart university campus with solar transport',
    'Create a modern smart hospital with emergency ICU triage',
    'Create an autonomous lunar base with oxygen generation',
  ];

  const handleGenerate = async (customPrompt?: string) => {
    const text = customPrompt || prompt;
    if (!text || text.trim().length < 3) return;

    setIsGenerating(true);
    setError(null);

    try {
      const res = await fetch('http://localhost:3001/api/create-world', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text }),
      });

      if (!res.ok) {
        throw new Error('Failed to generate procedural digital twin. Please retry.');
      }

      const data = await res.json();
      setGeneratedWorld(data.world);
    } catch (err: any) {
      setError(err.message || 'Generation error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deepNavy/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl rounded-card-xl glass-panel p-6 md:p-8 shadow-soft-xl border border-white/80 space-y-5 text-conceptText max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-conceptText-muted hover:text-conceptText hover:bg-black/5 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-vibrantViolet/10 text-vibrantViolet text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Digital Twin Creator</span>
          </div>
          <h2 className="text-2xl font-black text-conceptText">Create Your Own Simulation World</h2>
          <p className="text-xs text-conceptText-muted">
            Describe any engineering facility, urban layout, or scientific ecosystem. Our procedural engine will synthesize an interactive 3D digital twin.
          </p>
        </div>

        {/* Quick Sample Prompts */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-conceptText-muted">
            Try a sample concept:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setPrompt(p);
                  handleGenerate(p);
                }}
                className="px-2.5 py-1 rounded-lg bg-conceptBg hover:bg-electricBlue/10 hover:text-electricBlue border border-gray-200/80 text-[11px] font-medium transition-all text-left"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <div className="space-y-2">
          <div className="relative flex items-center bg-white rounded-2xl border-2 border-electricBlue/30 focus-within:border-electricBlue transition-all p-1.5 shadow-sm">
            <Wand2 className="w-5 h-5 text-vibrantViolet ml-2.5 flex-shrink-0" />
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Create a smart hospital with trauma triage and oxygen pipelines..."
              className="w-full px-3 py-2 text-xs md:text-sm text-conceptText placeholder-conceptText-muted outline-none bg-transparent"
              disabled={isGenerating}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleGenerate();
              }}
            />
            <button
              onClick={() => handleGenerate()}
              disabled={isGenerating || !prompt.trim()}
              className="px-4 py-2 rounded-xl bg-electricBlue hover:bg-electricBlue-hover disabled:opacity-50 text-white text-xs font-bold flex items-center space-x-1.5 transition-all shadow-glow-primary"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <span>Generate</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
          {error && <p className="text-xs text-conceptDanger font-medium">{error}</p>}
        </div>

        {/* Generated World Preview Box */}
        {generatedWorld && (
          <div className="p-4 rounded-2xl bg-white border border-gray-200/80 space-y-3 animate-fade-in shadow-soft">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-mintGreen/20 text-mintGreen-hover">
                Synthesized Digital Twin
              </span>
              <span className="text-xs font-mono font-bold text-conceptText-muted">
                Layout: {generatedWorld.layoutType}
              </span>
            </div>

            <div>
              <h3 className="text-base font-extrabold text-conceptText">{generatedWorld.theme}</h3>
              <p className="text-xs text-conceptText-muted italic">"{generatedWorld.prompt}"</p>
            </div>

            {/* Configured Sensors */}
            <div>
              <span className="text-[10px] uppercase font-bold text-conceptText-muted block mb-1">
                Synthesized Telemetry Probes:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {generatedWorld.activeSensors.map((s, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-lg bg-conceptBg border border-gray-200 text-conceptText text-[11px] font-medium"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Launch Action */}
            <div className="pt-2 flex items-center justify-between border-t border-gray-100">
              <div className="text-[10px] text-conceptText-muted flex items-center space-x-1">
                <Info className="w-3.5 h-3.5 text-aquaCyan" />
                <span>Procedural 3D scene configured with 7 simulation modes.</span>
              </div>
              <button
                onClick={() => {
                  onLaunchWorld(generatedWorld);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-electricBlue to-aquaCyan text-white text-xs font-bold flex items-center space-x-1.5 shadow-glow-primary transition-all hover:scale-105"
              >
                <span>Launch in 3D Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Disclaimer / Notice */}
        <div className="p-3 rounded-xl bg-conceptBg/80 border border-gray-200/60 text-[11px] text-conceptText-muted flex items-start space-x-2">
          <Info className="w-4 h-4 text-electricBlue flex-shrink-0 mt-0.5" />
          <p>
            <strong>Engineering Notice:</strong> AI-configured procedural simulation scenes are illustrative engineering models designed for educational experimentation. They do not replace certified safety simulations.
          </p>
        </div>
      </div>
    </div>
  );
};
