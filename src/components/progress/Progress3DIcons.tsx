import React from 'react';

export const CalendarClock3DIcon: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_8px_14px_rgba(37,99,235,0.28)]">
    <defs>
      <linearGradient id="calBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#EFF6FF" />
        <stop offset="100%" stopColor="#BFDBFE" />
      </linearGradient>
      <linearGradient id="calTop" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#3B82F6" />
      </linearGradient>
    </defs>
    <rect x="10" y="16" width="52" height="50" rx="11" fill="url(#calBody)" stroke="#2563EB" strokeWidth="3.5" />
    <path d="M10 27 C10 20 14 16 21 16 L51 16 C58 16 62 20 62 27 L62 32 L10 32 Z" fill="url(#calTop)" />
    <rect x="22" y="10" width="6" height="12" rx="3" fill="#1D4ED8" />
    <rect x="44" y="10" width="6" height="12" rx="3" fill="#1D4ED8" />
    <rect x="20" y="38" width="8" height="7" rx="2" fill="#3B82F6" />
    <rect x="32" y="38" width="8" height="7" rx="2" fill="#3B82F6" />
    <rect x="44" y="38" width="8" height="7" rx="2" fill="#3B82F6" />
    <rect x="20" y="49" width="8" height="7" rx="2" fill="#60A5FA" />
    <rect x="32" y="49" width="8" height="7" rx="2" fill="#60A5FA" />
    <circle cx="56" cy="54" r="14" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="3" />
    <path d="M56 47 L56 54 L61 57" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ClipboardCheck3DIcon: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_8px_14px_rgba(37,99,235,0.28)]">
    <defs>
      <linearGradient id="clipGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
    <rect x="17" y="14" width="46" height="56" rx="10" fill="url(#clipGrad)" />
    <rect x="22" y="21" width="36" height="44" rx="6" fill="#EFF6FF" />
    <rect x="28" y="8" width="24" height="12" rx="5" fill="#1E40AF" stroke="#93C5FD" strokeWidth="2" />
    <path d="M27 33 L31 37 L37 30" fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="40" y="32" width="13" height="4" rx="2" fill="#60A5FA" />
    <path d="M27 45 L31 49 L37 42" fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="40" y="44" width="13" height="4" rx="2" fill="#60A5FA" />
    <rect x="28" y="55" width="25" height="4" rx="2" fill="#93C5FD" />
  </svg>
);

export const GreenCheck3DIcon: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_10px_16px_rgba(16,185,129,0.34)]">
    <defs>
      <radialGradient id="greenSphere" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#4ADE80" />
        <stop offset="65%" stopColor="#10B981" />
        <stop offset="100%" stopColor="#059669" />
      </radialGradient>
    </defs>
    <circle cx="40" cy="40" r="28" fill="url(#greenSphere)" />
    <path
      d="M27 41 L36 50 L54 31"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="6.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const RedCross3DIcon: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_10px_16px_rgba(239,68,68,0.34)]">
    <defs>
      <radialGradient id="redSphere" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FCA5A5" />
        <stop offset="50%" stopColor="#EF4444" />
        <stop offset="100%" stopColor="#DC2626" />
      </radialGradient>
    </defs>
    <circle cx="40" cy="40" r="28" fill="url(#redSphere)" />
    <path
      d="M29 29 L51 51 M51 29 L29 51"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
  </svg>
);

export const TargetDart3DIcon: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_8px_14px_rgba(37,99,235,0.28)]">
    <circle cx="38" cy="42" r="26" fill="#2563EB" />
    <circle cx="38" cy="42" r="18" fill="#EFF6FF" />
    <circle cx="38" cy="42" r="11" fill="#3B82F6" />
    <circle cx="38" cy="42" r="5" fill="#1E3A8A" />
    <path d="M40 40 L63 17" stroke="#1E3A8A" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M56 16 L66 14 L64 24 Z" fill="#3B82F6" />
  </svg>
);

export const StackedBooks3DIcon: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_8px_14px_rgba(37,99,235,0.28)]">
    <path d="M12 48 L48 38 L68 48 L32 60 Z" fill="#1D4ED8" />
    <path d="M12 48 L32 60 L32 68 L12 56 Z" fill="#1E40AF" />
    <path d="M32 60 L68 48 L68 56 L32 68 Z" fill="#BFDBFE" />
    <path d="M16 32 L50 22 L68 32 L34 44 Z" fill="#3B82F6" />
    <path d="M16 32 L34 44 L34 52 L16 40 Z" fill="#2563EB" />
    <path d="M34 44 L68 32 L68 40 L34 52 Z" fill="#EFF6FF" />
  </svg>
);

export const InsightsChart3DIcon: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_8px_14px_rgba(37,99,235,0.28)]">
    <rect x="14" y="48" width="11" height="18" rx="3" fill="#60A5FA" />
    <rect x="30" y="38" width="11" height="28" rx="3" fill="#3B82F6" />
    <rect x="46" y="28" width="11" height="38" rx="3" fill="#2563EB" />
    <path
      d="M14 40 Q34 36 58 14"
      fill="none"
      stroke="#1D4ED8"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path d="M48 13 L61 12 L59 25" fill="none" stroke="#1D4ED8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TrophyCup3DIcon: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_8px_14px_rgba(37,99,235,0.28)]">
    <defs>
      <linearGradient id="cupGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#60A5FA" />
        <stop offset="50%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#1E40AF" />
      </linearGradient>
    </defs>
    <path d="M22 20 C11 20 11 38 24 40" fill="none" stroke="#2563EB" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M58 20 C69 20 69 38 56 40" fill="none" stroke="#2563EB" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M22 14 L58 14 L54 38 C52 48 28 48 26 38 Z" fill="url(#cupGrad)" />
    <rect x="36" y="46" width="8" height="14" rx="2" fill="#1D4ED8" />
    <rect x="24" y="59" width="32" height="8" rx="4" fill="#1E3A8A" />
  </svg>
);

export const LaptopReport3DIcon: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_8px_14px_rgba(37,99,235,0.28)]">
    <rect x="14" y="16" width="52" height="36" rx="6" fill="#2563EB" />
    <rect x="19" y="21" width="42" height="26" rx="3" fill="#EFF6FF" />
    <rect x="26" y="34" width="6" height="10" rx="1.5" fill="#60A5FA" />
    <rect x="36" y="29" width="6" height="15" rx="1.5" fill="#3B82F6" />
    <rect x="46" y="25" width="6" height="19" rx="1.5" fill="#1D4ED8" />
    <path d="M8 54 L72 54 L66 63 L14 63 Z" fill="#1E40AF" />
  </svg>
);

export const MedalAward3DIcon: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_8px_14px_rgba(37,99,235,0.28)]">
    <path d="M28 46 L22 70 L32 64 L38 70 L40 46 Z" fill="#1D4ED8" />
    <path d="M52 46 L58 70 L48 64 L42 70 L40 46 Z" fill="#3B82F6" />
    <circle cx="40" cy="32" r="21" fill="#2563EB" />
    <circle cx="40" cy="32" r="15.5" fill="#EFF6FF" stroke="#60A5FA" strokeWidth="2.5" />
    <path
      d="M40 21 L43 27.5 L50 28.5 L45 33.5 L46.2 40.5 L40 37.2 L33.8 40.5 L35 33.5 L30 28.5 L37 27.5 Z"
      fill="#2563EB"
    />
  </svg>
);
