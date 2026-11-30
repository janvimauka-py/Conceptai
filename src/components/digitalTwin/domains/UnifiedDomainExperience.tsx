import React, { useEffect, useMemo, useState } from 'react';
import {
  HumanCharacterSpec,
  HumanImpactStage,
  InspectableTwinObject,
  QualityPreset,
  TwinEnvironmentId,
} from '../../../types/digitalTwin';
import {
  applyDomainEvent,
  buildDomainHumanCharacters,
  buildDomainReport,
  computeDomainState,
  createInitialDomainState,
  DOMAIN_CONFIGS,
  DomainSimulationState,
  ManagedDomainEnvId,
} from '../../../services/simulationEngines/domainRegistry';
import { getCategoryForEnvironment } from '../../../services/simulationEngines/infrastructureLibrary';
import { CommonControlPanel } from '../engine/CommonControlPanel';
import { HumanImpactPanel } from '../engine/HumanImpactPanel';
import { EngineeringAnalysisPanel } from '../engine/EngineeringAnalysisPanel';
import { EngineeringSolutionsPanel } from '../engine/EngineeringSolutionsPanel';
import { BeforeAfterCompareView, ComparisonMetricRow } from '../comparison/BeforeAfterCompareView';
import { Domain3DCanvas } from './Domain3DScenes';
import { ObjectInspectionModal } from '../shared/ObjectInspectionModal';
import { UniversalProblemSolutionPanel } from '../engine/UniversalProblemSolutionPanel';

interface UnifiedDomainExperienceProps {
  environmentId: ManagedDomainEnvId;
  onSelectEnvironment: (env: TwinEnvironmentId) => void;
}

export const UnifiedDomainExperience: React.FC<UnifiedDomainExperienceProps> = ({
  environmentId,
  onSelectEnvironment,
}) => {
  const [simState, setSimState] = useState<DomainSimulationState>(() =>
    createInitialDomainState(environmentId)
  );
  const [isRunning, setIsRunning] = useState(true);
  const [viewMode, setViewMode] = useState<'exterior' | 'interior'>('exterior');
  const [showUnderground, setShowUnderground] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<
    'none' | 'human_impact' | 'analysis' | 'solutions' | 'before_after'
  >('none');
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [highlightAffected, setHighlightAffected] = useState(false);
  const [inspectedObj, setInspectedObj] = useState<InspectableTwinObject | null>(null);
  const [qualityPreset, setQualityPreset] = useState<QualityPreset>('standard');
  const [reducedMotion, setReducedMotion] = useState(false);

  // Re-initialize state whenever switching among the 13 domain hubs
  useEffect(() => {
    setSimState(createInitialDomainState(environmentId));
    setSelectedCharId(DOMAIN_CONFIGS[environmentId].characterTemplates[0]?.id || null);
    setViewMode('exterior');
    setActiveDrawer('none');
  }, [environmentId]);

  const cfg = DOMAIN_CONFIGS[environmentId];
  const catSpec = getCategoryForEnvironment(environmentId);
  const characters = useMemo(() => buildDomainHumanCharacters(simState), [simState]);
  const report = useMemo(() => buildDomainReport(simState), [simState]);

  const handleSelectEvent = (eventId: string) => {
    setSimState((prev) => applyDomainEvent(prev, eventId));
    setIsRunning(true);
  };

  const handleToggleSolution = (solId: string) => {
    setSimState((prev) => {
      const nextSols = prev.appliedSolutions.includes(solId)
        ? prev.appliedSolutions.filter((id) => id !== solId)
        : [...prev.appliedSolutions, solId];
      return computeDomainState({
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
    const defaultEvt = cfg.events[0]?.id || 'normal';
    const activeEvt = simState.eventId === 'normal' ? defaultEvt : simState.eventId;
    const unmitigated = applyDomainEvent(createInitialDomainState(environmentId), activeEvt);
    const mitigated = computeDomainState({
      ...unmitigated,
      appliedSolutions:
        simState.appliedSolutions.length > 0
          ? simState.appliedSolutions
          : cfg.solutions.map((s) => s.id),
      stage: 'SOLUTION',
    });

    const rows: ComparisonMetricRow[] = [
      {
        label: 'Peak Storm Runoff (Q)',
        beforeEvent: '0.00 m³/s',
        duringEvent: `${unmitigated.runoff.peakRunoffM3s} m³/s`,
        afterSolution: `${mitigated.runoff.peakRunoffM3s} m³/s`,
        provenance: 'ESTIMATED',
      },
      {
        label: 'Power Continuity Source',
        beforeEvent: 'MAIN GRID',
        duringEvent: unmitigated.electrical.activeSource.replace('_', ' '),
        afterSolution: mitigated.electrical.activeSource.replace('_', ' '),
        provenance: 'SIMULATED',
      },
      {
        label: 'Water Network Pressure',
        beforeEvent: '64 PSI',
        duringEvent: `${unmitigated.hydraulic.pressurePSI} PSI`,
        afterSolution: `${mitigated.hydraulic.pressurePSI} PSI`,
        provenance: 'ESTIMATED',
      },
      {
        label: 'Thermal Equilibrium',
        beforeEvent: '22 °C',
        duringEvent: `${unmitigated.thermal.indoorTempC} °C`,
        afterSolution: `${mitigated.thermal.indoorTempC} °C`,
        provenance: 'ESTIMATED',
      },
    ];
    return { unmitigated, mitigated, rows };
  }, [cfg, environmentId, simState.eventId, simState.appliedSolutions]);

  return (
    <div className="space-y-4 pb-12">
      <CommonControlPanel
        environmentId={environmentId}
        onSelectEnvironment={onSelectEnvironment}
        events={cfg.events}
        selectedEventId={simState.eventId}
        onSelectEvent={handleSelectEvent}
        isRunning={isRunning}
        onStart={() => setIsRunning(true)}
        onPause={() => setIsRunning(false)}
        onReset={() => setSimState(createInitialDomainState(environmentId))}
        viewMode={viewMode}
        onToggleInfrastructureView={() => {
          if (cfg.hasInterior) setViewMode((v) => (v === 'exterior' ? 'interior' : 'exterior'));
        }}
        floors={cfg.floors}
        selectedFloor={0}
        showUnderground={showUnderground}
        onToggleUnderground={() => setShowUnderground((u) => !u)}
        activeDrawer={activeDrawer}
        onSelectDrawer={(d) => {
          setActiveDrawer(d);
          if (d === 'human_impact') setHighlightAffected(true);
        }}
        solutionsCount={cfg.solutions.length}
        appliedSolutionsCount={simState.appliedSolutions.length}
        qualityPreset={qualityPreset}
        onChangeQuality={setQualityPreset}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((r) => !r)}
      />

      <Domain3DCanvas
        state={simState}
        viewMode={viewMode}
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

      {/* Universal Problem -> Explanation -> Solution System */}
      <UniversalProblemSolutionPanel
        environmentId={environmentId}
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
          stageNarrative="Fictional operational workers, engineers, and residents demonstrate how failures propagate through daily human workflows and how engineering upgrades restore safety."
        />
      )}

      {activeDrawer === 'analysis' && (
        <EngineeringAnalysisPanel
          environmentId={environmentId}
          environmentName={cfg.title}
          report={report}
          howBuiltSummary={catSpec.howBuiltSummary}
          howWorksSummary={catSpec.howWorksSummary}
          currentState={simState}
        />
      )}

      {activeDrawer === 'solutions' && (
        <EngineeringSolutionsPanel
          title={cfg.title}
          solutions={cfg.solutions}
          appliedSolutionIds={simState.appliedSolutions}
          onToggleSolution={handleToggleSolution}
          onCompareBeforeAfter={() => setActiveDrawer('before_after')}
        />
      )}

      {activeDrawer === 'before_after' && (
        <BeforeAfterCompareView
          title={cfg.title}
          beforeCaption="During Event (Unmitigated)"
          afterCaption={`${comparisonStates.mitigated.appliedSolutions.length} Solutions Active`}
          beforeCanvas={
            <Domain3DCanvas
              state={comparisonStates.unmitigated}
              viewMode={viewMode}
              showUnderground={false}
              selectedCharacterId={null}
              onSelectCharacter={() => {}}
              onSelectObject={() => {}}
              compactMode
            />
          }
          afterCanvas={
            <Domain3DCanvas
              state={comparisonStates.mitigated}
              viewMode={viewMode}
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
