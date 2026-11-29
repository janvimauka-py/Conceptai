import React, { useMemo, useState } from 'react';
import {
  EngineeringAnalysisReport,
  EngineeringEventOption,
  EngineeringSolutionSpec,
  HumanCharacterSpec,
  HumanImpactStage,
  InspectableTwinObject,
  QualityPreset,
  SmartCityState,
  TwinEnvironmentId,
} from '../../../types/digitalTwin';
import {
  CITY_SCENARIOS,
  computeCitySimulation,
  ENGINEERING_SOLUTIONS,
  INITIAL_CITY_STATE,
} from '../../../services/simulationEngines/citySimulationEngine';
import { computeRationalRunoff } from '../../../services/simulationEngines/engineeringMathEngine';
import { getCategoryForEnvironment } from '../../../services/simulationEngines/infrastructureLibrary';
import { CommonControlPanel } from '../engine/CommonControlPanel';
import { HumanImpactPanel } from '../engine/HumanImpactPanel';
import { EngineeringAnalysisPanel } from '../engine/EngineeringAnalysisPanel';
import { EngineeringSolutionsPanel } from '../engine/EngineeringSolutionsPanel';
import { BeforeAfterCompareView, ComparisonMetricRow } from '../comparison/BeforeAfterCompareView';
import { SmartCityCanvas } from './SmartCityCanvas';
import { SmartCityControls } from './SmartCityControls';
import { ObjectInspectionModal } from '../shared/ObjectInspectionModal';
import { UniversalProblemSolutionPanel } from '../engine/UniversalProblemSolutionPanel';

interface SmartCityExperienceProps {
  onSelectEnvironment: (env: TwinEnvironmentId) => void;
}

export const SmartCityExperience: React.FC<SmartCityExperienceProps> = ({
  onSelectEnvironment,
}) => {
  const [cityState, setCityState] = useState<SmartCityState>(INITIAL_CITY_STATE);
  const [selectedEventId, setSelectedEventId] = useState<string>('normal');
  const [humanStage, setHumanStage] = useState<HumanImpactStage>('NORMAL');
  const [isRunning, setIsRunning] = useState(true);
  const [viewMode, setViewMode] = useState<'exterior' | 'interior'>('exterior');
  const [activeDrawer, setActiveDrawer] = useState<
    'none' | 'human_impact' | 'analysis' | 'solutions' | 'before_after'
  >('none');
  const [showSliders, setShowSliders] = useState(false);
  const [selectedCharId, setSelectedCharId] = useState<string | null>('city_commuter');
  const [highlightAffected, setHighlightAffected] = useState(false);
  const [inspectedObj, setInspectedObj] = useState<InspectableTwinObject | null>(null);
  const [qualityPreset, setQualityPreset] = useState<QualityPreset>('standard');
  const [reducedMotion, setReducedMotion] = useState(false);

  const catSpec = getCategoryForEnvironment('smart_city');

  const eventsList: EngineeringEventOption[] = useMemo(() => {
    const extra: EngineeringEventOption[] = [
      {
        id: 'congestion',
        title: 'Traffic Artery Signal Bottleneck & Gridlock',
        category: 'Urban Mobility',
        shortDescription: 'Red arterial signal lock increases congestion and vehicular particulate AQI.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
      {
        id: 'high_pollution',
        title: 'Thermal Inversion & Air Pollution Episode',
        category: 'Air Quality',
        shortDescription: 'Particulate dispersion stalls, raising PM2.5 / AQI across downtown parks and schools.',
        provenance: 'HYPOTHETICAL',
        initialParameters: {},
      },
    ];
    const base: EngineeringEventOption[] = CITY_SCENARIOS.map((sc) => ({
      id: sc.id,
      title: sc.name,
      category: 'Environmental Impact',
      shortDescription: sc.description,
      provenance: 'HYPOTHETICAL',
      initialParameters: {},
    }));
    return [...base, ...extra];
  }, []);

  const solutionsList: EngineeringSolutionSpec[] = useMemo(
    () =>
      ENGINEERING_SOLUTIONS.map((s) => ({
        id: s.id,
        title: s.title,
        category: s.category,
        description: s.description,
        whatChangesIn3D: s.physicalImpact,
        limitations: `Cost Tier: ${s.costTier} — educational regional mitigation model; continuous maintenance required.`,
      })),
    []
  );

  const runoffCalc = useMemo(() => {
    const hasPermeable = (cityState.deployedSolutions || []).includes('permeable_drainage');
    return computeRationalRunoff({
      runoffCoefficientC: hasPermeable ? 0.56 : 0.85,
      rainfallIntensityMMHr: cityState.rainfallMMHr,
      catchmentAreaHectares: 35,
      drainageCapacityM3s: hasPermeable ? 9.8 : 4.5,
      durationMinutes: 60,
      retentionVolumeM3: hasPermeable ? 3500 : 0,
    });
  }, [cityState.rainfallMMHr, cityState.deployedSolutions]);

  const characters: HumanCharacterSpec[] = useMemo(() => {
    const flooded = cityState.floodWaterLevelM >= 0.45;
    const outage = cityState.activeScenario === 'power_outage' || cityState.gridPowerDemandKW < 200;
    const polluted = cityState.airQualityIndex > 120;
    const heat = cityState.ambientTempC >= 37;
    const fixed =
      cityState.deployedSolutions.length > 0 && cityState.detectedFailures.length === 0;

    return [
      {
        id: 'city_commuter',
        label: 'Transit Commuters (Crosswalk)',
        role: 'Urban Pedestrians & Bus Riders',
        roleType: 'resident',
        locationLabel: 'Main Boulevard Crosswalk (-6, 0)',
        floorIndex: 0,
        position: [-3.2, 0.15, 2.2],
        status: flooded || polluted ? (fixed ? 'improved' : 'attention') : 'normal',
        statusLabel:
          flooded || polluted ? (fixed ? 'Improved condition after solution' : 'Attention required') : 'Normal',
        situation: flooded
          ? `Lower boulevard inundated (${cityState.floodWaterLevelM}m); pedestrians rerouted via raised sidewalks & flyover.`
          : polluted
          ? `Elevated AQI (${cityState.airQualityIndex}) increases respiratory caution near intersections.`
          : 'Crossing intersection safely on public transit schedule.',
        affectedSystems: ['Road Drainage', 'Traffic Signals', 'Public Transit'],
        supportAvailable: 'Elevated sidewalks & smart dynamic green-wave signal control.',
        animationMode: flooded ? 'walk' : 'idle',
      },
      {
        id: 'city_school_students',
        label: 'Municipal School Occupants',
        role: 'Students & Teachers',
        roleType: 'student',
        locationLabel: 'School Front Courtyard (-16, -13)',
        floorIndex: 0,
        position: [-16.2, 0.15, -12.8],
        facingYaw: 0.3,
        status: outage || heat || polluted ? (fixed ? 'improved' : 'attention') : 'normal',
        statusLabel:
          outage || heat || polluted
            ? fixed
              ? 'Improved condition after solution'
              : 'Attention required'
            : 'Normal',
        situation: heat
          ? `Ambient heat (${cityState.ambientTempC}°C) stresses cooling without shade canopy.`
          : outage
          ? 'School HVAC & lighting interrupted; emergency assembly procedures ready.'
          : 'Attending classes comfortably.',
        affectedSystems: ['Substation Feeder', 'Potable Water Mains', 'HVAC Cooling'],
        supportAvailable: 'Microgrid BESS & tree-shaded urban corridors.',
        animationMode: 'idle',
      },
      {
        id: 'city_grid_engineer',
        label: 'Substation Grid Engineer',
        role: 'High-Voltage Utility Engineer',
        roleType: 'engineer',
        locationLabel: '400kV Substation Yard (-19, 8)',
        floorIndex: 0,
        position: [-16.2, 0.15, 8.2],
        status:
          cityState.detectedFailures.some((f) => f.componentId === 'grid_substation')
            ? 'critical'
            : fixed
            ? 'improved'
            : 'normal',
        statusLabel:
          cityState.detectedFailures.some((f) => f.componentId === 'grid_substation')
            ? 'Simulated critical impact'
            : fixed
            ? 'Improved condition after solution'
            : 'Normal',
        situation:
          cityState.detectedFailures.some((f) => f.componentId === 'grid_substation')
            ? `Inspecting transformer thermal state (${cityState.transformerTempC}°C) and deploying flood protection berm.`
            : 'Monitoring load balance between wind/solar generation and municipal feeders.',
        affectedSystems: ['400kV Substation', 'Transmission Lines', 'Microgrid BESS'],
        supportAvailable: 'Automated SCADA circuit breakers and backup battery containers.',
        animationMode: 'work',
      },
      {
        id: 'city_emergency_responder',
        label: 'Municipal Emergency Crew',
        role: 'Flood & Utility Responder',
        roleType: 'responder',
        locationLabel: cityState.pipelineLeakActive ? 'Main Rupture Trench (-6, 5)' : 'Park & Hospital Road',
        floorIndex: 0,
        position: cityState.pipelineLeakActive ? [-4.8, 0.15, 4.8] : [-10.0, 0.15, -3.5],
        status: flooded || cityState.pipelineLeakActive ? (fixed ? 'improved' : 'attention') : 'normal',
        statusLabel:
          flooded || cityState.pipelineLeakActive
            ? fixed
              ? 'Improved condition after solution'
              : 'Attention required'
            : 'Normal',
        situation: cityState.pipelineLeakActive
          ? 'Closing isolated street gate valve and directing traffic clear of ruptured water trench.'
          : 'Coordinating bridge wind closures & emergency stormwater pumping.',
        staffResponse: 'Closes ruptured section valve and sets emergency detours.',
        recommendedSolution: 'SCADA Isolation & Bypass Valve + Permeable Drainage.',
        affectedSystems: ['Underground Water Mains', 'Hospital Access', 'Cable Bridge'],
        supportAvailable: 'SCADA bypass valves & mobile sump pumping equipment.',
        animationMode: 'assist',
      },
      {
        id: 'city_downtown_resident',
        label: 'Downtown Neighborhood Residents',
        role: 'Urban Residents & Shopkeepers',
        roleType: 'resident',
        locationLabel: 'East Boulevard Sidewalk',
        floorIndex: 0,
        position: [7.8, 0.15, 6.4],
        targetPosition: flooded ? [9.8, 0.15, 8.2] : [7.8, 0.15, 6.4],
        facingYaw: -0.5,
        status: flooded || outage || heat || polluted ? (fixed ? 'improved' : 'attention') : 'normal',
        statusLabel:
          flooded || outage || heat || polluted
            ? fixed
              ? 'Improved condition after solution'
              : 'Attention required'
            : 'Normal',
        situation: outage
          ? 'Commercial stores and apartments rely on municipal microgrid transfer while street lighting dims.'
          : polluted
          ? 'High urban particulate AQI increases reliance on transit green zones.'
          : 'Walking along downtown retail sidewalks cleanly.',
        staffResponse: 'Neighborhood liaison distributes alerts and cooling center directions.',
        recommendedSolution: 'Microgrid BESS Storage & Urban Green Corridors.',
        affectedSystems: ['District Feeder', 'Streetlights', 'Water Mains'],
        supportAvailable: 'Municipal neighborhood alerts & cooling shelters active.',
        animationMode: 'walk',
      },
    ];
  }, [cityState]);

  const report: EngineeringAnalysisReport = useMemo(() => {
    const firstFailure = cityState.detectedFailures[0];
    return {
      event:
        CITY_SCENARIOS.find((s) => s.id === cityState.activeScenario)?.name ||
        (selectedEventId !== 'normal' ? selectedEventId.replace('_', ' ').toUpperCase() : 'Normal Urban Equilibrium'),
      cause: firstFailure
        ? firstFailure.physicalCause
        : `Ambient ${cityState.ambientTempC}°C, rainfall ${cityState.rainfallMMHr} mm/hr, wind ${cityState.windSpeedKmh} km/h within design limits.`,
      affectedInfrastructure:
        cityState.detectedFailures.length > 0
          ? cityState.detectedFailures.map((f) => f.componentName)
          : ['Roads, Bridge, Tunnel, Substation, Water Reservoir, Wind/Solar Nominal'],
      physicalImpact: firstFailure
        ? firstFailure.physicalEffect
        : 'Surface runoff, structural wind sway, transformer core temperature, and water pressure remain nominal.',
      humanImpactSummary:
        'Residents, school occupants, commuters, grid engineers, and emergency responders are modeled to show how power, drainage, and road access directly affect daily safety.',
      severity:
        cityState.health === 'critical'
          ? 'Critical'
          : cityState.health === 'warning'
          ? 'High'
          : 'Normal',
      severityExplanation:
        'Evaluated across flood surge depth (m), transformer winding temp (°C), bridge sway (mm), and potable mains PSI.',
      engineeringSolution:
        cityState.deployedSolutions.length > 0
          ? `Applied: ${cityState.deployedSolutions.join(', ').replace(/_/g, ' ')}.`
          : 'Deploy permeable drainage culverts, substation flood berms, Microgrid BESS, bridge dampers, or pipeline bypass valves.',
      limitations:
        'Regional district scale model using steady-state Rational runoff Q = C × I × A and simplified grid balancing.',
      beforeAfterSummary: {
        beforeMetricLabel: 'Urban Failures & Runoff',
        beforeValue: `${cityState.detectedFailures.length} active failure(s) | ${cityState.floodWaterLevelM}m flood`,
        afterValue:
          cityState.deployedSolutions.length > 0
            ? `${cityState.detectedFailures.length} remaining | ${cityState.floodWaterLevelM}m flood`
            : 'Deploy Engineering Solutions',
        netChangeExplanation:
          'Integrating permeable surfaces, structural damping, substation berms, and BESS eliminates cascade failures.',
      },
      calculatedMetrics: [
        {
          label: 'Peak Storm Runoff (Q)',
          value: `${runoffCalc.peakRunoffM3s} m³/s`,
          formulaUsed: runoffCalc.formulaString,
          provenance: 'ESTIMATED',
        },
        {
          label: 'Floodwater Surge',
          value: `+${cityState.floodWaterLevelM} m`,
          provenance: 'SIMULATED',
        },
        {
          label: 'Transformer Core',
          value: `${cityState.transformerTempC} °C`,
          provenance: 'SIMULATED',
        },
        {
          label: 'Bridge Resonant Sway',
          value: `${cityState.bridgeSwayMM} mm`,
          provenance: 'ESTIMATED',
        },
      ],
      assumptions: runoffCalc.assumptions,
    };
  }, [cityState, selectedEventId, runoffCalc]);

  const handleSelectEvent = (eventId: string) => {
    setSelectedEventId(eventId);
    if (eventId === 'normal') {
      setCityState(INITIAL_CITY_STATE);
      setHumanStage('NORMAL');
      return;
    }
    const found = CITY_SCENARIOS.find((s) => s.id === eventId);
    if (found) {
      setCityState((prev) => computeCitySimulation(found.apply(prev)));
    } else if (eventId === 'congestion') {
      setCityState((prev) =>
        computeCitySimulation({
          ...prev,
          trafficDensity: 92,
          trafficSignalState: 'red',
          activeScenario: 'congestion',
        })
      );
    } else if (eventId === 'high_pollution') {
      setCityState((prev) =>
        computeCitySimulation({
          ...prev,
          activeScenario: 'high_pollution',
        })
      );
    }
    setHumanStage(cityState.deployedSolutions.length > 0 ? 'SOLUTION' : 'EVENT');
  };

  const handleToggleSolution = (solId: string) => {
    setCityState((prev) => {
      const curr = prev.deployedSolutions || [];
      const next = curr.includes(solId) ? curr.filter((x) => x !== solId) : [...curr, solId];
      return computeCitySimulation({ ...prev, deployedSolutions: next });
    });
    setHumanStage('SOLUTION');
  };

  const comparisonStates = useMemo(() => {
    const baseEvt = selectedEventId === 'normal' ? 'flash_flood' : selectedEventId;
    const found = CITY_SCENARIOS.find((s) => s.id === baseEvt) || CITY_SCENARIOS[0];
    const unmitigated = computeCitySimulation({ ...found.apply(INITIAL_CITY_STATE), deployedSolutions: [] });
    const mitigated = computeCitySimulation({
      ...unmitigated,
      deployedSolutions:
        cityState.deployedSolutions.length > 0
          ? cityState.deployedSolutions
          : ENGINEERING_SOLUTIONS.map((s) => s.id),
    });

    const rows: ComparisonMetricRow[] = [
      {
        label: 'Detected Infrastructure Failures',
        beforeEvent: '0 Failures',
        duringEvent: `${unmitigated.detectedFailures.length} Active Failure(s)`,
        afterSolution: `${mitigated.detectedFailures.length} Active Failure(s)`,
        provenance: 'SIMULATED',
      },
      {
        label: 'Floodwater Surge Depth',
        beforeEvent: '0.00 m',
        duringEvent: `+${unmitigated.floodWaterLevelM} m`,
        afterSolution: `+${mitigated.floodWaterLevelM} m`,
        provenance: 'ESTIMATED',
      },
      {
        label: 'Substation Transformer Temp',
        beforeEvent: '48 °C',
        duringEvent: `${unmitigated.transformerTempC} °C`,
        afterSolution: `${mitigated.transformerTempC} °C`,
        provenance: 'SIMULATED',
      },
      {
        label: 'Water Mains Pressure',
        beforeEvent: '64 PSI',
        duringEvent: `${unmitigated.waterPressurePSI} PSI`,
        afterSolution: `${mitigated.waterPressurePSI} PSI`,
        provenance: 'ESTIMATED',
      },
    ];

    return { unmitigated, mitigated, rows };
  }, [selectedEventId, cityState.deployedSolutions]);

  return (
    <div className="space-y-4 pb-12">
      <CommonControlPanel
        environmentId="smart_city"
        onSelectEnvironment={onSelectEnvironment}
        events={eventsList}
        selectedEventId={selectedEventId}
        onSelectEvent={handleSelectEvent}
        isRunning={isRunning}
        onStart={() => setIsRunning(true)}
        onPause={() => setIsRunning(false)}
        onReset={() => {
          setCityState(INITIAL_CITY_STATE);
          setSelectedEventId('normal');
          setHumanStage('NORMAL');
        }}
        viewMode={viewMode}
        onToggleInfrastructureView={() =>
          setViewMode((v) => (v === 'exterior' ? 'interior' : 'exterior'))
        }
        showUnderground={cityState.showUndergroundXRay}
        onToggleUnderground={() =>
          setCityState((prev) =>
            computeCitySimulation({ ...prev, showUndergroundXRay: !prev.showUndergroundXRay })
          )
        }
        activeDrawer={activeDrawer}
        onSelectDrawer={(d) => {
          setActiveDrawer(d);
          if (d === 'human_impact') setHighlightAffected(true);
        }}
        solutionsCount={ENGINEERING_SOLUTIONS.length}
        appliedSolutionsCount={(cityState.deployedSolutions || []).length}
        qualityPreset={qualityPreset}
        onChangeQuality={setQualityPreset}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((r) => !r)}
      />

      <div className="flex justify-end">
        <button
          onClick={() => setShowSliders((s) => !s)}
          className="px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-studioPrimary hover:bg-slate-50"
        >
          {showSliders ? 'Hide Detailed Weather & Parameter Sliders' : 'Open Physical Weather & Parameter Sliders'}
        </button>
      </div>

      <SmartCityCanvas
        state={cityState}
        onSelectObject={(obj) => setInspectedObj(obj)}
        onToggleXRay={() =>
          setCityState((prev) =>
            computeCitySimulation({ ...prev, showUndergroundXRay: !prev.showUndergroundXRay })
          )
        }
        characters={characters}
        selectedCharacterId={selectedCharId}
        onSelectCharacter={(c) => {
          setSelectedCharId(c.id);
          setHighlightAffected(true);
          setActiveDrawer('human_impact');
        }}
        onClearCharacter={() => setSelectedCharId(null)}
        highlightAffected={highlightAffected}
        onToggleHighlightAffected={() => setHighlightAffected((h) => !h)}
        onOpenSolutions={() => setActiveDrawer('solutions')}
        viewMode={viewMode}
        qualityPreset={qualityPreset}
        reducedMotion={reducedMotion}
      />

      {/* Universal Real-World Problems -> Explanations -> Solutions System */}
      <UniversalProblemSolutionPanel
        environmentId="smart_city"
        currentEventId={selectedEventId}
        onSelectEvent={handleSelectEvent}
        appliedSolutions={cityState.deployedSolutions || []}
        onApplySolution={handleToggleSolution}
        onOpenHumanImpact={() => {
          setHighlightAffected(true);
          setActiveDrawer('human_impact');
        }}
      />

      {showSliders && (
        <SmartCityControls
          state={cityState}
          onChangeState={(updater) => setCityState((prev) => computeCitySimulation(updater(prev)))}
        />
      )}

      {activeDrawer === 'human_impact' && (
        <HumanImpactPanel
          stage={humanStage}
          onSelectStage={setHumanStage}
          characters={characters}
          selectedCharacterId={selectedCharId}
          onSelectCharacter={(c) => setSelectedCharId(c.id)}
          stageNarrative="Simulated city residents, commuters, school occupants, substation engineers, and responders demonstrate urban service dependencies during floods, blackouts, and heatwaves."
        />
      )}

      {activeDrawer === 'analysis' && (
        <EngineeringAnalysisPanel
          environmentId="smart_city"
          environmentName="Smart City & Regional Civil Infrastructure Twin"
          report={report}
          howBuiltSummary={catSpec.howBuiltSummary}
          howWorksSummary={catSpec.howWorksSummary}
          currentState={cityState}
        />
      )}

      {activeDrawer === 'solutions' && (
        <EngineeringSolutionsPanel
          title="Urban Hydrology, Grid & Structural Solutions"
          solutions={solutionsList}
          appliedSolutionIds={cityState.deployedSolutions || []}
          onToggleSolution={handleToggleSolution}
          onCompareBeforeAfter={() => setActiveDrawer('before_after')}
        />
      )}

      {activeDrawer === 'before_after' && (
        <BeforeAfterCompareView
          title="Smart City Resilience Comparison"
          beforeCaption="Event Unmitigated"
          afterCaption={`${comparisonStates.mitigated.deployedSolutions.length} Engineering Solutions Deployed`}
          beforeCanvas={
            <SmartCityCanvas
              state={comparisonStates.unmitigated}
              onSelectObject={() => {}}
              compactMode
            />
          }
          afterCanvas={
            <SmartCityCanvas
              state={comparisonStates.mitigated}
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
