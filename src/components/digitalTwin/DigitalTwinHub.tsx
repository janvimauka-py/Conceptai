import React, { useRef } from 'react';
import { TwinEnvironmentId } from '../../types/digitalTwin';
import { DigitalTwinHero3D } from './DigitalTwinHero3D';
import {
  ArrowRight,
  Rocket,
  ShieldAlert,
  Landmark,
  Globe,
  Droplets,
  Sprout,
  Anchor,
  TrainFront,
  Plane,
  CarFront,
  Server,
  Factory,
  Building2,
  Hospital,
  GraduationCap,
  Zap,
  Sparkles,
  Leaf,
} from 'lucide-react';

interface DigitalTwinHubProps {
  onSelectEnvironment: (env: TwinEnvironmentId) => void;
}

interface TwinCardSpec {
  id: TwinEnvironmentId;
  title: string;
  description: string;
  image?: string;
  customArt?: 'smart_city' | 'hospital_facility';
  icon: React.ReactNode;
  iconBg: string;
  buttonGradient: string;
}

const SmartCityCardArt: React.FC = () => (
  <svg
    viewBox="0 0 400 225"
    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient id="citySky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="55%" stopColor="#1E3A8A" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
      <linearGradient id="glassTower" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7DD3FC" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
    <rect width="400" height="225" fill="url(#citySky)" />
    <circle cx="330" cy="52" r="28" fill="#38BDF8" opacity="0.25" />
    <circle cx="330" cy="52" r="18" fill="#BAE6FD" opacity="0.55" />
    {/* Skyline Skyscrapers */}
    <rect x="28" y="95" width="38" height="110" rx="3" fill="#1E293B" />
    <rect x="74" y="65" width="46" height="140" rx="4" fill="url(#glassTower)" opacity="0.9" />
    <rect x="130" y="40" width="52" height="165" rx="4" fill="#38BDF8" opacity="0.85" />
    <rect x="154" y="18" width="4" height="24" fill="#E0F2FE" />
    <circle cx="156" cy="18" r="3" fill="#FDE047" />
    <rect x="192" y="75" width="42" height="130" rx="4" fill="#3B82F6" />
    <rect x="242" y="55" width="48" height="150" rx="4" fill="url(#glassTower)" />
    <rect x="300" y="92" width="44" height="113" rx="4" fill="#334155" />
    <rect x="352" y="112" width="32" height="93" rx="3" fill="#1E40AF" />
    {/* Solar Park & Flyover Metro */}
    <rect x="0" y="192" width="400" height="33" fill="#0F172A" />
    <path d="M 0 176 Q 200 156 400 176 L 400 184 Q 200 164 0 184 Z" fill="#22D3EE" opacity="0.85" />
    <rect x="85" y="170" width="54" height="7" rx="3.5" fill="#FFFFFF" />
    <rect x="260" y="169" width="22" height="5" rx="2" fill="#FDE047" />
    <ellipse cx="50" cy="204" rx="28" ry="8" fill="#10B981" opacity="0.8" />
    <ellipse cx="340" cy="206" rx="34" ry="8" fill="#10B981" opacity="0.8" />
  </svg>
);

const HospitalCardArt: React.FC = () => (
  <svg
    viewBox="0 0 400 225"
    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient id="hospSky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="50%" stopColor="#0E7490" />
        <stop offset="100%" stopColor="#1E40AF" />
      </linearGradient>
    </defs>
    <rect width="400" height="225" fill="url(#hospSky)" />
    {/* Green Campus Lawn */}
    <rect x="0" y="185" width="400" height="40" fill="#065F46" />
    <rect x="0" y="192" width="400" height="18" fill="#334155" />
    {/* Multi-Storey Hospital Building */}
    <rect x="64" y="88" width="84" height="102" rx="4" fill="#E2E8F0" />
    <rect x="144" y="54" width="114" height="136" rx="6" fill="#FFFFFF" />
    <rect x="254" y="88" width="84" height="102" rx="4" fill="#E2E8F0" />
    {/* Glazed Windows */}
    <rect x="156" y="72" width="90" height="18" rx="2" fill="#38BDF8" opacity="0.8" />
    <rect x="156" y="100" width="90" height="18" rx="2" fill="#38BDF8" opacity="0.8" />
    <rect x="156" y="128" width="90" height="18" rx="2" fill="#38BDF8" opacity="0.8" />
    {/* Red Medical Cross & Helipad */}
    <rect x="193" y="28" width="14" height="26" rx="2" fill="#EF4444" />
    <rect x="187" y="34" width="26" height="14" rx="2" fill="#EF4444" />
    <ellipse cx="106" cy="88" rx="22" ry="5" fill="#FACC15" />
    {/* Ambulance in Bay */}
    <rect x="274" y="170" width="44" height="18" rx="4" fill="#FFFFFF" />
    <rect x="286" y="173" width="12" height="5" fill="#EF4444" />
    <circle cx="284" cy="189" r="5" fill="#0F172A" />
    <circle cx="308" cy="189" r="5" fill="#0F172A" />
  </svg>
);

// EXACT 14 DIGITAL TWINS (12 Preserved + Smart City Twin + Hospital Twin)
const FOURTEEN_DIGITAL_TWINS: TwinCardSpec[] = [
  {
    id: 'space_mission',
    title: 'Space Mission Twin',
    description: 'Explore black holes, solar systems, stations & space disasters!',
    image: '/images/twins/space_mission.jpg',
    icon: <Rocket className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-violet-500 to-indigo-600',
    buttonGradient: 'from-[#6366F1] to-[#8B5CF6]',
  },
  {
    id: 'disaster_management',
    title: 'Disaster Management Twin',
    description: 'Be prepared for cyclones, earthquakes, floods & rescue ops!',
    image: '/images/twins/disaster_management.jpg',
    icon: <ShieldAlert className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    buttonGradient: 'from-[#10B981] to-[#059669]',
  },
  {
    id: 'infrastructure_bridge',
    title: 'Infrastructure Bridge Twin',
    description: 'Build, inspect & maintain smart suspension mountain bridges!',
    image: '/images/twins/infrastructure_bridge.jpg',
    icon: <Landmark className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-sky-500 to-blue-600',
    buttonGradient: 'from-[#3B82F6] to-[#2563EB]',
  },
  {
    id: 'earth_climate',
    title: 'Earth and Climate Twin',
    description: 'Zoom into atmospheric layers, ozone hole & climate systems!',
    image: '/images/twins/earth_climate.jpg',
    icon: <Globe className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-emerald-500 to-cyan-600',
    buttonGradient: 'from-[#10B981] to-[#0D9488]',
  },
  {
    id: 'water_management',
    title: 'Water Management Twin',
    description: 'Manage dams, 9-stage treatment plants & rainwater harvesting!',
    image: '/images/twins/water_management.jpg',
    icon: <Droplets className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-cyan-500 to-blue-600',
    buttonGradient: 'from-[#0EA5E9] to-[#2563EB]',
  },
  {
    id: 'smart_agriculture',
    title: 'Smart Agriculture Twin',
    description: 'Grow smarter in an Indian village farm with AI & IoT sensors!',
    image: '/images/twins/smart_agriculture.jpg',
    icon: <Sprout className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-lime-500 to-emerald-600',
    buttonGradient: 'from-[#22C55E] to-[#16A34A]',
  },
  {
    id: 'ocean_port',
    title: 'Ocean Port Twin',
    description: 'Explore modern seaports, gantry cranes, ships & ocean trade!',
    image: '/images/twins/ocean_port.jpg',
    icon: <Anchor className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-indigo-500 to-purple-600',
    buttonGradient: 'from-[#6366F1] to-[#7C3AED]',
  },
  {
    id: 'railway_network',
    title: 'Railway Network Twin',
    description: 'Plan, control & explore smart tracks, signals & electric trains!',
    image: '/images/twins/railway_network.jpg',
    icon: <TrainFront className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    buttonGradient: 'from-[#3B82F6] to-[#4F46E5]',
  },
  {
    id: 'airport_hub',
    title: 'Airport Hub Twin',
    description: 'Experience smart runways, ATC towers, planes & baggage hubs!',
    image: '/images/twins/airport_hub.jpg',
    icon: <Plane className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-violet-500 to-fuchsia-600',
    buttonGradient: 'from-[#6366F1] to-[#8B5CF6]',
  },
  {
    id: 'automotive_ev',
    title: 'Automotive EV Twin',
    description: 'Inspect electric cars with exploded views & 800V fast chargers!',
    image: '/images/twins/automotive_ev.jpg',
    icon: <CarFront className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    buttonGradient: 'from-[#10B981] to-[#059669]',
  },
  {
    id: 'data_center',
    title: 'Data Centre Twin',
    description: 'Power the digital world with server racks, cooling & data flows!',
    image: '/images/twins/data_center.jpg',
    icon: <Server className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-cyan-500 to-blue-600',
    buttonGradient: 'from-[#0EA5E9] to-[#2563EB]',
  },
  {
    id: 'smart_factory',
    title: 'Smart Factory Twin',
    description: 'Automate production lines with robotic arms & CNC systems!',
    image: '/images/twins/smart_factory.jpg',
    icon: <Factory className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-emerald-500 to-green-600',
    buttonGradient: 'from-[#10B981] to-[#16A34A]',
  },
  {
    id: 'smart_city',
    title: 'Smart City Twin',
    description: 'Skyscrapers, metro, flyovers, solar grids, traffic & sensors!',
    customArt: 'smart_city',
    icon: <Building2 className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-500',
    buttonGradient: 'from-[#2563EB] to-[#06B6D4]',
  },
  {
    id: 'hospital_facility',
    title: 'Hospital Twin',
    description: 'Multi-storey ER, ICU, MRI, oxygen lines & backup generators!',
    customArt: 'hospital_facility',
    icon: <Hospital className="w-4 h-4 text-white" />,
    iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600',
    buttonGradient: 'from-[#E11D48] to-[#7C3AED]',
  },
];

export const DigitalTwinHub: React.FC<DigitalTwinHubProps> = ({ onSelectEnvironment }) => {
  const cardsGridRef = useRef<HTMLDivElement>(null);

  const handleStartExploring = () => {
    cardsGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6 pb-14 animate-fade-in">
      {/* HERO SECTION: DIGITAL TWIN UNIVERSE */}
      <section className="relative rounded-3xl overflow-hidden shadow-[0_18px_48px_-12px_rgba(37,99,235,0.22)] border border-white/90 min-h-[280px] md:min-h-[340px] flex items-center">
        <img
          src="/images/twins/hero_smart_city.jpg"
          alt="Futuristic Smart City and 3D Earth Digital Twin Universe"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#EEF3FF]/95 via-[#E8EFFE]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E293B]/20 via-transparent to-transparent" />

        <div className="hidden md:block absolute inset-0">
          <DigitalTwinHero3D />
        </div>

        <div className="relative z-10 w-full p-6 md:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-blue-200/70 shadow-xs text-[11px] font-extrabold text-blue-700">
              <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
              <span>Interactive 3D Engineering &amp; Science Universe</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-[42px] font-black tracking-tight text-[#1E293B] leading-[1.1]">
              DIGITAL TWIN UNIVERSE
            </h1>

            <p className="text-sm md:text-[15px] text-slate-700 font-medium leading-relaxed max-w-lg">
              Explore real-world systems in immersive 3D worlds, understand how they work, and
              discover how to make them better.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                onClick={handleStartExploring}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-[#22D3EE] via-[#3B82F6] to-[#8B5CF6] hover:brightness-105 text-white text-sm font-extrabold shadow-lg shadow-blue-500/30 transition-all hover:scale-[1.02] inline-flex items-center space-x-2"
              >
                <span>Start Exploring</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="hidden xl:flex flex-col items-center justify-end self-end mb-2">
            <div className="px-4 py-2 rounded-2xl bg-slate-900/55 backdrop-blur-md border border-white/30 text-white text-xs font-bold flex items-center gap-2 shadow-lg">
              <span>A Smarter, Safer &amp; Greener Tomorrow</span>
              <Leaf className="w-4 h-4 text-emerald-400" />
            </div>
          </div>

          {/* Compact Information Panel: 14 Digital Twins */}
          <div className="lg:w-60 shrink-0 rounded-2xl bg-slate-900/45 backdrop-blur-xl border border-white/35 p-4 text-white shadow-xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-sky-400/25 border border-sky-300/40 flex items-center justify-center shrink-0">
                <Globe className="w-4 h-4 text-sky-200" />
              </div>
              <div>
                <p className="text-xs font-extrabold leading-tight">14 Digital Twins</p>
                <p className="text-[10px] text-sky-100/80">Real-world 3D systems</p>
              </div>
            </div>

            <div className="h-px bg-white/15" />

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-purple-400/25 border border-purple-300/40 flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4 text-purple-200" />
              </div>
              <div>
                <p className="text-xs font-extrabold leading-tight">Learn Anywhere</p>
                <p className="text-[10px] text-purple-100/80">Interactive 3D labs</p>
              </div>
            </div>

            <div className="h-px bg-white/15" />

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-amber-400/25 border border-amber-300/40 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-amber-200" />
              </div>
              <div>
                <p className="text-xs font-extrabold leading-tight">Build a Better World</p>
                <p className="text-[10px] text-amber-100/80">Simulate &amp; solve crises</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 14 DIGITAL TWIN CARDS */}
      <section ref={cardsGridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {FOURTEEN_DIGITAL_TWINS.map((card) => (
          <div
            key={card.id}
            onClick={() => onSelectEnvironment(card.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectEnvironment(card.id);
              }
            }}
            className="group relative h-[215px] rounded-2xl overflow-hidden shadow-[0_10px_28px_-6px_rgba(30,41,59,0.22)] hover:shadow-[0_18px_38px_-6px_rgba(37,99,235,0.35)] border border-white/80 cursor-pointer transition-all duration-300 hover:-translate-y-1 bg-slate-900"
          >
            {card.customArt === 'smart_city' && <SmartCityCardArt />}
            {card.customArt === 'hospital_facility' && <HospitalCardArt />}
            {card.image && (
              <img
                src={card.image}
                alt={card.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/30 to-slate-950/75 group-hover:from-slate-950/75 group-hover:to-slate-950/65 transition-colors" />

            <div className="relative z-10 h-full p-4 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-7 h-7 rounded-xl ${card.iconBg} flex items-center justify-center shadow-md shrink-0`}
                  >
                    {card.icon}
                  </div>
                  <h3 className="text-[15px] font-extrabold text-white tracking-tight leading-snug drop-shadow-xs">
                    {card.title}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-100/95 font-medium leading-snug line-clamp-2 drop-shadow-xs pr-2">
                  {card.description}
                </p>
              </div>

              <div className="flex justify-end">
                <span
                  className={`px-3.5 py-1.5 rounded-full bg-gradient-to-r ${card.buttonGradient} text-white text-xs font-extrabold shadow-md inline-flex items-center space-x-1.5 group-hover:scale-105 transition-transform`}
                >
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
