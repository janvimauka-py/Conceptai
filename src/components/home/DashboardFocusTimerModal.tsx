import React, { useState } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Timer,
  Coffee,
  Volume2,
  VolumeX,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import {
  TimerMode,
  FocusTimerStats,
  formatTimerDisplay,
} from './dashboardStorage';

interface DashboardFocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: TimerMode;
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  sessionGoal: string;
  soundEnabled: boolean;
  stats: FocusTimerStats;
  onSelectMode: (mode: TimerMode, customMinutes?: number) => void;
  onToggleRunning: () => void;
  onReset: () => void;
  onChangeGoal: (goal: string) => void;
  onToggleSound: () => void;
}

const PRESETS: Array<{ id: TimerMode; label: string; minutes: number }> = [
  { id: 'focus', label: 'Deep Focus (25m)', minutes: 25 },
  { id: 'sprint', label: 'Quick Sprint (15m)', minutes: 15 },
  { id: 'short_break', label: 'Short Break (5m)', minutes: 5 },
  { id: 'long_break', label: 'Long Break (15m)', minutes: 15 },
];

export const DashboardFocusTimerModal: React.FC<DashboardFocusTimerModalProps> = ({
  isOpen,
  onClose,
  mode,
  secondsLeft,
  totalSeconds,
  isRunning,
  sessionGoal,
  soundEnabled,
  stats,
  onSelectMode,
  onToggleRunning,
  onReset,
  onChangeGoal,
  onToggleSound,
}) => {
  const [customMins, setCustomMins] = useState(30);

  if (!isOpen) return null;

  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.min(1, Math.max(0, progress)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/35 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl rounded-[30px] bg-[#F7FAFF]/95 backdrop-blur-2xl border border-white shadow-[0_24px_60px_-12px_rgba(37,99,235,0.28)] overflow-hidden text-[#1E2B4D]">
        <div className="px-6 py-4 bg-white/80 border-b border-blue-100/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#60A5FA] to-[#2563EB] text-white flex items-center justify-center shadow-md shadow-blue-500/25">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#162447]">Study Focus Timer</h2>
              <p className="text-xs text-[#5B6B8C]">Stay consistent with timed deep-work blocks</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onToggleSound}
              title={soundEnabled ? 'Mute completion chime' : 'Unmute completion chime'}
              className="p-2 rounded-xl bg-blue-50/80 hover:bg-blue-100 text-blue-700 transition"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              aria-label="Close Focus Timer"
              className="p-2 rounded-xl bg-blue-50/80 hover:bg-blue-100 text-[#1E2B4D] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {PRESETS.map((preset) => {
              const active = mode === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => onSelectMode(preset.id, preset.minutes)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition border ${
                    active
                      ? 'bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white border-blue-500 shadow-md shadow-blue-500/20'
                      : 'bg-white text-[#5B6B8C] border-blue-100 hover:border-blue-300 hover:text-[#162447]'
                  }`}
                >
                  {preset.id.includes('break') && <Coffee className="w-3 h-3 inline mr-1 -mt-0.5" />}
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            <div className="relative w-52 h-52 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="#E2ECFF"
                  strokeWidth="12"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="url(#timerRingGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient id="timerRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="100%" stopColor="#2563EB" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600">
                  {mode.includes('break') ? 'Break Time' : 'Focus Session'}
                </span>
                <span className="text-4xl font-black text-[#162447] tabular-nums mt-1">
                  {formatTimerDisplay(secondsLeft)}
                </span>
                <span className="text-[11px] text-[#5B6B8C] mt-1">
                  {isRunning ? 'Timer running...' : secondsLeft === 0 ? 'Session complete!' : 'Paused'}
                </span>
              </div>
            </div>
          </div>

          <div>
            <input
              type="text"
              value={sessionGoal}
              onChange={(e) => onChangeGoal(e.target.value)}
              placeholder="What are you focusing on? (e.g., Logic Arena puzzles)"
              className="w-full px-4 py-2.5 rounded-2xl bg-white border border-blue-100 text-xs font-medium text-[#1E2B4D] placeholder-slate-400 focus:outline-none focus:border-blue-400 text-center"
            />
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={onToggleRunning}
              className="px-7 py-3 rounded-2xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:from-[#2563EB] hover:to-[#1D4ED8] text-white font-extrabold text-sm shadow-lg shadow-blue-500/25 flex items-center gap-2 transition active:scale-95"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start Focus'}</span>
            </button>

            <button
              onClick={onReset}
              className="px-4 py-3 rounded-2xl bg-white hover:bg-blue-50 border border-blue-100 text-[#1E2B4D] font-bold text-sm flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-4 h-4 text-blue-600" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white/80 border border-blue-100/80 text-xs">
            <span className="font-bold text-[#5B6B8C]">Custom Minutes:</span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={120}
                value={customMins}
                onChange={(e) => setCustomMins(Math.max(1, Math.min(120, Number(e.target.value) || 1)))}
                className="w-16 px-2 py-1 rounded-xl bg-[#F2F6FF] border border-blue-200 text-center font-bold text-[#162447] focus:outline-none"
              />
              <button
                onClick={() => onSelectMode('custom', customMins)}
                className="px-3 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold transition"
              >
                Set
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-2xl bg-white/80 border border-white flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <div>
                <p className="text-sm font-extrabold text-[#162447]">{stats.completedSessions}</p>
                <p className="text-[11px] text-[#5B6B8C]">Sessions Completed</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/80 border border-white flex items-center gap-2.5">
              <Flame className="w-5 h-5 text-blue-500 shrink-0" />
              <div>
                <p className="text-sm font-extrabold text-[#162447]">{stats.totalMinutes} min</p>
                <p className="text-[11px] text-[#5B6B8C]">Total Focus Time</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
