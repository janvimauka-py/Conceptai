import React from 'react';

export const Lightbulb3DIcon: React.FC<{ className?: string }> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="bulbGlow" cx="42%" cy="35%" r="60%">
        <stop offset="0%" stopColor="#93C5FD" />
        <stop offset="55%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </radialGradient>
      <linearGradient id="bulbBase" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#60A5FA" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
      <filter id="bulbShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#3B82F6" floodOpacity="0.28" />
      </filter>
    </defs>

    {/* Warm golden rays */}
    <path d="M60 10V20" stroke="#FBBF24" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M27 24L34 31" stroke="#FBBF24" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M93 24L86 31" stroke="#FBBF24" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M16 54H26" stroke="#FCD34D" strokeWidth="4" strokeLinecap="round" />
    <path d="M94 54H104" stroke="#FCD34D" strokeWidth="4" strokeLinecap="round" />
    <path d="M25 80L33 73" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M95 80L87 73" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" />

    {/* Bulb glass body */}
    <g filter="url(#bulbShadow)">
      <path
        d="M60 24C43.4 24 30 37.2 30 53.5C30 63.8 35.4 72.7 43.3 77.9C45.3 79.2 46.5 81.4 46.8 83.8L47.3 88H72.7L73.2 83.8C73.5 81.4 74.7 79.2 76.7 77.9C84.6 72.7 90 63.8 90 53.5C90 37.2 76.6 24 60 24Z"
        fill="url(#bulbGlow)"
      />
      {/* Specular highlight */}
      <ellipse
        cx="48"
        cy="43"
        rx="8"
        ry="13"
        transform="rotate(-24 48 43)"
        fill="white"
        fillOpacity="0.38"
      />
      {/* Inner filament */}
      <path
        d="M52 62C52 57 55.5 54 60 54C64.5 54 68 57 68 62"
        stroke="#E0F2FE"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M55 77V64M65 77V64" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" />
      {/* Screw base */}
      <rect x="47" y="88" width="26" height="6" rx="3" fill="url(#bulbBase)" />
      <rect x="49" y="95" width="22" height="5.5" rx="2.75" fill="#1E40AF" />
      <path d="M54 102C54 104.5 56.7 106.5 60 106.5C63.3 106.5 66 104.5 66 102H54Z" fill="#1E3A8A" />
    </g>
  </svg>
);

export const GradCapBooks3D: React.FC<{ className?: string }> = ({ className = 'w-28 h-24' }) => (
  <svg viewBox="0 0 160 128" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="bookBlue1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#93C5FD" />
        <stop offset="100%" stopColor="#3B82F6" />
      </linearGradient>
      <linearGradient id="bookBlue2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#818CF8" />
        <stop offset="100%" stopColor="#4F46E5" />
      </linearGradient>
      <linearGradient id="capGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B5B9D" />
        <stop offset="100%" stopColor="#1E2B4D" />
      </linearGradient>
      <filter id="capShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#1E3A8A" floodOpacity="0.22" />
      </filter>
    </defs>

    {/* Decorative stars */}
    <path d="M22 46L24.5 51.5L30 54L24.5 56.5L22 62L19.5 56.5L14 54L19.5 51.5L22 46Z" fill="#FBBF24" />
    <path d="M138 40L140 44.5L144.5 46.5L140 48.5L138 53L136 48.5L131.5 46.5L136 44.5L138 40Z" fill="#60A5FA" />
    <circle cx="146" cy="64" r="3" fill="#93C5FD" />

    <g filter="url(#capShadow)">
      {/* Bottom Book */}
      <path d="M36 94L114 88L128 97L50 105L36 94Z" fill="url(#bookBlue2)" />
      <path d="M36 94V106L50 116V105L36 94Z" fill="#4338CA" />
      <path d="M50 105L128 97V108L50 116V105Z" fill="#E0E7FF" />
      <path d="M54 108L123 101" stroke="#A5B4FC" strokeWidth="1.5" strokeLinecap="round" />

      {/* Top Book */}
      <path d="M40 76L112 71L124 80L52 86L40 76Z" fill="url(#bookBlue1)" />
      <path d="M40 76V88L52 97V86L40 76Z" fill="#2563EB" />
      <path d="M52 86L124 80V90L52 97V86Z" fill="#F8FAFC" />
      <path d="M56 89L119 83.5" stroke="#BFDBFE" strokeWidth="1.5" strokeLinecap="round" />

      {/* Graduation Cap */}
      <path d="M55 56V70C55 74 67 78 81 78C95 78 107 74 107 70V56H55Z" fill="#1E3A5F" />
      <path d="M34 49L81 31L128 49L81 66L34 49Z" fill="url(#capGrad)" />
      <path d="M34 49L81 66L128 49L81 63L34 49Z" fill="#0F172A" fillOpacity="0.22" />
      <circle cx="81" cy="49" r="3.5" fill="#FBBF24" />
      {/* Tassel */}
      <path d="M81 49L108 58V76" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M104 76H112L110.5 85H105.5L104 76Z" fill="#FBBF24" />
    </g>
  </svg>
);

export const WriteNotes3DIcon: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 140 130" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="padBlue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#60A5FA" />
        <stop offset="100%" stopColor="#2563EB" />
      </linearGradient>
      <linearGradient id="pencilBlue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#93C5FD" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
      <filter id="padShadow" x="-18%" y="-18%" width="140%" height="140%">
        <feDropShadow dx="0" dy="10" stdDeviation="7" floodColor="#3B82F6" floodOpacity="0.22" />
      </filter>
    </defs>

    {/* Sparkle accent rays on bottom-left */}
    <path d="M16 74L25 78" stroke="#60A5FA" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M14 88L24 87" stroke="#93C5FD" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M20 100L28 94" stroke="#60A5FA" strokeWidth="3.5" strokeLinecap="round" />

    <g filter="url(#padShadow)">
      {/* Notepad Outer Frame */}
      <g transform="rotate(-7 68 68)">
        <rect x="30" y="24" width="68" height="82" rx="14" fill="url(#padBlue)" />
        <rect x="37" y="33" width="54" height="66" rx="8" fill="#F8FBFF" />
        {/* Spiral rings */}
        {[40, 52, 64, 76, 88].map((x) => (
          <g key={x}>
            <rect x={x - 3} y="15" width="6" height="14" rx="3" fill="#1D4ED8" />
            <circle cx={x} cy="29" r="2.2" fill="#93C5FD" />
          </g>
        ))}
        {/* Ruled note lines */}
        <rect x="45" y="45" width="36" height="5" rx="2.5" fill="#93C5FD" />
        <rect x="45" y="57" width="38" height="5" rx="2.5" fill="#BFDBFE" />
        <rect x="45" y="69" width="32" height="5" rx="2.5" fill="#93C5FD" />
        <rect x="45" y="81" width="24" height="5" rx="2.5" fill="#BFDBFE" />
      </g>

      {/* Glossy 3D Pencil */}
      <g transform="rotate(34 100 66)">
        <rect x="93" y="34" width="15" height="52" rx="4" fill="url(#pencilBlue)" />
        <rect x="93" y="34" width="15" height="9" rx="3" fill="#60A5FA" />
        <rect x="96" y="37" width="4" height="44" rx="2" fill="white" fillOpacity="0.28" />
        <path d="M93 86L100.5 101L108 86H93Z" fill="#DBEAFE" />
        <path d="M98.5 97L100.5 101L102.5 97H98.5Z" fill="#1E3A8A" />
      </g>
    </g>
  </svg>
);

export const UploadNotes3DIcon: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 140 130" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cloudGrad" x1="25%" y1="15%" x2="80%" y2="95%">
        <stop offset="0%" stopColor="#93C5FD" />
        <stop offset="55%" stopColor="#60A5FA" />
        <stop offset="100%" stopColor="#3B82F6" />
      </linearGradient>
      <filter id="cloudShadow" x="-18%" y="-18%" width="140%" height="145%">
        <feDropShadow dx="0" dy="12" stdDeviation="8" floodColor="#3B82F6" floodOpacity="0.26" />
      </filter>
    </defs>

    <g filter="url(#cloudShadow)">
      <path
        d="M40 96H102C115.255 96 126 85.255 126 72C126 59.89 117.026 49.876 105.35 48.234C101.66 32.63 87.64 21 70.9 21C52.14 21 36.8 35.58 35.58 54.02C24.53 56.18 16 65.91 16 77.6C16 87.76 24.24 96 34.4 96H40Z"
        fill="url(#cloudGrad)"
      />
      {/* Top glossy cloud rim */}
      <ellipse cx="64" cy="40" rx="22" ry="11" fill="white" fillOpacity="0.25" />
      {/* White Up Arrow */}
      <path
        d="M70 46L51 66H63V89C63 91.2 64.8 93 67 93H73C75.2 93 77 91.2 77 89V66H89L70 46Z"
        fill="white"
      />
    </g>
  </svg>
);

export const FocusTimer3DIcon: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 140 130" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="watchRim" x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stopColor="#60A5FA" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
      <radialGradient id="watchFace" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DBEAFE" />
      </radialGradient>
      <filter id="watchShadow" x="-18%" y="-18%" width="140%" height="145%">
        <feDropShadow dx="0" dy="10" stdDeviation="7" floodColor="#2563EB" floodOpacity="0.24" />
      </filter>
    </defs>

    <g filter="url(#watchShadow)">
      {/* Top Crown & Side Button */}
      <rect x="63" y="13" width="14" height="9" rx="3" fill="#2563EB" />
      <rect x="58" y="8" width="24" height="7" rx="3.5" fill="#60A5FA" />
      <rect x="103" y="29" width="9" height="14" rx="3.5" transform="rotate(38 103 29)" fill="#3B82F6" />

      {/* Outer Rim */}
      <circle cx="70" cy="68" r="44" fill="url(#watchRim)" />
      {/* Inner Face */}
      <circle cx="70" cy="68" r="35" fill="url(#watchFace)" />

      {/* Tick marks */}
      <line x1="70" y1="38" x2="70" y2="43" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
      <line x1="70" y1="93" x2="70" y2="98" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
      <line x1="40" y1="68" x2="45" y2="68" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
      <line x1="95" y1="68" x2="100" y2="68" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />

      {/* Clock hands */}
      <path d="M70 68L57 52" stroke="#2563EB" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M70 68L82 47" stroke="#3B82F6" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="70" cy="68" r="5" fill="#1D4ED8" />
      <circle cx="70" cy="68" r="2" fill="#E0F2FE" />
    </g>
  </svg>
);
