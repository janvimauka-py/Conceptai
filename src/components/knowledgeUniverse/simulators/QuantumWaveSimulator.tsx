import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Atom, Sparkles, Info } from 'lucide-react';

export const QuantumWaveSimulator: React.FC = () => {
  const [wavelengthNm, setWavelengthNm] = useState<number>(550); // Green light ~550nm
  const [slitSeparationUm, setSlitSeparationUm] = useState<number>(20); // 20 um
  const [screenDistanceM, setScreenDistanceM] = useState<number>(1.2); // 1.2 m
  const [mode, setMode] = useState<'wave' | 'particle'>('wave');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [showTheory, setShowTheory] = useState<boolean>(false);
  const [photonHits, setPhotonHits] = useState<Array<{ y: number; time: number }>>([]);

  // Calculate fringe spacing: y = (lambda * D) / d
  const lambda = wavelengthNm * 1e-9;
  const d = slitSeparationUm * 1e-6;
  const D = screenDistanceM;
  const fringeSpacingMm = ((lambda * D) / d) * 1000;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Particle hit generator
  useEffect(() => {
    if (mode !== 'particle' || !isPlaying) return;

    const interval = setInterval(() => {
      // Rejection sampling based on double-slit probability distribution I(theta) = cos^2(pi*d*sin(theta)/lambda)
      for (let attempt = 0; attempt < 5; attempt++) {
        const randY = (Math.random() - 0.5) * 160; // range -80 to +80 mm on screen
        const phase = (Math.PI * (d * 1000) * randY) / ((lambda * 1e3) * (D * 1000));
        const prob = Math.cos(phase) * Math.cos(phase);
        if (Math.random() < prob) {
          setPhotonHits((prev) => {
            const next = [...prev, { y: randY, time: Date.now() }];
            return next.slice(-400); // keep max 400 points
          });
          break;
        }
      }
    }, 40);

    return () => clearInterval(interval);
  }, [mode, isPlaying, d, lambda, D]);

  // Main rendering loop
  useEffect(() => {
    let animId: number;
    let time = 0;

    const render = () => {
      if (isPlaying) {
        time += 0.05;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;

          // Background
          ctx.fillStyle = '#080c18';
          ctx.fillRect(0, 0, w, h);

          const slitX = 140;
          const screenX = w - 100;
          const slit1Y = h / 2 - 25;
          const slit2Y = h / 2 + 25;

          // Draw Barrier with 2 slits
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(slitX - 5, 0, 10, slit1Y - 10);
          ctx.fillRect(slitX - 5, slit1Y + 10, 10, slit2Y - slit1Y - 20);
          ctx.fillRect(slitX - 5, slit2Y + 10, 10, h - (slit2Y + 10));

          // Draw Slit labels
          ctx.fillStyle = '#64748B';
          ctx.font = '10px sans-serif';
          ctx.fillText('Slit A', slitX - 45, slit1Y + 4);
          ctx.fillText('Slit B', slitX - 45, slit2Y + 4);

          // Draw Detector Screen
          ctx.fillStyle = '#334155';
          ctx.fillRect(screenX, 20, 8, h - 40);
          ctx.fillStyle = '#94A3B8';
          ctx.fillText('Detector Screen', screenX - 25, 14);

          if (mode === 'wave') {
            // Wavefronts emitting from slits
            const waveColor = wavelengthNm < 490 ? 'rgba(59, 130, 246, ' : wavelengthNm < 570 ? 'rgba(34, 197, 94, ' : 'rgba(239, 68, 68, ';
            const maxR = screenX - slitX;
            const waveSpacing = 16;

            for (let r = (time * 8) % waveSpacing; r < maxR; r += waveSpacing) {
              const alpha = Math.max(0.05, 0.45 * (1 - r / maxR));

              // Slit 1 wavefront
              ctx.strokeStyle = `${waveColor}${alpha})`;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.arc(slitX, slit1Y, r, -Math.PI / 2.3, Math.PI / 2.3);
              ctx.stroke();

              // Slit 2 wavefront
              ctx.beginPath();
              ctx.arc(slitX, slit2Y, r, -Math.PI / 2.3, Math.PI / 2.3);
              ctx.stroke();
            }

            // Draw continuous intensity interference pattern on the right
            const graphX = screenX + 14;
            const graphW = w - graphX - 10;
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(graphX, 20, graphW, h - 40);

            ctx.beginPath();
            ctx.strokeStyle = wavelengthNm < 490 ? '#3B82F6' : wavelengthNm < 570 ? '#22C55E' : '#EF4444';
            ctx.lineWidth = 2;

            for (let y = 20; y <= h - 20; y++) {
              const dy = y - h / 2;
              const phase = (Math.PI * (d * 1000) * (dy * 0.4)) / ((lambda * 1e3) * (D * 1000));
              const intensity = Math.cos(phase) * Math.cos(phase);
              const xPos = graphX + intensity * (graphW - 10);

              if (y === 20) ctx.moveTo(xPos, y);
              else ctx.lineTo(xPos, y);
            }
            ctx.stroke();

            // Label
            ctx.fillStyle = '#94A3B8';
            ctx.font = '10px sans-serif';
            ctx.fillText('Intensity |ψ|²', graphX + 5, h - 10);
          } else {
            // Particle hit mode: draw individual photon hit dots on screen
            photonHits.forEach((hit) => {
              const screenY = h / 2 + hit.y * 1.5;
              if (screenY >= 20 && screenY <= h - 20) {
                ctx.fillStyle = wavelengthNm < 490 ? '#60A5FA' : wavelengthNm < 570 ? '#4ADE80' : '#F87171';
                ctx.beginPath();
                ctx.arc(screenX + 4, screenY, 2, 0, Math.PI * 2);
                ctx.fill();
              }
            });

            ctx.fillStyle = '#94A3B8';
            ctx.font = '11px sans-serif';
            ctx.fillText(`Photon Hits: ${photonHits.length}`, screenX + 15, h / 2);
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, mode, wavelengthNm, photonHits, d, lambda, D]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 text-white shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
              <Atom className="w-5 h-5" />
            </span>
            <h3 className="text-xl font-bold bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Quantum Wave-Particle Interference Simulator
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Young’s Double-Slit Experiment: Probability Amplitude |ψ(x)|² & Photon Buildup
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode toggle */}
          <div className="bg-slate-800 p-1 rounded-xl flex items-center border border-slate-700 text-xs">
            <button
              onClick={() => setMode('wave')}
              className={`px-3 py-1 rounded-lg transition-all ${
                mode === 'wave' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Wavefronts
            </button>
            <button
              onClick={() => setMode('particle')}
              className={`px-3 py-1 rounded-lg transition-all ${
                mode === 'particle' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Single Photons
            </button>
          </div>

          <button
            onClick={() => setShowTheory(!showTheory)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
          >
            <Info className="w-3.5 h-3.5 text-emerald-400" />
            {showTheory ? 'Hide' : 'Theory'}
          </button>
        </div>
      </div>

      {showTheory && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/40 text-xs text-slate-300 leading-relaxed space-y-2">
          <p>
            <strong className="text-emerald-300">The Central Mystery of Quantum Mechanics:</strong> In Richard Feynman’s words, the double-slit experiment contains the only mystery of quantum mechanics. Even when light or electrons are fired <em>one particle at a time</em>, each particle seemingly travels through <strong>both slits at once as a wave of probability amplitudes</strong>, interfering with itself to form the alternating bright and dark fringe pattern.
          </p>
          <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 font-mono text-emerald-200">
            Fringe Spacing: y = (λ · D) / d | Intensity: I(θ) ∝ |ψ₁ + ψ₂|² = 4 I₀ cos²(π · d · sinθ / λ)
          </div>
        </div>
      )}

      {/* Canvas Viewport */}
      <div className="relative rounded-xl overflow-hidden border border-slate-800 mb-6 bg-black">
        <canvas ref={canvasRef} width={800} height={240} className="w-full h-[240px] block" />
      </div>

      {/* Numerical Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3">
          <div className="text-xs text-slate-400">Wavelength (λ)</div>
          <div className="text-xl font-bold font-mono text-emerald-300 mt-0.5">
            {wavelengthNm} nm
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            {wavelengthNm < 490 ? 'Blue Light' : wavelengthNm < 570 ? 'Green Light' : 'Red Light'}
          </div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3">
          <div className="text-xs text-slate-400">Slit Separation (d)</div>
          <div className="text-xl font-bold font-mono text-cyan-300 mt-0.5">
            {slitSeparationUm} μm
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Distance between centers</div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3">
          <div className="text-xs text-slate-400">Screen Distance (D)</div>
          <div className="text-xl font-bold font-mono text-purple-300 mt-0.5">
            {screenDistanceM.toFixed(1)} m
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Distance to detector</div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3">
          <div className="text-xs text-slate-400">Fringe Width (Δy)</div>
          <div className="text-xl font-bold font-mono text-amber-300 mt-0.5">
            {fringeSpacingMm.toFixed(2)} mm
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Distance between peaks</div>
        </div>
      </div>

      {/* Sliders & Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-800/40 border border-slate-800 rounded-xl p-4">
        <div>
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-slate-300">Wavelength (λ):</span>
            <span className="font-mono text-emerald-400">{wavelengthNm} nm</span>
          </div>
          <input
            type="range"
            min={380}
            max={750}
            step={10}
            value={wavelengthNm}
            onChange={(e) => setWavelengthNm(parseInt(e.target.value, 10))}
            className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
        </div>

        <div>
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-slate-300">Slit Separation (d):</span>
            <span className="font-mono text-cyan-400">{slitSeparationUm} μm</span>
          </div>
          <input
            type="range"
            min={10}
            max={60}
            step={2}
            value={slitSeparationUm}
            onChange={(e) => setSlitSeparationUm(parseInt(e.target.value, 10))}
            className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
        </div>

        <div>
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-slate-300">Screen Distance (D):</span>
            <span className="font-mono text-purple-400">{screenDistanceM.toFixed(1)} m</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={3.0}
            step={0.1}
            value={screenDistanceM}
            onChange={(e) => setScreenDistanceM(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-800">
        <div className="text-xs text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Notice: Wider slit distance d produces closer interference fringe spacing!</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition-colors border border-slate-700"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={() => setPhotonHits([])}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
            title="Clear Photons"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
