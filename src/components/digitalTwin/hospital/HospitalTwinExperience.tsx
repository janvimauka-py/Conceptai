import React, { useMemo, useState } from 'react';
import {
  HumanCharacterSpec,
  HumanImpactStage,
  InspectableTwinObject,
  QualityPreset,
  TwinEnvironmentId,
} from '../../../types/digitalTwin';
import {
  applyHospitalEvent,
  buildHospitalEngineeringReport,
  buildHospitalHumanCharacters,
  computeHospitalState,
  createInitialHospitalState,
  HOSPITAL_EVENTS,
  HOSPITAL_FLOORS,
  HOSPITAL_SOLUTIONS,
  HospitalEventId,
} from '../../../services/simulationEngines/hospitalSimulationEngine';
import { getCategoryForEnvironment } from '../../../services/simulationEngines/infrastructureLibrary';
import { CommonControlPanel } from '../engine/CommonControlPanel';
import { HumanImpactPanel } from '../engine/HumanImpactPanel';
import { EngineeringAnalysisPanel } from '../engine/EngineeringAnalysisPanel';
import { EngineeringSolutionsPanel } from '../engine/EngineeringSolutionsPanel';
import { BeforeAfterCompareView, ComparisonMetricRow } from '../comparison/BeforeAfterCompareView';
import { HospitalTwinCanvas } from './HospitalTwinCanvas';
import { ObjectInspectionModal } from '../shared/ObjectInspectionModal';
import { UniversalProblemSolutionPanel } from '../engine/UniversalProblemSolutionPanel';

interface HospitalTwinExperienceProps {
  onSelectEnvironment: (env: TwinEnvironmentId) => void;
}

export const HospitalTwinExperience: React.FC<HospitalTwinExperienceProps> = ({
  onSelectEnvironment,
}) => {
  const [simState, setSimState] = useState(createInitialHospitalState);
  const [isRunning, setIsRunning] = useState(true);
  const [viewMode, setViewMode] = useState<'exterior' | 'interior'>('interior');
  const [selectedFloor, setSelectedFloor] = useState<number>(1); // Default right into Floor 2 ICU & Wards!
  const [showUnderground, setShowUnderground] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<
    'none' | 'human_impact' | 'analysis' | 'solutions' | 'before_after'
  >('none');
  const [selectedCharId, setSelectedCharId] = useState<string | null>('hosp_icu_patient');
  const [highlightAffected, setHighlightAffected] = useState(false);
  const [inspectedObj, setInspectedObj] = useState<InspectableTwinObject | null>(null);
  const [qualityPreset, setQualityPreset] = useState<QualityPreset>('standard');
  const [reducedMotion, setReducedMotion] = useState(false);

  const catSpec = getCategoryForEnvironment('hospital_facility');
  const characters = useMemo(() => buildHospitalHumanCharacters(simState), [simState]);
  const report = useMemo(() => buildHospitalEngineeringReport(simState), [simState]);

  const handleSelectEvent = (eventId: string) => {
    setSimState((prev) => applyHospitalEvent(prev, eventId as HospitalEventId));
    setIsRunning(true);
  };

  const handleToggleSolution = (solId: string) => {
    setSimState((prev) => {
      const nextSols = prev.appliedSolutions.includes(solId)
        ? prev.appliedSolutions.filter((id) => id !== solId)
        : [...prev.appliedSolutions, solId];
      return computeHospitalState({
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
      return 'All hospital wards, ICU monitors, operating theatres, HVAC chillers, and utility circuits operate continuously on main grid power.';
    }
    if (simState.stage === 'EVENT') {
      return `Event triggered (${report.event}): utility or subsystem disruption initiated across electrical/HVAC/hydraulic networks.`;
    }
    if (simState.stage === 'IMPACT') {
      return 'Physical environment degrades: general ward lights fail or critical equipment transitions to battery UPS, affecting patient comfort and clinical workflow.';
    }
    if (simState.stage === 'RESPONSE') {
      return 'Duty nurses verify ICU bedside monitors & alert stations while maintenance engineers inspect the Floor 1 switchgear, UPS banks, and diesel generator room.';
    }
    return 'Applied engineering solutions (circuit separation, N+1 generator redundancy, high-health UPS, redundant chiller/cistern) stabilize critical loads and protect patient care.';
  }, [simState.stage, report.event]);

  // Build unmitigated vs mitigated comparison states for side-by-side 3D viewport
  const comparisonStates = useMemo(() => {
    const activeEvt: HospitalEventId =
      simState.eventId === 'normal' ? 'power_failure' : simState.eventId;
    const unmitigated = applyHospitalEvent(createInitialHospitalState(), activeEvt);
    const mitigated = computeHospitalState({
      ...unmitigated,
      appliedSolutions:
        simState.appliedSolutions.length > 0
          ? simState.appliedSolutions
          : HOSPITAL_SOLUTIONS.map((s) => s.id),
      stage: 'SOLUTION',
    });

    const rows: ComparisonMetricRow[] = [
      {
        label: 'Critical ICU Bus Status',
        beforeEvent: 'MAIN GRID',
        duringEvent: unmitigated.electrical.criticalLoadPowered
          ? `${unmitigated.electrical.activeSource.replace('_', ' ')}`
          : 'UNPOWERED LOSS',
        afterSolution: `${mitigated.electrical.activeSource.replace('_', ' ')} (Protected)`,
        provenance: 'SIMULATED',
      },
      {
        label: 'UPS Critical Runtime',
        beforeEvent: '56 min',
        duringEvent: `${unmitigated.electrical.upsRuntimeMinutes} min`,
        afterSolution: `${mitigated.electrical.upsRuntimeMinutes} min`,
        provenance: 'ESTIMATED',
      },
      {
        label: 'Indoor ICU / OR Temp',
        beforeEvent: '21 °C',
        duringEvent: `${unmitigated.thermal.indoorTempC} °C`,
        afterSolution: `${mitigated.thermal.indoorTempC} °C`,
        provenance: 'ESTIMATED',
      },
      {
        label: 'Water Mains Pressure',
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
      {/* Unified Common Control Panel */}
      <CommonControlPanel
        environmentId="hospital_facility"
        onSelectEnvironment={onSelectEnvironment}
        events={HOSPITAL_EVENTS}
        selectedEventId={simState.eventId}
        onSelectEvent={handleSelectEvent}
        isRunning={isRunning}
        onStart={() => setIsRunning(true)}
        onPause={() => setIsRunning(false)}
        onReset={() => setSimState(createInitialHospitalState())}
        viewMode={viewMode}
        onToggleInfrastructureView={() =>
          setViewMode((v) => (v === 'exterior' ? 'interior' : 'exterior'))
        }
        floors={HOSPITAL_FLOORS}
        selectedFloor={selectedFloor}
        onSelectFloor={(f) => setSelectedFloor(f)}
        showUnderground={showUnderground}
        onToggleUnderground={() => setShowUnderground((u) => !u)}
        activeDrawer={activeDrawer}
        onSelectDrawer={(d) => {
          setActiveDrawer(d);
          if (d === 'human_impact') setHighlightAffected(true);
        }}
        solutionsCount={HOSPITAL_SOLUTIONS.length}
        appliedSolutionsCount={simState.appliedSolutions.length}
        qualityPreset={qualityPreset}
        onChangeQuality={setQualityPreset}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((r) => !r)}
      />

      {/* Quick Guided Step Strip for Hospital Power Failure Workflow */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-studioText-muted">
          <span className="font-bold text-studioPrimary">Workflow:</span>
          <span>1. Observe ICU Patient &amp; Staff</span> →{' '}
          <span>2. Simulate Power Failure</span> → <span>3. Watch Nurse &amp; Doctor Respond</span>{' '}
          → <span>4. Apply Solution</span> → <span>5. Before / After</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setViewMode('interior');
              setSelectedFloor(1);
              handleSelectEvent('power_failure');
              setHighlightAffected(true);
              setActiveDrawer('human_impact');
            }}
            className="px-3 py-1 rounded-lg bg-[#D85D65] hover:bg-[#C04850] text-white font-bold text-[11px] transition-colors"
          >
            Simulate Power Failure in ICU
          </button>
          <button
            onClick={() => {
              setViewMode('interior');
              setSelectedFloor(1);
              handleSelectEvent('backup_failure_stress');
              setHighlightAffected(true);
              setActiveDrawer('human_impact');
            }}
            className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] transition-colors"
          >
            Test No-Backup Risk
          </button>
        </div>
      </div>

      {/* Primary 3D Viewport (>70% Focus) */}
      <HospitalTwinCanvas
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
        environmentId="hospital_facility"
        currentEventId={simState.eventId}
        onSelectEvent={handleSelectEvent}
        appliedSolutions={simState.appliedSolutions}
        onApplySolution={handleToggleSolution}
        onOpenHumanImpact={() => {
          setHighlightAffected(true);
          setActiveDrawer('human_impact');
        }}
      />

      {/* Contextual Workspace Drawer: Human Impact / Analysis / Solutions / Before-After */}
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
          environmentId="hospital_facility"
          environmentName="Metropolitan Hospital & ICU Twin"
          report={report}
          howBuiltSummary={catSpec.howBuiltSummary}
          howWorksSummary={catSpec.howWorksSummary}
          currentState={simState}
        />
      )}

      {activeDrawer === 'solutions' && (
        <EngineeringSolutionsPanel
          title="Hospital Clinical & Electrical Continuity"
          solutions={HOSPITAL_SOLUTIONS}
          appliedSolutionIds={simState.appliedSolutions}
          onToggleSolution={handleToggleSolution}
          onCompareBeforeAfter={() => setActiveDrawer('before_after')}
        />
      )}

      {activeDrawer === 'before_after' && (
        <BeforeAfterCompareView
          title="Hospital ICU & Electrical Continuity"
          beforeCaption={`${comparisonStates.unmitigated.eventId.replace('_', ' ')}`}
          afterCaption={`${comparisonStates.mitigated.appliedSolutions.length} Solutions Active`}
          beforeCanvas={
            <HospitalTwinCanvas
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
            <HospitalTwinCanvas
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

      {/* Detailed Infrastructure Room / Component Inspector Modal */}
      {inspectedObj && (
        <ObjectInspectionModal object={inspectedObj} onClose={() => setInspectedObj(null)} />
      )}
    </div>
  );
};
