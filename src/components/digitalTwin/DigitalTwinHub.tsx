import React, { useState, useMemo } from 'react';
import {
  TwinEnvironmentId,
  EnvironmentGroupId,
  EnvironmentMetadata,
  CustomWorldSpec,
} from '../../types/digitalTwin';
import { ENVIRONMENTS_CATALOG } from '../../services/simulationEngines/environmentsCatalog';
import { WorldExplorerGlobe } from './globe/WorldExplorerGlobe';
import { WorldCreatorModal } from './creator/WorldCreatorModal';
import {
  Search,
  Sparkles,
  ArrowRight,
  Sliders,
  Layers,
  Wand2,
  Compass,
  Bookmark,
  Clock,
  ThumbsUp,
  Building2,
  Factory,
  Server,
  Plane,
  Train,
  Anchor,
  Sun,
  Droplets,
  Globe2,
  Rocket,
  Activity,
  GraduationCap,
  Pickaxe,
  Car,
  Sprout,
  Cross,
} from 'lucide-react';

interface DigitalTwinHubProps {
  onSelectEnvironment: (env: TwinEnvironmentId) => void;
  onLaunchCustomWorld?: (world: CustomWorldSpec) => void;
}

export const DigitalTwinHub: React.FC<DigitalTwinHubProps> = ({
  onSelectEnvironment,
  onLaunchCustomWorld,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<EnvironmentGroupId>('all');
  const [creatorModalOpen, setCreatorModalOpen] = useState(false);
  const [savedSimulations, setSavedSimulations] = useState<TwinEnvironmentId[]>([
    'smart_city',
    'renewable_energy',
    'space_mission',
  ]);

  const groupTabs: Array<{ id: EnvironmentGroupId; label: string; count: number }> = [
    { id: 'all', label: 'All Universes', count: 16 },
    { id: 'urban', label: 'Urban Systems', count: 2 },
    { id: 'industry', label: 'Industry & Tech', count: 4 },
    { id: 'transportation', label: 'Transportation', count: 3 },
    { id: 'energy', label: 'Environment & Energy', count: 4 },
    { id: 'advanced', label: 'Advanced Infra', count: 3 },
  ];

  // Filtered list based on search and group tabs
  const filteredEnvironments = useMemo(() => {
    return ENVIRONMENTS_CATALOG.filter((env) => {
      const matchesGroup = selectedGroup === 'all' || env.group === selectedGroup;
      const matchesSearch =
        env.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        env.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        env.geographicLocation.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        env.keyComponents.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesGroup && matchesSearch;
    });
  }, [selectedGroup, searchQuery]);

  // Featured environments
  const featuredEnvironments = useMemo(() => {
    return ENVIRONMENTS_CATALOG.filter((e) => e.featured);
  }, []);

  // Icon mapping helper
  const renderIcon = (name: string, color: string) => {
    const props = { className: 'w-6 h-6', style: { color } };
    switch (name) {
      case 'Building2': return <Building2 {...props} />;
      case 'Factory': return <Factory {...props} />;
      case 'Server': return <Server {...props} />;
      case 'GraduationCap': return <GraduationCap {...props} />;
      case 'Pickaxe': return <Pickaxe {...props} />;
      case 'Car': return <Car {...props} />;
      case 'Plane': return <Plane {...props} />;
      case 'Train': return <Train {...props} />;
      case 'Anchor': return <Anchor {...props} />;
      case 'Sprout': return <Sprout {...props} />;
      case 'Sun': return <Sun {...props} />;
      case 'Droplets': return <Droplets {...props} />;
      case 'Globe2': return <Globe2 {...props} />;
      case 'Cross': return <Cross {...props} />;
      case 'Activity': return <Activity {...props} />;
      case 'Rocket': return <Rocket {...props} />;
      default: return <Layers {...props} />;
    }
  };

  const toggleSave = (e: React.MouseEvent, id: TwinEnvironmentId) => {
    e.stopPropagation();
    setSavedSimulations((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-10 pb-16 animate-fade-in">
      {/* 1. HERO BANNER: Welcome to the World Simulation Universe */}
      <div className="relative rounded-card-xl bg-gradient-to-br from-white via-[#FAFBFD] to-softLavender/40 p-6 md:p-12 shadow-soft-xl border border-white/80 overflow-hidden gradient-mesh">
        {/* Floating background glowing orbs */}
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-electricBlue/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-10 w-80 h-80 bg-aquaCyan/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-electricBlue/10 text-electricBlue text-xs font-black tracking-wide border border-electricBlue/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>World Simulation Universe</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-aquaCyan/10 text-aquaCyan-hover text-xs font-bold border border-aquaCyan/25">
              16 Engineering Twins
            </span>
            <span className="px-3 py-1 rounded-full bg-vibrantViolet/10 text-vibrantViolet text-xs font-bold border border-vibrantViolet/25">
              7 Control Modes
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-conceptText tracking-tight leading-tight">
            WELCOME TO THE <br />
            <span className="bg-gradient-to-r from-electricBlue via-vibrantViolet to-aquaCyan bg-clip-text text-transparent">
              WORLD SIMULATION UNIVERSE
            </span>
          </h1>

          <p className="text-base md:text-xl font-bold text-conceptText/80">
            Explore real-world systems. Experiment with possibilities. Understand how the world works.
          </p>

          <p className="text-xs md:text-sm text-conceptText-muted max-w-2xl leading-relaxed">
            Step into 16 physics-grounded engineering digital twins across Urban Grids, Industry 4.0, Global Transit, Clean Energy, and Space Operations.
            Test hypotheses with What-If simulations, inject stress failures, and solve certified missions.
          </p>

          {/* Action Row: Create Your Own World CTA */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setCreatorModalOpen(true)}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-vibrantViolet to-electricBlue text-white text-xs md:text-sm font-extrabold flex items-center space-x-2 shadow-glow-violet hover:scale-105 active:scale-95 transition-all"
            >
              <Wand2 className="w-4 h-4" />
              <span>Create Your Own World</span>
            </button>

            <div className="text-xs text-conceptText-muted font-medium flex items-center space-x-1">
              <span>Type any prompt • AI generates procedural 3D world</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. WORLD EXPLORER: 3D Interactive Earth Globe */}
      <WorldExplorerGlobe onSelectEnvironment={onSelectEnvironment} />

      {/* 3. FEATURED SIMULATIONS SPOTLIGHT */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-electricBlue" />
            <h2 className="text-xl md:text-2xl font-black text-conceptText">Featured Flagship Simulations</h2>
          </div>
          <span className="text-xs font-bold text-conceptText-muted">High-Fidelity 3D Physics</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredEnvironments.map((env) => (
            <div
              key={env.id}
              onClick={() => onSelectEnvironment(env.id)}
              className="group glass-panel rounded-card-lg p-5 border border-white/80 hover:border-electricBlue/50 shadow-soft hover:shadow-soft-xl transition-all cursor-pointer flex flex-col justify-between space-y-4 relative overflow-hidden"
            >
              {/* Accent colored top glow strip */}
              <div
                className="absolute top-0 left-0 right-0 h-1.5 transition-all group-hover:h-2"
                style={{ backgroundColor: env.accentColor }}
              />

              <div className="space-y-3">
                <div className="flex items-center justify-between pt-1">
                  <div
                    className="p-3 rounded-2xl shadow-xs"
                    style={{ backgroundColor: `${env.accentColor}15` }}
                  >
                    {renderIcon(env.previewIcon, env.accentColor)}
                  </div>
                  <button
                    onClick={(e) => toggleSave(e, env.id)}
                    className="p-2 rounded-xl hover:bg-black/5 text-conceptText-muted transition-all"
                    title={savedSimulations.includes(env.id) ? 'Saved' : 'Save Simulation'}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${
                        savedSimulations.includes(env.id) ? 'fill-coralOrange text-coralOrange' : ''
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{
                      color: env.accentColor,
                      backgroundColor: `${env.accentColor}15`,
                    }}
                  >
                    {env.groupLabel}
                  </span>
                  <h3 className="text-base font-black text-conceptText mt-1.5 group-hover:text-electricBlue transition-colors">
                    {env.name}
                  </h3>
                  <p className="text-xs text-conceptText-muted line-clamp-2 mt-1">
                    {env.tagline}
                  </p>
                </div>

                <div className="text-[11px] font-mono text-conceptText-muted bg-conceptBg/80 p-2 rounded-xl">
                  📍 {env.geographicLocation.name}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs font-bold" style={{ color: env.accentColor }}>
                <span>{env.experimentsCount} Experiments</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. EXPLORE ALL 16 DIGITAL TWIN ENVIRONMENTS */}
      <div className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-black text-conceptText">
              Explore All 16 Digital Twin Environments
            </h2>
            <p className="text-xs text-conceptText-muted">
              Organized across 5 specialized engineering disciplines. Filter by category or search below.
            </p>
          </div>

          {/* Search Input Bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-conceptText-muted absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search environments, sensors, locations..."
              className="w-full pl-9 pr-4 py-2.5 rounded-2xl glass-panel-subtle text-xs font-medium text-conceptText placeholder-conceptText-muted border border-gray-200 outline-none focus:border-electricBlue transition-all shadow-xs"
            />
          </div>
        </div>

        {/* Category Group Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {groupTabs.map((g) => {
            const isActive = selectedGroup === g.id;
            return (
              <button
                key={g.id}
                onClick={() => setSelectedGroup(g.id)}
                className={`flex items-center space-x-1.5 px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-electricBlue text-white shadow-glow-primary scale-105'
                    : 'glass-panel text-conceptText-muted hover:text-conceptText hover:bg-white'
                }`}
              >
                <span>{g.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-conceptText-muted'
                  }`}
                >
                  {g.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 16 Environments Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredEnvironments.map((env) => (
            <div
              key={env.id}
              onClick={() => onSelectEnvironment(env.id)}
              className="group glass-panel rounded-card-lg p-5 border border-white/80 hover:border-electricBlue/50 shadow-soft hover:shadow-soft-xl transition-all cursor-pointer flex flex-col justify-between space-y-4 relative overflow-hidden"
            >
              {/* Accent colored top accent strip */}
              <div
                className="absolute top-0 left-0 right-0 h-1.5 transition-all group-hover:h-2.5"
                style={{ backgroundColor: env.accentColor }}
              />

              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <div
                    className="p-3 rounded-2xl transition-transform group-hover:scale-110 shadow-xs"
                    style={{ backgroundColor: `${env.accentColor}18` }}
                  >
                    {renderIcon(env.previewIcon, env.accentColor)}
                  </div>
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                    style={{
                      color: env.accentColor,
                      backgroundColor: `${env.accentColor}15`,
                    }}
                  >
                    {env.groupLabel}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-conceptText group-hover:text-electricBlue transition-colors">
                    {env.name}
                  </h3>
                  <p className="text-xs text-conceptText-muted mt-1 line-clamp-2 leading-relaxed">
                    {env.shortDescription}
                  </p>
                </div>

                {/* Subsystem tags */}
                <div className="flex flex-wrap gap-1">
                  {env.keyComponents.slice(0, 3).map((comp, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-conceptBg border border-gray-100 text-[10px] font-medium text-conceptText-muted"
                    >
                      {comp}
                    </span>
                  ))}
                </div>

                {/* Geographic Label */}
                <div className="text-[11px] font-mono text-conceptText-muted bg-conceptBg/60 p-2 rounded-xl flex items-center justify-between">
                  <span>📍 {env.geographicLocation.name.split(' ')[0]}</span>
                  <span className="text-conceptText font-bold">{env.experimentsCount} Labs</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectEnvironment(env.id)}
                className="w-full py-2.5 rounded-xl font-bold text-xs text-white shadow-soft flex items-center justify-center space-x-2 transition-all hover:brightness-110 active:scale-95"
                style={{
                  background: `linear-gradient(135deg, ${env.accentColor}, #3978E8)`,
                }}
              >
                <span>Explore Simulation</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          ))}
        </div>

        {filteredEnvironments.length === 0 && (
          <div className="p-12 text-center rounded-2xl glass-panel space-y-2">
            <Search className="w-8 h-8 text-conceptText-muted mx-auto" />
            <h4 className="font-bold text-sm text-conceptText">No matching simulation environments found</h4>
            <p className="text-xs text-conceptText-muted">Try clearing your search query or choosing another category.</p>
          </div>
        )}
      </div>

      {/* World Creator Modal Popup */}
      <WorldCreatorModal
        isOpen={creatorModalOpen}
        onClose={() => setCreatorModalOpen(false)}
        onLaunchWorld={(world) => {
          if (onLaunchCustomWorld) onLaunchCustomWorld(world);
          else onSelectEnvironment('smart_city');
        }}
      />
    </div>
  );
};
