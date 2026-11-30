import React, { useState, useRef } from 'react';
import { NavTab } from '../components/common/Navbar';
import { TwinEnvironmentId } from '../types/digitalTwin';
import { GalaxyScientificHeroScene } from '../components/home/GalaxyScientificHeroScene';
import { ScientistDiscoveryExplorer } from '../components/home/ScientistDiscoveryExplorer';
import { DiscoveryTimelineSection } from '../components/home/DiscoveryTimelineSection';
import { FeaturedScientificSections } from '../components/home/FeaturedScientificSections';
import { ScientistProfileModal } from '../components/modals/ScientistProfileModal';
import { DiscoveryDetailModal } from '../components/modals/DiscoveryDetailModal';
import {
  SCIENTISTS_CATALOG,
  ScientistProfile,
} from '../services/knowledgeUniverse/scientistsCatalog';
import {
  DISCOVERIES_CATALOG,
  ScientificDiscovery,
} from '../services/knowledgeUniverse/discoveriesCatalog';
import {
  Sparkles,
  Compass,
  Layers,
  ArrowRight,
  Brain,
  Cpu,
  Trophy,
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (tab: NavTab) => void;
  onSelectConceptPrompt?: (prompt: string, envId?: TwinEnvironmentId) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  // Selected Profile & Discovery for Modals
  const [selectedScientist, setSelectedScientist] = useState<ScientistProfile | null>(null);
  const [selectedDiscovery, setSelectedDiscovery] = useState<ScientificDiscovery | null>(null);
  const [explorerCategory, setExplorerCategory] = useState<string>('all');

  // DOM Refs for smooth scrolling
  const explorerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const theoriesRef = useRef<HTMLDivElement>(null);

  const scrollToExplorer = () => {
    explorerRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTimeline = () => {
    timelineRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTheories = () => {
    theoriesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Helper to open a scientist by string ID or name
  const handleOpenScientistById = (idOrName: string) => {
    const cleanId = idOrName.toLowerCase().trim();
    const found =
      SCIENTISTS_CATALOG.find((s) => s.id === cleanId) ||
      SCIENTISTS_CATALOG.find((s) => s.name.toLowerCase().includes(cleanId)) ||
      SCIENTISTS_CATALOG.find((s) => cleanId.includes(s.id));
    if (found) {
      setSelectedScientist(found);
    }
  };

  // Helper to open a discovery by string ID or Title
  const handleOpenDiscovery = (idOrTitle: string) => {
    const clean = idOrTitle.toLowerCase().trim();
    const found =
      DISCOVERIES_CATALOG.find((d) => d.id === clean) ||
      DISCOVERIES_CATALOG.find((d) => d.title.toLowerCase().includes(clean)) ||
      DISCOVERIES_CATALOG.find((d) => clean.includes(d.id));
    if (found) {
      setSelectedDiscovery(found);
    }
  };

  return (
    <div className="min-h-screen bg-[#050B17] text-slate-100 pb-20 selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* 1. HERO SECTION: 3D Galaxy & Floating Equations */}
      <GalaxyScientificHeroScene
        onScrollToExplorer={scrollToExplorer}
        onScrollToTimeline={scrollToTimeline}
        onScrollToTheories={scrollToTheories}
        onSelectCategory={(cat) => setExplorerCategory(cat)}
      />

      {/* 2. SCIENTIST DISCOVERY EXPLORER (Three primary categories: Math, Physics, Logic/CS + Expandable) */}
      <div ref={explorerRef} className="pt-8">
        <ScientistDiscoveryExplorer
          onSelectScientist={(scientist) => setSelectedScientist(scientist)}
          selectedCategoryProp={explorerCategory}
        />
      </div>

      {/* 3. SCIENTIFIC DISCOVERY TIMELINE (Ancient 600 BCE to Modern 2026) */}
      <div ref={timelineRef} className="pt-12 border-t border-slate-900">
        <DiscoveryTimelineSection
          onSelectScientist={handleOpenScientistById}
          onSelectDiscovery={handleOpenDiscovery}
        />
      </div>

      {/* 4. FEATURED SECTIONS: Spotlight, Theories, Indian Pioneers, Women in Science, Nobel & Challenges */}
      <div ref={theoriesRef} className="pt-8 border-t border-slate-900">
        <FeaturedScientificSections
          onSelectScientist={handleOpenScientistById}
          onSelectDiscovery={handleOpenDiscovery}
        />
      </div>

      {/* 5. CONCEPTAI ECOSYSTEM EXPLORATION BANNER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-[#0C1A38] via-[#0A1329] to-[#120E2C] border border-cyan-500/30 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ConceptAI Multi-Verse Learning</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              Ready to Apply What You Discovered?
            </h3>
            <p className="text-sm text-slate-300 max-w-xl">
              Challenge yourself in the Logic Arena, step into our 14 Digital Twin 3D simulation laboratories, or trace your progress analytics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('logic_arena')}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm transition shadow-lg shadow-cyan-500/25 flex items-center gap-2"
            >
              <Brain className="w-4 h-4" />
              <span>Logic Arena</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('digital_twin_lab')}
              className="px-5 py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm transition flex items-center gap-2"
            >
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>3D Laboratories</span>
            </button>
          </div>
        </div>
      </div>

      {/* MODAL: Dedicated Interactive Scientist Profile */}
      <ScientistProfileModal
        scientist={selectedScientist}
        isOpen={Boolean(selectedScientist)}
        onClose={() => setSelectedScientist(null)}
        onSelectRelatedScientist={handleOpenScientistById}
        onExploreDiscovery={(discoveryTitle) => handleOpenDiscovery(discoveryTitle)}
      />

      {/* MODAL: Interactive Scientific Discovery Exploration */}
      <DiscoveryDetailModal
        discovery={selectedDiscovery}
        isOpen={Boolean(selectedDiscovery)}
        onClose={() => setSelectedDiscovery(null)}
        onSelectScientist={handleOpenScientistById}
      />
    </div>
  );
};
