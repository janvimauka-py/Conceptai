import React, { useMemo, useState } from 'react';
import {
  HumanCharacterSpec,
  HumanImpactStage,
  InspectableTwinObject,
  QualityPreset,
  TwinEnvironmentId,
} from '../../../types/digitalTwin';
import {
  applyUniversityEvent,
  buildUniversityEngineeringReport,
  buildUniversityHumanCharacters,
  computeUniversityState,
  createInitialUniversityState,
  UNIVERSITY_EVENTS,
  UNIVERSITY_FLOORS,
  UNIVERSITY_SOLUTIONS,
  UniversityEventId,
} from '../../../services/simulationEngines/universitySimulationEngine';
import { getCategoryForEnvironment } from '../../../services/simulationEngines/infrastructureLibrary';
import { CommonControlPanel } from '../engine/CommonControlPanel';
import { HumanImpactPanel } from '../engine/HumanImpactPanel';
import { EngineeringAnalysisPanel } from '../engine/EngineeringAnalysisPanel';
import { EngineeringSolutionsPanel } from '../engine/EngineeringSolutionsPanel';
import { BeforeAfterCompareView, ComparisonMetricRow } from '../comparison/BeforeAfterCompareView';
import { UniversityTwinCanvas } from './UniversityTwinCanvas';
import { ObjectInspectionModal } from '../shared/ObjectInspectionModal';
import { UniversalProblemSolutionPanel } from '../engine/UniversalProblemSolutionPanel';

interface UniversityTwinExperienceProps {
  onSelectEnvironment: (env: TwinEnvironmentId) => void;
}

export const UniversityTwinExperience: React.FC<UniversityTwinExperienceProps> = ({
  onSelectEnvironment,
}) => {
  const [simState, setSimState] = useState(createInitialUniversityState);
  const [isRunning, setIsRunning] = useState(true);
  const [viewMode, setViewMode] = useState<'exterior' | 'interior'>('exterior');
  const [selectedFloor, setSelectedFloor] = useState<number>(0);
  const [showUnderground, setShowUnderground] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<
    'none' | 'human_impact' | 'analysis' | 'solutions' | 'before_after'
  >('none');
  const [selectedCharId, setSelectedCharId] = useState<string | null>('uni_student_courtyard');
  const [highlightAffected, setHighlightAffected] = useState(false);
  const [inspectedObj, setInspectedObj] = useState<InspectableTwinObject | null>(null);
  const [qualityPreset, setQualityPreset] = useState<QualityPreset>('standard');
  const [reducedMotion, setReducedMotion] = useState(false);

  const catSpec = getCategoryForEnvironment('smart_university');
  const characters = useMemo(() => buildUniversityHumanCharacters(simState), [simState]);
  const report = useMemo(() => buildUniversityEngineeringReport(simState), [simState]);

  const handleSelectEvent = (eventId: string) => {
    setSimState((prev) => applyUniversityEvent(prev, eventId as UniversityEventId));
    setIsRunning(true);
  };

  const handleToggleSolution = (solId: string) => {
    setSimState((prev) => {
      const nextSols = prev.appliedSolutions.includes(solId)
        ? prev.appliedSolutions.filter((id) => id !== solId)
        : [...prev.appliedSolutions, solId];
      return computeUniversityState({
        ...prev,
        appliedSolutions: nextSols,
        stage:
          prev.eventId === 'normal'
            ? 'NORMAL'
            : nextSols.length > 0
            ? 'SOLUTION'
            : 'IMPACT',
      });
    });
  };

  const handleStageSelect = (stage: HumanImpactStage) => {
    setSimState((prev) => ({ ...prev, stage }));
  };

  const stageNarrative = useMemo(() => {
    if (simState.stage === 'NORMAL') {
      return 'Students, teachers, lab technicians, hostel staff, and campus engineers operate normally across labs, lecture halls, and hostels.';
    }
    if (simState.stage === 'EVENT') {
      return `Campus event active (${report.event}): weather or utility disruption propagates across courtyards and buildings.`;
    }
    if (simState.stage === 'IMPACT') {
      return 'Low-lying campus walkways & basement ramps pool water, or unbuffered lab/hostel utilities lose supply.';
    }
    if (simState.stage === 'RESPONSE') {
      return 'Security marshals guide students onto elevated accessible routes while facility engineers check substations and drain sumps.';
    }
    return 'Permeable drainage, rainwater harvesting cisterns, solar microgrids, and illuminated evacuation routes stabilize campus life.';
  }, [simState.stage, report.event]);

  const comparisonStates = useMemo(() => {
    const activeEvt: UniversityEventId =
      simState.eventId === 'normal' ? 'heavy_rain' : simState.eventId;
    const unmitigated = applyUniversityEvent(createInitialUniversityState(), activeEvt);
    const mitigated = computeUniversityState({
      ...unmitigated,
      appliedSolutions:
        simState.appliedSolutions.length > 0
          ? simState.appliedSolutions
          : UNIVERSITY_SOLUTIONS.map((s) => s.id),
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
        label: 'Courtyard Water Depth',
        beforeEvent: '0.00 m',
        duringEvent: `${unmitigated.runoff.estimatedDepthM} m`,
        afterSolution: `${mitigated.runoff.estimatedDepthM} m`,
        provenance: 'SIMULATED',
      },
      {
        label: 'AI / Robotics Critical Labs',
        beforeEvent: 'MAIN GRID',
        duringEvent: unmitigated.electrical.criticalLoadPowered ? 'UPS Hold' : 'UNPOWERED',
        afterSolution: mitigated.electrical.activeSource.replace('_', ' '),
        provenance: 'SIMULATED',
      },
      {
        label: 'Hostel Water Pressure',
        beforeEvent: '64 PSI',
        duringEvent: `${unmitigated.hydraulic.pressurePSI} PSI`,
        afterSolution: `${mitigated.hydraulic.pressurePSI} PSI`,
        provenance: 'ESTIMATED',
      },
    ];
    return { unmitigated, mitigated, rows };
  }, [simState.eventId, simState.appliedSolutions]);

  return (
    <div className="space-y-4 pb-12">
      <CommonControlPanel
        environmentId="smart_university"
        onSelectEnvironment={onSelectEnvironment}
        events={UNIVERSITY_EVENTS}
        selectedEventId={simState.eventId}
        onSelectEvent={handleSelectEvent}
        isRunning={isRunning}
        onStart={() => setIsRunning(true)}
        onPause={() => setIsRunning(false)}
        onReset={() => setSimState(createInitialUniversityState())}
        viewMode={viewMode}
        onToggleInfrastructureView={() =>
          setViewMode((v) => (v === 'exterior' ? 'interior' : 'exterior'))
        }
        floors={UNIVERSITY_FLOORS}
        selectedFloor={selectedFloor}
        onSelectFloor={(f) => setSelectedFloor(f)}
        showUnderground={showUnderground}
        onToggleUnderground={() => setShowUnderground((u) => !u)}
        activeDrawer={activeDrawer}
        onSelectDrawer={(d) => {
          setActiveDrawer(d);
          if (d === 'human_impact') setHighlightAffected(true);
        }}
        solutionsCount={UNIVERSITY_SOLUTIONS.length}
        appliedSolutionsCount={simState.appliedSolutions.length}
        qualityPreset={qualityPreset}
        onChangeQuality={setQualityPreset}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((r) => !r)}
      />

      <UniversityTwinCanvas
        state={simState}
        viewMode={viewMode}
        selectedFloor={selectedFloor}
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
        environmentId="smart_university"
        currentEventId={simState.eventId}
        onSelectEvent={handleSelectEvent}
        appliedSolutions={simState.appliedSolutions}
        onApplySolution={handleToggleSolution}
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
          stageNarrative={stageNarrative}
        />
      )}

      {activeDrawer === 'analysis' && (
        <EngineeringAnalysisPanel
          environmentId="smart_university"
          environmentName="Smart University Campus Twin"
          report={report}
          howBuiltSummary={catSpec.howBuiltSummary}
          howWorksSummary={catSpec.howWorksSummary}
          currentState={simState}
        />
      )}

      {activeDrawer === 'solutions' && (
        <EngineeringSolutionsPanel
          title="University Campus Resilience Solutions"
          solutions={UNIVERSITY_SOLUTIONS}
          appliedSolutionIds={simState.appliedSolutions}
          onToggleSolution={handleToggleSolution}
          onCompareBeforeAfter={() => setActiveDrawer('before_after')}
        />
      )}

      {activeDrawer === 'before_after' && (
        <BeforeAfterCompareView
          title="University Campus Hydrology & Microgrid"
          beforeCaption={`${comparisonStates.unmitigated.eventId.replace('_', ' ')}`}
          afterCaption={`${comparisonStates.mitigated.appliedSolutions.length} Solutions Active`}
          beforeCanvas={
            <UniversityTwinCanvas
              state={comparisonStates.unmitigated}
              viewMode={viewMode}
              selectedFloor={selectedFloor}
              showUnderground={false}
              selectedCharacterId={null}
              onSelectCharacter={() => {}}
              onSelectObject={() => {}}
              compactMode
            />
          }
          afterCanvas={
            <UniversityTwinCanvas
              state={comparisonStates.mitigated}
              viewMode={viewMode}
              selectedFloor={selectedFloor}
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
