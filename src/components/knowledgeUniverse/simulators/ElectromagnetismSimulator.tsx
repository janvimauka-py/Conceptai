import React, { useState, useEffect, useRef } from 'react';
import { Zap, Play, Pause, RotateCcw } from 'lucide-react';

interface Charge {
  id: string;
  x: number;
  y: number;
  q: number; // positive or negative
}

interface MovingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: Array<{ x: number; y: number }>;
}

export const ElectromagnetismSimulator: React.FC = () => {
  const [charges, setCharges] = useState<Charge[]>([
    { id: '1', x: 260, y: 120, q: 1 },
    { id: '2', x: 540, y: 120, q: -1 },
  ]);
  const [magneticFieldB, setMagneticFieldB] = useState<number>(1.5); // Tesla (out of screen)
  const [particleSpeed, setParticleSpeed] = useState<number>(3.0);
  const [activeTab, setActiveTab] = useState<'field_lines' | 'lorentz_deflection'>('field_lines');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [particles, setParticles] = useState<MovingParticle[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Spawn moving test particles for Lorentz cyclotron deflection
  const spawnTestElectron = () => {
    setParticles((prev) => [
      ...prev.slice(-10),
      {
        x: 80,
        y: 120,
        vx: particleSpeed * 25,
        vy: 0,
        trail: [],
      },
    ]);
  };

  useEffect(() => {
    let animId: number;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;

      // Dark background
      ctx.fillStyle = '#080c18';
      ctx.fillRect(0, 0, w, h);

      if (activeTab === 'field_lines') {
        // Draw Electric Field Vector Grid
        const step = 32;
        for (let x = 20; x < w; x += step) {
          for (let y = 20; y < h; y += step) {
            let ex = 0;
            let ey = 0;

            charges.forEach((c) => {
              const dx = x - c.x;
              const dy = y - c.y;
              const distSq = Math.max(16, dx * dx + dy * dy);
              const dist = Math.sqrt(distSq);
              const eMag = (c.q * 1200) / distSq;
              ex += (dx / dist) * eMag;
              ey += (dy / dist) * eMag;
            });

            const totalMag = Math.sqrt(ex * ex + ey * ey);
            if (totalMag > 0.05) {
              const arrowLen = Math.min(14, totalMag * 2.5);
              const angle = Math.atan2(ey, ex);

              ctx.strokeStyle = 'rgba(96, 165, 250, 0.35)';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x + Math.cos(angle) * arrowLen, y + Math.sin(angle) * arrowLen);
              ctx.stroke();
            }
          }
        }

        // Draw Charges
        charges.forEach((c) => {
          ctx.beginPath();
          ctx.arc(c.x, c.y, 16, 0, Math.PI * 2);
          ctx.fillStyle = c.q > 0 ? '#EF4444' : '#3B82F6';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Charge symbol
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(c.q > 0 ? '+' : '−', c.x, c.y);
        });
      } else {
        // Lorentz Force Mode: Magnetic field indicators (dots = B-field coming out of screen)
        ctx.fillStyle = 'rgba(139, 92, 246, 0.15)';
        for (let x = 30; x < w; x += 40) {
          for (let y = 30; y < h; y += 40) {
            ctx.beginPath();
            ctx.arc(x, y, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Draw Cyclotron boundary
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
        ctx.lineWidth = 1;
        ctx.strokeRect(60, 20, w - 120, h - 40);
        ctx.fillStyle = '#A78BFA';
        ctx.font = '11px sans-serif';
        ctx.fillText(`Uniform Magnetic Field B = ${magneticFieldB.toFixed(1)} T (⊙ Out of Page)`, 80, 40);

        // Update & draw particles experiencing Lorentz force F = q(v x B)
        if (isPlaying) {
          setParticles((prev) =>
            prev.map((p) => {
              // dv/dt = (q/m) * (v x B). For electron q = -1, F is perpendicular
              const q_over_m = -0.04;
              const ax = q_over_m * p.vy * magneticFieldB;
              const ay = -q_over_m * p.vx * magneticFieldB;

              const newVx = p.vx + ax;
              const newVy = p.vy + ay;
              const newX = p.x + newVx * 0.05;
              const newY = p.y + newVy * 0.05;

              return {
                x: newX,
                y: newY,
                vx: newVx,
                vy: newVy,
                trail: [...p.trail.slice(-30), { x: newX, y: newY }],
              };
            })
          );
        }

        // Draw Trails
        particles.forEach((p) => {
          if (p.trail.length > 1) {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(6, 182, 212, 0.6)';
            ctx.lineWidth = 2;
            ctx.moveTo(p.trail[0].x, p.trail[0].y);
            p.trail.forEach((pt) => ctx.lineTo(pt.x, pt.y));
            ctx.stroke();
          }

          // Electron particle
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#06B6D4';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [charges, activeTab, isPlaying, particles, magneticFieldB]);

  // Cyclotron radius calculation: r = mv / (qB)
  const cyclotronRadiusEst = (particleSpeed * 28) / Math.max(0.2, magneticFieldB);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 text-white shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/30">
              <Zap className="w-5 h-5" />
            </span>
            <h3 className="text-xl font-bold bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
              Electromagnetism & Lorentz Force Field Visualizer
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Explore Coulomb Electric Field Vectors & Magnetic Cyclotron Deflection (F = q(E + v × B))
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="bg-slate-800 p-1 rounded-xl flex items-center border border-slate-700 text-xs">
          <button
            onClick={() => setActiveTab('field_lines')}
            className={`px-3 py-1 rounded-lg transition-all ${
              activeTab === 'field_lines' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Electric Field Vectors
          </button>
          <button
            onClick={() => setActiveTab('lorentz_deflection')}
            className={`px-3 py-1 rounded-lg transition-all ${
              activeTab === 'lorentz_deflection' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Lorentz Force Deflector
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div className="relative rounded-xl overflow-hidden border border-slate-800 mb-6 bg-black">
        <canvas ref={canvasRef} width={800} height={240} className="w-full h-[240px] block" />
      </div>

      {activeTab === 'field_lines' ? (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-800/40 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-300">
            <span className="font-semibold text-blue-300">Dipole Setup:</span> Electric field lines flow outward from the positive charge (red +) and terminate on the negative charge (blue −).
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setCharges([
                  { id: '1', x: 260, y: 120, q: 1 },
                  { id: '2', x: 540, y: 120, q: -1 },
                ]);
              }}
              className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Dipole
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 bg-slate-800/40 border border-slate-800 rounded-xl p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-slate-300">Magnetic Field Strength (B):</span>
                <span className="font-mono text-purple-400">{magneticFieldB.toFixed(1)} Tesla</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={4.0}
                step={0.1}
                value={magneticFieldB}
                onChange={(e) => setMagneticFieldB(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-400"
              />
            </div>

            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-slate-300">Electron Velocity (v):</span>
                <span className="font-mono text-cyan-400">{particleSpeed.toFixed(1)} × 10⁶ m/s</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={6.0}
                step={0.2}
                value={particleSpeed}
                onChange={(e) => setParticleSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800 text-xs">
            <div className="text-slate-400">
              Cyclotron Radius: <span className="font-mono text-cyan-300 font-bold">{cyclotronRadiusEst.toFixed(0)} px</span> (Higher B-field tighter the circular loop)
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1 transition-colors"
                title={isPlaying ? 'Pause Simulation' : 'Resume Simulation'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={spawnTestElectron}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-slate-950 transition-colors"
              >
                Fire Test Electron
              </button>
              <button
                onClick={() => setParticles([])}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
                title="Clear Trails"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
