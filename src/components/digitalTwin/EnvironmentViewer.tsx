import React, { useState } from 'react';
import { TwinEnvironmentId } from '../../types/digitalTwin';
import {
  getEnvironmentMetadata,
  ENVIRONMENTS_CATALOG,
} from '../../services/simulationEngines/environmentsCatalog';
import { getCategoryForEnvironment } from '../../services/simulationEngines/infrastructureLibrary';
import { SmartCityExperience } from './smartCity/SmartCityExperience';
import { HospitalTwinExperience } from './hospital/HospitalTwinExperience';
import { UniversityTwinExperience } from './university/UniversityTwinExperience';
import { SpaceTwinExperience } from './space/SpaceTwinExperience';
import { UnifiedDomainExperience } from './domains/UnifiedDomainExperience';
import { ManagedDomainEnvId } from '../../services/simulationEngines/domainRegistry';
import { DataProvenanceBadge } from '../common/DataProvenanceBadge';
import { ArrowLeft, MapPin, ChevronDown, Bot } from 'lucide-react';

interface EnvironmentViewerProps {
  environment: TwinEnvironmentId;
  onBackToHub: () => void;
  onSwitchEnvironment: (env: TwinEnvironmentId) => void;
  onOpenAIAssistant?: () => void;
}

export const EnvironmentViewer: React.FC<EnvironmentViewerProps> = ({
  environment,
  onBackToHub,
  onSwitchEnvironment,
  onOpenAIAssistant,
}) => {
  const metadata = getEnvironmentMetadata(environment);
  const catSpec = getCategoryForEnvironment(environment);
  const [selectorOpen, setSelectorOpen] = useState(false);

  return (
    <div className="space-y-4 pb-12 animate-fade-in">
      {/* Compact Studio Context Header */}
      <div className="bg-white rounded-card p-4 shadow-soft border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBackToHub}
            className="p-2 rounded-xl bg-studioBg hover:bg-slate-200 text-studioText border border-slate-200 transition-colors"
            title="Return to Global Digital Twin Library"
          >
            <ArrowLeft className="w-4 h-4 text-studioPrimary" />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-studioText">
                {catSpec.code}. {catSpec.shortLabel}
              </span>
              <DataProvenanceBadge type={catSpec.defaultProvenance} compact />
              <span className="inline-flex items-center gap-1 text-[11px] text-studioText-muted font-mono">
                <MapPin className="w-3 h-3 text-studioDanger" />
                {metadata.geographicLocation.name} ({metadata.geographicLocation.region})
              </span>
            </div>

            <div className="flex items-center space-x-2 mt-0.5 relative">
              <h1 className="text-lg md:text-xl font-extrabold text-studioText">
                {metadata.name}
              </h1>
              <button
                onClick={() => setSelectorOpen((s) => !s)}
                className="p-1 rounded hover:bg-slate-100 text-studioText-muted"
                title="Switch Regional Digital Twin"
              >
                <ChevronDown className="w-4 h-4" />
              </button>

              {selectorOpen && (
                <div className="absolute top-8 left-0 w-72 max-h-80 overflow-y-auto rounded-xl bg-white p-2 shadow-soft-xl border border-slate-200 z-50 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-studioText-muted px-2 py-1 block">
                    All {ENVIRONMENTS_CATALOG.length} Regional Infrastructure Twins
                  </span>
                  {ENVIRONMENTS_CATALOG.map((e) => (
                    <button
                      key={e.id}
                      onClick={() => {
                        onSwitchEnvironment(e.id);
                        setSelectorOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center justify-between ${
                        e.id === environment
                          ? 'bg-studioPrimary text-white'
                          : 'text-studioText hover:bg-studioBg'
                      }`}
                    >
                      <span>{e.name}</span>
                      <span className="text-[10px] opacity-75">
                        {getCategoryForEnvironment(e.id).code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden xl:block text-[11px] text-studioText-muted max-w-sm text-right">
            {metadata.tagline}
          </div>
          {onOpenAIAssistant && (
            <button
              onClick={onOpenAIAssistant}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6366F1] hover:opacity-95 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 shrink-0 transition-opacity"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Explain This System</span>
            </button>
          )}
        </div>
      </div>

      {/* Unified Human-Centered 3D Digital Twin Experiences across all 12 Categories */}
      {environment === 'smart_city' && (
        <SmartCityExperience onSelectEnvironment={onSwitchEnvironment} />
      )}
      {environment === 'hospital_facility' && (
        <HospitalTwinExperience onSelectEnvironment={onSwitchEnvironment} />
      )}
      {environment === 'smart_university' && (
        <UniversityTwinExperience onSelectEnvironment={onSwitchEnvironment} />
      )}
      {environment === 'space_mission' && (
        <SpaceTwinExperience onSelectEnvironment={onSwitchEnvironment} />
      )}
      {![
        'smart_city',
        'hospital_facility',
        'smart_university',
        'space_mission',
      ].includes(environment) && (
        <UnifiedDomainExperience
          environmentId={environment as ManagedDomainEnvId}
          onSelectEnvironment={onSwitchEnvironment}
        />
      )}
    </div>
  );
};
