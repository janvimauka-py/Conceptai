import React, { useState, useMemo } from 'react';
import {
  TwinEnvironmentId,
  InfrastructureCategoryId,
  CustomWorldSpec,
} from '../../types/digitalTwin';
import { ENVIRONMENTS_CATALOG } from '../../services/simulationEngines/environmentsCatalog';
import {
  INFRASTRUCTURE_CATEGORIES,
  getCategoryForEnvironment,
  HUB_IMPLEMENTATION_STAGE,
} from '../../services/simulationEngines/infrastructureLibrary';
import { WorldExplorerGlobe } from './globe/WorldExplorerGlobe';
import { WorldCreatorModal } from './creator/WorldCreatorModal';
import { DataProvenanceBadge } from '../common/DataProvenanceBadge';
import { Search, ArrowRight, Wand2, Bookmark } from 'lucide-react';

interface DigitalTwinHubProps {
  onSelectEnvironment: (env: TwinEnvironmentId) => void;
  onLaunchCustomWorld?: (world: CustomWorldSpec) => void;
}

export const DigitalTwinHub: React.FC<DigitalTwinHubProps> = ({
  onSelectEnvironment,
  onLaunchCustomWorld,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<InfrastructureCategoryId>('all');
  const [creatorModalOpen, setCreatorModalOpen] = useState(false);
  const [savedSimulations, setSavedSimulations] = useState<TwinEnvironmentId[]>([
    'smart_city',
    'hospital_facility',
    'smart_university',
    'space_mission',
  ]);

  const filteredEnvironments = useMemo(() => {
    return ENVIRONMENTS_CATALOG.filter((env) => {
      const cat = getCategoryForEnvironment(env.id);
      const matchesCat = selectedCategory === 'all' || cat.id === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        env.name.toLowerCase().includes(q) ||
        env.shortDescription.toLowerCase().includes(q) ||
        env.geographicLocation.name.toLowerCase().includes(q) ||
        cat.name.toLowerCase().includes(q) ||
        env.keyComponents.some((c) => c.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const toggleSave = (e: React.MouseEvent, id: TwinEnvironmentId) => {
    e.stopPropagation();
    setSavedSimulations((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-8 pb-14 animate-fade-in">
      {/* Studio Hero Header */}
      <div className="glass-panel rounded-card-lg p-6 md:p-8 border border-slate-200/80 shadow-soft">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="px-2.5 py-0.5 rounded bg-studioPrimary/10 text-studioPrimary">
                Global Human-Centered Digital Twin Engineering Lab
              </span>
              <span className="px-2.5 py-0.5 rounded bg-studioSecondary/15 text-conceptSecondary-dark">
                12 Infrastructure Categories • {ENVIRONMENTS_CATALOG.length} Regional Hubs
              </span>
            </div>
            <h1 className="text-2xl md:text-4xl font-extrabold text-studioText tracking-tight">
              Explore Infrastructure, Physical Failures, Human Impact &amp; Solutions in 3D
            </h1>
            <p className="text-xs md:text-sm text-studioText-muted leading-relaxed">
              Select a global region or infrastructure category to inspect exterior structures, building interiors,
              underground pipelines, 3D human impact, and before/after engineering comparisons.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-shrink-0">
            <button
              onClick={() => onSelectEnvironment('smart_city')}
              className="px-4 py-2.5 rounded-xl bg-studioPrimary hover:bg-studioPrimary-hover text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Open Smart City 3D</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setCreatorModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-studioText border border-slate-200 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
            >
              <Wand2 className="w-3.5 h-3.5 text-studioPrimary" />
              <span>Create Custom World</span>
            </button>
          </div>
        </div>
      </div>

      {/* World Explorer 3D Earth Globe */}
      <WorldExplorerGlobe onSelectEnvironment={onSelectEnvironment} />

      {/* Global 12-Category Infrastructure Library */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg md:text-xl font-extrabold text-studioText">
              Global 3D Infrastructure Library (12 Categories)
            </h2>
            <p className="text-xs text-studioText-muted">
              Each regional hub answers: how it is built, how it works, failure mechanics, human impact, and solutions.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-studioText-muted absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search category, region, system..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-studioText placeholder-studioText-subtle outline-none focus:border-studioPrimary"
            />
          </div>
        </div>

        {/* Clean 12-Category Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors ${
              selectedCategory === 'all'
                ? 'bg-studioPrimary text-white border-studioPrimary'
                : 'bg-white text-studioText-muted border-slate-200 hover:text-studioText'
            }`}
          >
            All Categories ({ENVIRONMENTS_CATALOG.length})
          </button>
          {INFRASTRUCTURE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-studioPrimary text-white border-studioPrimary'
                  : 'bg-white text-studioText-muted border-slate-200 hover:text-studioText'
              }`}
            >
              {cat.code}. {cat.shortLabel}
            </button>
          ))}
        </div>

        {/* Infrastructure Hub Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEnvironments.map((env) => {
            const cat = getCategoryForEnvironment(env.id);
            const stage = HUB_IMPLEMENTATION_STAGE[env.id];
            const isSaved = savedSimulations.includes(env.id);

            return (
              <div
                key={env.id}
                onClick={() => onSelectEnvironment(env.id)}
                className="bg-white rounded-card p-5 border border-slate-200/90 hover:border-studioPrimary/60 shadow-soft hover:shadow-soft-lg transition-all cursor-pointer flex flex-col justify-between space-y-4 relative overflow-hidden"
              >
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ backgroundColor: env.accentColor }}
                />

                <div className="space-y-2.5 pt-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-studioText">
                      {cat.code}. {cat.shortLabel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <DataProvenanceBadge type={cat.defaultProvenance} compact />
                      <button
                        onClick={(e) => toggleSave(e, env.id)}
                        className="p-1 rounded hover:bg-slate-100 text-studioText-muted"
                        title={isSaved ? 'Saved' : 'Save Simulation'}
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${
                            isSaved ? 'fill-studioWarning text-studioWarning' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-extrabold text-studioText">{env.name}</h3>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          stage === 'ready'
                            ? 'bg-emerald-50 text-studioSuccess border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {stage === 'ready' ? 'Full 3D Twin' : 'Phase Upgrade Pending'}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-studioPrimary mt-0.5">
                      {env.geographicLocation.name} • {env.geographicLocation.region}
                    </p>
                    <p className="text-xs text-studioText-muted mt-1.5 line-clamp-2 leading-relaxed">
                      {env.shortDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {cat.hasInteriors && (
                      <span className="px-1.5 py-0.5 rounded bg-studioBg text-[10px] font-semibold text-studioText">
                        Interior Floors
                      </span>
                    )}
                    {cat.hasUnderground && (
                      <span className="px-1.5 py-0.5 rounded bg-studioBg text-[10px] font-semibold text-studioText">
                        Underground Utilities
                      </span>
                    )}
                    <span className="px-1.5 py-0.5 rounded bg-studioBg text-[10px] font-semibold text-studioText">
                      Human Impact
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-studioText-muted">
                    {env.experimentsCount} engineering modules
                  </span>
                  <span className="text-xs font-bold text-studioPrimary inline-flex items-center gap-1">
                    <span>Open Simulation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom World Creator Modal */}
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
