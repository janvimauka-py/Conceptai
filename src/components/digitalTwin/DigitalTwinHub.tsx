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
  image: string;
  icon: React.ReactNode;
  iconBg: string;
  buttonGradient: string;
}

const TWELVE_DIGITAL_TWINS: TwinCardSpec[] = [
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
        {/* Realistic Futuristic Smart City + Earth Backdrop */}
        <img
          src="/images/twins/hero_smart_city.jpg"
          alt="Futuristic Smart City and 3D Earth Digital Twin Universe"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Soft Pastel Blue/Lavender Readability Gradient on Left */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#EEF3FF]/95 via-[#E8EFFE]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E293B]/20 via-transparent to-transparent" />

        {/* Real-Time Interactive 3D Floating Earth, Flying Drones & City Lights */}
        <div className="hidden md:block absolute inset-0">
          <DigitalTwinHero3D />
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 w-full p-6 md:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left Hero Copy + CTA */}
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

          {/* Center-Right Floating Glass Motto Badge */}
          <div className="hidden xl:flex flex-col items-center justify-end self-end mb-2">
            <div className="px-4 py-2 rounded-2xl bg-slate-900/55 backdrop-blur-md border border-white/30 text-white text-xs font-bold flex items-center gap-2 shadow-lg">
              <span>A Smarter, Safer &amp; Greener Tomorrow</span>
              <Leaf className="w-4 h-4 text-emerald-400" />
            </div>
          </div>

          {/* Right Compact Information Panel */}
          <div className="lg:w-60 shrink-0 rounded-2xl bg-slate-900/45 backdrop-blur-xl border border-white/35 p-4 text-white shadow-xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-sky-400/25 border border-sky-300/40 flex items-center justify-center shrink-0">
                <Globe className="w-4 h-4 text-sky-200" />
              </div>
              <div>
                <p className="text-xs font-extrabold leading-tight">12+ Digital Twins</p>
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

      {/* 12 DIGITAL TWIN CARDS (4 Columns Desktop, 2 Tablet, 1-2 Mobile) */}
      <section ref={cardsGridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TWELVE_DIGITAL_TWINS.map((card) => (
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
            {/* Realistic 3D Preview Image */}
            <img
              src={card.image}
              alt={card.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Balanced Scrim Overlay for Crisp Readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/30 to-slate-950/75 group-hover:from-slate-950/75 group-hover:to-slate-950/65 transition-colors" />

            {/* Card Foreground Content */}
            <div className="relative z-10 h-full p-4 flex flex-col justify-between">
              {/* Top: Icon + Category Name + Short Description */}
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

              {/* Bottom-Right Working Explore Button */}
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
