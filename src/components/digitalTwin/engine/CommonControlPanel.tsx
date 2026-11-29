import React from 'react';
import { User } from 'lucide-react';
import {
  TwinEnvironmentId,
  EngineeringEventOption,
  EngineeringSolutionSpec,
  InteriorFloorSpec,
  QualityPreset,
} from '../../../types/digitalTwin';
import { ENVIRONMENTS_CATALOG } from '../../../services/simulationEngines/environmentsCatalog';

interface CommonControlPanelProps {
  environmentId: TwinEnvironmentId;
  onSelectEnvironment: (env: TwinEnvironmentId) => void;
  events: EngineeringEventOption[];
  selectedEventId: string;
  onSelectEvent: (eventId: string) => void;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  // View & analysis modes
  viewMode: 'exterior' | 'interior';
  onToggleInfrastructureView: () => void;
  floors?: InteriorFloorSpec[];
  selectedFloor?: number;
  onSelectFloor?: (floorNum: number) => void;
  showUnderground: boolean;
  onToggleUnderground: () => void;
  activeDrawer: 'none' | 'human_impact' | 'analysis' | 'solutions' | 'before_after';
  onSelectDrawer: (
    drawer: 'none' | 'human_impact' | 'analysis' | 'solutions' | 'before_after'
  ) => void;
  solutionsCount: number;
  appliedSolutionsCount: number;
  solutions?: EngineeringSolutionSpec[];
  // Quality / accessibility settings
  qualityPreset: QualityPreset;
  onChangeQuality: (q: QualityPreset) => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
}

export const CommonControlPanel: React.FC<CommonControlPanelProps> = ({
  environmentId,
  onSelectEnvironment,
  events,
  selectedEventId,
  onSelectEvent,
  isRunning,
  onStart,
  onPause,
  onReset,
  viewMode,
  onToggleInfrastructureView,
  floors = [],
  selectedFloor = 0,
  onSelectFloor,
  showUnderground,
  onToggleUnderground,
  activeDrawer,
  onSelectDrawer,
  appliedSolutionsCount,
  qualityPreset,
  onChangeQuality,
  reducedMotion,
  onToggleReducedMotion,
}) => {
  const currentEnv = ENVIRONMENTS_CATALOG.find((e) => e.id === environmentId);

  return (
    <div className="bg-white rounded-card border border-slate-200/90 shadow-soft p-3.5 space-y-3">
      {/* Row 1: Infrastructure, Region & Event Selectors + Sim Playback */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {/* Select Infrastructure */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-studioText-muted mb-1">
            Select Infrastructure
          </label>
          <select
            value={environmentId}
            onChange={(e) => onSelectEnvironment(e.target.value as TwinEnvironmentId)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-studioBg border border-slate-200 text-xs font-bold text-studioText outline-none focus:border-studioPrimary"
          >
            {ENVIRONMENTS_CATALOG.map((env) => (
              <option key={env.id} value={env.id}>
                {env.name}
              </option>
            ))}
          </select>
        </div>

        {/* Select Region */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-studioText-muted mb-1">
            Select Region
          </label>
          <select
            value={environmentId}
            onChange={(e) => onSelectEnvironment(e.target.value as TwinEnvironmentId)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-studioBg border border-slate-200 text-xs font-semibold text-studioText outline-none focus:border-studioPrimary"
          >
            {ENVIRONMENTS_CATALOG.map((env) => (
              <option key={env.id} value={env.id}>
                {env.geographicLocation.name} ({env.geographicLocation.region})
              </option>
            ))}
          </select>
        </div>

        {/* Select Event */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-studioText-muted mb-1">
            Select Event
          </label>
          <select
            value={selectedEventId}
            onChange={(e) => onSelectEvent(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-studioBg border border-slate-200 text-xs font-bold text-studioText outline-none focus:border-studioPrimary"
          >
            <option value="normal">Normal Operating Condition</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>
        </div>

        {/* Start / Pause / Reset */}
        <div className="flex flex-col justify-end">
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={onStart}
              disabled={isRunning}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-colors ${
                isRunning
                  ? 'bg-emerald-100 text-studioSuccess cursor-default'
                  : 'bg-studioPrimary hover:bg-studioPrimary-hover text-white'
              }`}
            >
              Start Simulation
            </button>
            <button
              onClick={onPause}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors ${
                !isRunning
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-white text-studioText border-slate-200 hover:bg-slate-50'
              }`}
            >
              Pause
            </button>
            <button
              onClick={onReset}
              className="py-1.5 px-2 rounded-lg text-xs font-bold bg-white text-studioText border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Clean Engineering Controls (Text labels + single simple Person icon for Human Impact) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Common Human Impact Button — Single Person Icon + Text Label */}
          <button
            onClick={() =>
              onSelectDrawer(activeDrawer === 'human_impact' ? 'none' : 'human_impact')
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
              activeDrawer === 'human_impact'
                ? 'bg-studioPrimary text-white border-studioPrimary'
                : 'bg-white text-studioText border-slate-200 hover:bg-slate-50'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Human Impact</span>
          </button>

          {/* Show Infrastructure (Exterior / Interior) */}
          <button
            onClick={onToggleInfrastructureView}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              viewMode === 'interior'
                ? 'bg-studioSecondary text-studioText border-studioSecondary'
                : 'bg-white text-studioText border-slate-200 hover:bg-slate-50'
            }`}
          >
            Show Infrastructure: {viewMode === 'interior' ? 'Interior' : 'Exterior'}
          </button>

          {/* Floor Switcher when in Interior View */}
          {viewMode === 'interior' && floors.length > 0 && onSelectFloor && (
            <div className="inline-flex items-center gap-1 bg-studioBg p-0.5 rounded-lg border border-slate-200">
              {floors.map((f) => (
                <button
                  key={f.floorNumber}
                  onClick={() => onSelectFloor(f.floorNumber)}
                  className={`px-2 py-1 rounded text-[11px] font-bold transition-colors ${
                    selectedFloor === f.floorNumber
                      ? 'bg-studioPrimary text-white'
                      : 'text-studioText-muted hover:text-studioText'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {/* Show Underground */}
          <button
            onClick={onToggleUnderground}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              showUnderground
                ? 'bg-studioPrimary text-white border-studioPrimary'
                : 'bg-white text-studioText border-slate-200 hover:bg-slate-50'
            }`}
          >
            Show Underground
          </button>

          {/* Show Analysis */}
          <button
            onClick={() => onSelectDrawer(activeDrawer === 'analysis' ? 'none' : 'analysis')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              activeDrawer === 'analysis'
                ? 'bg-studioPrimary text-white border-studioPrimary'
                : 'bg-white text-studioText border-slate-200 hover:bg-slate-50'
            }`}
          >
            Show Analysis
          </button>

          {/* Apply Solution */}
          <button
            onClick={() => onSelectDrawer(activeDrawer === 'solutions' ? 'none' : 'solutions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              activeDrawer === 'solutions'
                ? 'bg-studioSuccess text-white border-studioSuccess'
                : appliedSolutionsCount > 0
                ? 'bg-emerald-50 text-studioSuccess border-emerald-200'
                : 'bg-white text-studioText border-slate-200 hover:bg-slate-50'
            }`}
          >
            Apply Solution{appliedSolutionsCount > 0 ? ` (${appliedSolutionsCount})` : ''}
          </button>

          {/* Before / After */}
          <button
            onClick={() =>
              onSelectDrawer(activeDrawer === 'before_after' ? 'none' : 'before_after')
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              activeDrawer === 'before_after'
                ? 'bg-studioPrimary text-white border-studioPrimary'
                : 'bg-white text-studioText border-slate-200 hover:bg-slate-50'
            }`}
          >
            Before / After
          </button>
        </div>

        {/* Compact Quality & Reduced Motion accessibility selector */}
        <div className="flex items-center gap-2 text-[11px] text-studioText-muted">
          <span className="hidden xl:inline font-mono">
            {currentEnv?.geographicLocation.name}
          </span>
          <select
            aria-label="3D Rendering Quality"
            value={qualityPreset}
            onChange={(e) => onChangeQuality(e.target.value as QualityPreset)}
            className="px-2 py-1 rounded bg-studioBg border border-slate-200 text-[11px] font-semibold text-studioText outline-none"
          >
            <option value="low">Quality: Low (Laptop)</option>
            <option value="standard">Quality: Standard</option>
            <option value="high">Quality: High</option>
          </select>
          <button
            onClick={onToggleReducedMotion}
            className={`px-2 py-1 rounded border text-[11px] font-semibold ${
              reducedMotion
                ? 'bg-slate-200 text-studioText border-slate-300'
                : 'bg-white text-studioText-muted border-slate-200'
            }`}
          >
            {reducedMotion ? 'Motion: Reduced' : 'Motion: Full'}
          </button>
        </div>
      </div>
    </div>
  );
};
