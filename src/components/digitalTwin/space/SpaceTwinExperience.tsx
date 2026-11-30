import React, { useMemo, useState } from 'react';
import {
  HumanCharacterSpec,
  HumanImpactStage,
  InspectableTwinObject,
  QualityPreset,
  TwinEnvironmentId,
} from '../../../types/digitalTwin';
import {
  applySpaceEvent,
  buildSpaceEngineeringReport,
  buildSpaceHumanCharacters,
  computeSpaceState,
  createInitialSpaceState,
  SPACE_EVENTS,
  SPACE_SOLUTIONS,
  SPACE_ZONES,
  SpaceEventId,
} from '../../../services/simulationEngines/spaceSimulationEngine';
import { getCategoryForEnvironment } from '../../../services/simulationEngines/infrastructureLibrary';
import { CommonControlPanel } from '../engine/CommonControlPanel';
import { HumanImpactPanel } from '../engine/HumanImpactPanel';
import { EngineeringAnalysisPanel } from '../engine/EngineeringAnalysisPanel';
import { EngineeringSolutionsPanel } from '../engine/EngineeringSolutionsPanel';
import { BeforeAfterCompareView, ComparisonMetricRow } from '../comparison/BeforeAfterCompareView';
import { SpaceTwinCanvas } from './SpaceTwinCanvas';
import { ObjectInspectionModal } from '../shared/ObjectInspectionModal';
import { UniversalProblemSolutionPanel } from '../engine/UniversalProblemSolutionPanel';

interface SpaceTwinExperienceProps {
  onSelectEnvironment: (env: TwinEnvironmentId) => void;
}

export const SpaceTwinExperience: React.FC<SpaceTwinExperienceProps> = ({
  onSelectEnvironment,
}) => {
  const [simState, setSimState] = useState(createInitialSpaceState);
  const [isRunning, setIsRunning] = useState(true);
  const [viewMode, setViewMode] = useState<'exterior' | 'interior'>('interior');
  const [showUnderground, setShowUnderground] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<
    'none' | 'human_impact' | 'analysis' | 'solutions' | 'before_after'
  >('none');
  const [selectedCharId, setSelectedCharId] = useState<string | null>('space_astronaut_cmd');
  const [highlightAffected, setHighlightAffected] = useState(false);
  const [inspectedObj, setInspectedObj] = useState<InspectableTwinObject | null>(null);
  const [qualityPreset, setQualityPreset] = useState<QualityPreset>('standard');
  const [reducedMotion, setReducedMotion] = useState(false);

  const catSpec = getCategoryForEnvironment('space_mission');
  const characters = useMemo(() => buildSpaceHumanCharacters(simState), [simState]);
  const report = useMemo(() => buildSpaceEngineeringReport(simState), [simState]);

  const handleSelectEvent = (eventId: string) => {
    setSimState((prev) => applySpaceEvent(prev, eventId as SpaceEventId));
  };

  const handleToggleSolution = (solId: string) => {
    setSimState((prev) => {
      const nextSols = prev.appliedSolutions.includes(solId)
        ? prev.appliedSolutions.filter((id) => id !== solId)
        : [...prev.appliedSolutions, solId];
      return computeSpaceState({
        ...prev,
        appliedSolutions: nextSols,
        stage: prev.eventId === 'normal' ? 'NORMAL' : nextSols.length > 0 ? 'SOLUTION' : 'IMPACT',
      });
    });
  };

  const handleStageSelect = (stage: HumanImpactStage) => {
    setSimState((prev) => ({ ...prev, stage }));
  };

  const comparisonStates = useMemo(() => {
    const activeEvt: SpaceEventId = simState.eventId === 'normal' ? 'thermal_failure' : simState.eventId;
    const unmitigated = applySpaceEvent(createInitialSpaceState(), activeEvt);
    const mitigated = computeSpaceState({
      ...unmitigated,
      appliedSolutions:
        simState.appliedSolutions.length > 0
          ? simState.appliedSolutions
          : SPACE_SOLUTIONS.map((s) => s.id),
      stage: 'SOLUTION',
    });

    const rows: ComparisonMetricRow[] = [
      {
        label: 'Solar Power Output',
        beforeEvent: '100%',
        duringEvent: `${unmitigated.solarOutputPercent}%`,
        afterSolution: `${mitigated.solarOutputPercent}%`,
        provenance: 'SIMULATED',
      },
      {
        label: 'Battery Buffer Reserve',
        beforeEvent: '92%',
        duringEvent: `${unmitigated.batteryReservePercent}%`,
        afterSolution: `${mitigated.batteryReservePercent}%`,
        provenance: 'SIMULATED',
      },
      {
        label: 'Station Cabin Temp',
        beforeEvent: '21 °C',
        duringEvent: `${unmitigated.moduleInternalTempC} °C`,
        afterSolution: `${mitigated.moduleInternalTempC} °C`,
        provenance: 'SIMULATED',
      },
      {
        label: 'Telemetry Link Status',
        beforeEvent: 'DIRECT S-BAND',
        duringEvent: unmitigated.primaryCommsOnline ? 'DIRECT' : 'INTERRUPTED',
        afterSolution: mitigated.backupRelayActive ? 'GEO RELAY HANDOVER' : 'NOMINAL',
        provenance: 'HYPOTHETICAL',
      },
    ];
    return { unmitigated, mitigated, rows };
  }, [simState.eventId, simState.appliedSolutions]);

  return (
    <div className="space-y-4 pb-12">
      <CommonControlPanel
        environmentId="space_mission"
        onSelectEnvironment={onSelectEnvironment}
        events={SPACE_EVENTS}
        selectedEventId={simState.eventId}
        onSelectEvent={handleSelectEvent}
        isRunning={isRunning}
        onStart={() => setIsRunning(true)}
        onPause={() => setIsRunning(false)}
        onReset={() => setSimState(createInitialSpaceState())}
        viewMode={viewMode}
        onToggleInfrastructureView={() =>
          setViewMode((v) => (v === 'exterior' ? 'interior' : 'exterior'))
        }
        floors={SPACE_ZONES}
        selectedFloor={simState.activeZone}
        onSelectFloor={(z) => setSimState((prev) => ({ ...prev, activeZone: z }))}
        showUnderground={showUnderground}
        onToggleUnderground={() => setShowUnderground((u) => !u)}
        activeDrawer={activeDrawer}
        onSelectDrawer={(d) => {
          setActiveDrawer(d);
          if (d === 'human_impact') setHighlightAffected(true);
        }}
        solutionsCount={SPACE_SOLUTIONS.length}
        appliedSolutionsCount={simState.appliedSolutions.length}
        qualityPreset={qualityPreset}
        onChangeQuality={setQualityPreset}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((r) => !r)}
      />

      {/* Quick Zone Bar for Space Engineering */}
      <div className="bg-white rounded-xl border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {SPACE_ZONES.map((z) => (
            <button
              key={z.floorNumber}
              onClick={() => setSimState((prev) => ({ ...prev, activeZone: z.floorNumber }))}
              className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                simState.activeZone === z.floorNumber
                  ? 'bg-studioPrimary text-white'
                  : 'bg-studioBg text-studioText-muted hover:text-studioText'
              }`}
            >
              {z.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-studioText-muted">
          Educational simulation — does not claim real mission predictions
        </span>
      </div>

      <SpaceTwinCanvas
        state={simState}
        viewMode={viewMode}
        selectedZone={simState.activeZone}
        showUnderground={showUnderground}
        selectedCharacterId={selectedCharId}
        onSelectCharacter={(c: HumanCharacterSpec) => {
          setSelectedCharId(c.id);
          setHighlightAffected(true);
          setActiveDrawer('human_impact');
        }}
        onClearCharacter={() => setSelectedCharId(null)}
        onSelectObject={(obj) => setInspectedObj(obj)}
        highlightAffected={highlightAffected}
        onToggleHighlightAffected={() => setHighlightAffected((h) => !h)}
        onOpenSolutions={() => setActiveDrawer('solutions')}
        qualityPreset={qualityPreset}
        reducedMotion={reducedMotion}
      />

      {/* Universal Real-World Problems -> Explanations -> Solutions System */}
      <UniversalProblemSolutionPanel
        environmentId="space_mission"
        currentEventId={simState.eventId}
        onSelectEvent={handleSelectEvent}
        appliedSolutions={simState.appliedSolutions}
        onApplySolution={handleToggleSolution}
        onInspectObject={(obj) => setInspectedObj(obj)}
        onOpenHumanImpact={() => {
          setHighlightAffected(true);
          setActiveDrawer('human_impact');
        }}
      />

      {activeDrawer === 'human_impact' && (
        <HumanImpactPanel
          stage={simState.stage}
          onSelectStage={handleStageSelect}
          characters={characters}
          selectedCharacterId={selectedCharId}
          onSelectCharacter={(c) => setSelectedCharId(c.id)}
          stageNarrative="Astronauts monitor station ECLSS life-support and radiator loops while Ground Mission Control engineers coordinate backup relays and avoidance burns."
        />
      )}

      {activeDrawer === 'analysis' && (
        <EngineeringAnalysisPanel
          environmentId="space_mission"
          environmentName="Space Infrastructure Engineering Twin"
          report={report}
          howBuiltSummary={catSpec.howBuiltSummary}
          howWorksSummary={catSpec.howWorksSummary}
          currentState={simState}
        />
      )}

      {activeDrawer === 'solutions' && (
        <EngineeringSolutionsPanel
          title="Orbital & Ground Support Redundancy"
          solutions={SPACE_SOLUTIONS}
          appliedSolutionIds={simState.appliedSolutions}
          onToggleSolution={handleToggleSolution}
          onCompareBeforeAfter={() => setActiveDrawer('before_after')}
        />
      )}

      {activeDrawer === 'before_after' && (
        <BeforeAfterCompareView
          title="Space Station & Support Continuity"
          beforeCaption={`${comparisonStates.unmitigated.eventId.replace('_', ' ')}`}
          afterCaption={`${comparisonStates.mitigated.appliedSolutions.length} Solutions Active`}
          beforeCanvas={
            <SpaceTwinCanvas
              state={comparisonStates.unmitigated}
              viewMode={viewMode}
              selectedZone={simState.activeZone}
              showUnderground={false}
              selectedCharacterId={null}
              onSelectCharacter={() => {}}
              onSelectObject={() => {}}
              compactMode
            />
          }
          afterCanvas={
            <SpaceTwinCanvas
              state={comparisonStates.mitigated}
              viewMode={viewMode}
              selectedZone={simState.activeZone}
              showUnderground={false}
              selectedCharacterId={null}
              onSelectCharacter={() => {}}
              onSelectObject={() => {}}
              compactMode
            />
          }
          metrics={comparisonStates.rows}
          remainingLimitations={report.limitations}
        />
      )}

      {inspectedObj && (
        <ObjectInspectionModal object={inspectedObj} onClose={() => setInspectedObj(null)} />
      )}
    </div>
  );
};
