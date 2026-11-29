import React, { useEffect, useState } from 'react';
import {
  EngineeringAnalysisReport,
  ExternalDataSourceInfo,
  TwinEnvironmentId,
} from '../../../types/digitalTwin';
import { getEnvironmentMetadata } from '../../../services/simulationEngines/environmentsCatalog';
import { useProgress } from '../../../context/ProgressContext';
import {
  DataProvenanceBadge,
  ExternalDataSourceAttribution,
} from '../../common/DataProvenanceBadge';
import { AlertCircle, Check, Loader2, Send } from 'lucide-react';

interface EngineeringAnalysisPanelProps {
  environmentId: TwinEnvironmentId;
  environmentName: string;
  report: EngineeringAnalysisReport;
  externalSources?: ExternalDataSourceInfo[];
  howBuiltSummary: string;
  howWorksSummary: string;
  currentState: Record<string, any>;
}

interface StructuredAIResponse {
  observedInformation: string;
  calculatedResults: string;
  simulatedEffects: string;
  hypotheticalHumanImpact: string;
  engineeringInterpretation: string;
  proposedSolution: string;
  limitations: string;
}

export const EngineeringAnalysisPanel: React.FC<EngineeringAnalysisPanelProps> = ({
  environmentId,
  environmentName,
  report,
  externalSources = [],
  howBuiltSummary,
  howWorksSummary,
  currentState,
}) => {
  const { recordTwinSimulation } = useProgress();
  const [question, setQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<StructuredAIResponse | null>(null);
  const [savedReport, setSavedReport] = useState(false);
  const [liveSources, setLiveSources] = useState<ExternalDataSourceInfo[]>(externalSources);
  const [realWeather, setRealWeather] = useState<{
    temperatureC: number | null;
    precipitationMM: number | null;
    windSpeedKmh: number | null;
    observedAtIso: string;
  } | null>(null);
  const [realWeatherError, setRealWeatherError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const meta = getEnvironmentMetadata(environmentId);
    const { lat, lng, name } = meta.geographicLocation;

    async function loadExternalData() {
      const collected: ExternalDataSourceInfo[] = [...externalSources];
      try {
        const wRes = await fetch(
          `/api/external-weather?lat=${lat}&lng=${lng}&region=${encodeURIComponent(name)}`
        );
        if (wRes.ok) {
          const wData = await wRes.json();
          if (active && wData.weather) {
            setRealWeather(wData.weather);
            setRealWeatherError(null);
            if (wData.sourceInfo) collected.push(wData.sourceInfo);
          }
        } else {
          if (active) setRealWeatherError(`Open-Meteo HTTP ${wRes.status}`);
        }
      } catch {
        if (active) setRealWeatherError('Offline / unreachable');
      }

      try {
        const nRes = await fetch('/api/nasa-events');
        if (nRes.ok) {
          const nData = await nRes.json();
          if (active && nData.sourceInfo) {
            collected.push(nData.sourceInfo);
          }
        }
      } catch {
        // Ignore silent failure, keep transparent source list
      }

      if (active) setLiveSources(collected);
    }

    loadExternalData();
    return () => {
      active = false;
    };
  }, [environmentId, externalSources]);

  const handleSaveToProgress = async () => {
    await recordTwinSimulation({
      environmentId,
      environmentName,
      eventId: report.event,
      solutionsApplied: Array.isArray(currentState.appliedSolutions)
        ? currentState.appliedSolutions
        : Array.isArray(currentState.deployedSolutions)
        ? currentState.deployedSolutions
        : [],
      severity: report.severity,
      summaryNote: report.beforeAfterSummary.afterValue,
    });
    setSavedReport(true);
    setTimeout(() => setSavedReport(false), 3000);
  };

  const sampleQuestions = [
    'Why did this failure cascade occur?',
    'How does backup infrastructure protect humans here?',
    'What are the limitations of the current solution?',
  ];

  const handleAskAI = async (customQ?: string) => {
    const q = (customQ || question).trim();
    if (!q || aiLoading) return;
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/engineering-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          environmentId,
          environmentName,
          question: q,
          report,
          currentState,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error ||
            'Live AI analysis unavailable. Check server-side GEMINI_API_KEY configuration.'
        );
      }
      setAiResult(data.analysis);
    } catch (err: any) {
      setAiError(err.message || 'Unable to retrieve AI engineering analysis.');
    } finally {
      setAiLoading(false);
    }
  };

  const severityStyles: Record<EngineeringAnalysisReport['severity'], string> = {
    Normal: 'bg-emerald-50 text-studioSuccess border-emerald-200',
    Moderate: 'bg-amber-50 text-amber-800 border-amber-200',
    High: 'bg-orange-50 text-orange-800 border-orange-200',
    Critical: 'bg-[#FDEEEF] text-studioDanger border-studioDanger/30',
  };

  return (
    <div className="bg-white rounded-card border border-slate-200 p-5 shadow-soft space-y-5">
      {/* Header & Five Core Questions Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-extrabold text-studioText">
            Engineering Impact Analysis Report — {environmentName}
          </h3>
          <p className="text-[11px] text-studioText-muted">
            Deterministic simulation calculations and simplified educational engineering models. Not a certified safety design.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSaveToProgress}
            className={`px-3 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 transition-colors ${
              savedReport
                ? 'bg-emerald-50 text-studioSuccess border-emerald-200'
                : 'bg-studioBg hover:bg-slate-200 text-studioText border-slate-200'
            }`}
          >
            {savedReport && <Check className="w-3.5 h-3.5" />}
            <span>{savedReport ? 'Saved to My Progress' : 'Save Simulation'}</span>
          </button>
          <span
            className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${
              severityStyles[report.severity]
            }`}
          >
            SEVERITY: {report.severity.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Real-World Regional Context Bar (Strictly labelled REAL, never faked) */}
      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <DataProvenanceBadge type="REAL" compact />
          <span className="font-bold text-studioText">External Regional Weather (Open-Meteo):</span>
          {realWeather ? (
            <span className="font-mono text-studioText">
              {realWeather.temperatureC ?? 'N/A'}°C | Precip: {realWeather.precipitationMM ?? 0} mm | Wind:{' '}
              {realWeather.windSpeedKmh ?? 'N/A'} km/h
            </span>
          ) : (
            <span className="text-studioText-muted">
              {realWeatherError || 'Fetching live public meteorological observation...'}
            </span>
          )}
        </div>
        <span className="text-[10px] text-studioText-muted">
          Simulation inputs remain independently controllable above.
        </span>
      </div>

      {/* Questions 1 & 2: How It Is Built & How It Works */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-studioBg border border-slate-200 space-y-1">
          <div className="font-bold text-[10px] uppercase tracking-wider text-studioPrimary">
            1. How Is This Infrastructure Built?
          </div>
          <p className="text-studioText leading-relaxed">{howBuiltSummary}</p>
        </div>
        <div className="p-3 rounded-xl bg-studioBg border border-slate-200 space-y-1">
          <div className="font-bold text-[10px] uppercase tracking-wider text-studioPrimary">
            2. How Does It Actually Work?
          </div>
          <p className="text-studioText leading-relaxed">{howWorksSummary}</p>
        </div>
      </div>

      {/* Calculated Metrics Bar with Provenance */}
      {report.calculatedMetrics.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {report.calculatedMetrics.map((m, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-bold uppercase text-studioText-muted truncate">
                  {m.label}
                </span>
                <DataProvenanceBadge type={m.provenance} compact />
              </div>
              <div className="text-base font-black font-mono text-studioText">{m.value}</div>
              {m.formulaUsed && (
                <div className="text-[10px] font-mono text-studioText-muted break-words">
                  {m.formulaUsed}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 9-Part Structured Engineering Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-studioBg border border-slate-200">
          <div className="text-[10px] font-extrabold uppercase text-studioText-muted mb-1">
            EVENT
          </div>
          <p className="font-semibold text-studioText">{report.event}</p>
        </div>

        <div className="p-3 rounded-xl bg-studioBg border border-slate-200">
          <div className="text-[10px] font-extrabold uppercase text-studioText-muted mb-1">
            CAUSE
          </div>
          <p className="text-studioText leading-relaxed">{report.cause}</p>
        </div>

        <div className="p-3 rounded-xl bg-studioBg border border-slate-200">
          <div className="text-[10px] font-extrabold uppercase text-studioText-muted mb-1">
            AFFECTED INFRASTRUCTURE
          </div>
          <ul className="list-disc list-inside text-studioText space-y-0.5">
            {report.affectedInfrastructure.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="p-3 rounded-xl bg-studioBg border border-slate-200">
          <div className="text-[10px] font-extrabold uppercase text-studioText-muted mb-1">
            PHYSICAL IMPACT
          </div>
          <p className="text-studioText leading-relaxed">{report.physicalImpact}</p>
        </div>

        <div className="p-3 rounded-xl bg-studioBg border border-slate-200">
          <div className="text-[10px] font-extrabold uppercase text-studioText-muted mb-1">
            HUMAN IMPACT
          </div>
          <p className="text-studioText leading-relaxed">{report.humanImpactSummary}</p>
        </div>

        <div className="p-3 rounded-xl bg-studioBg border border-slate-200">
          <div className="text-[10px] font-extrabold uppercase text-studioText-muted mb-1">
            SEVERITY SCALE EXPLANATION
          </div>
          <p className="text-studioText leading-relaxed">{report.severityExplanation}</p>
        </div>

        <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
          <div className="text-[10px] font-extrabold uppercase text-studioSuccess mb-1">
            ENGINEERING SOLUTION
          </div>
          <p className="text-studioText leading-relaxed">{report.engineeringSolution}</p>
        </div>

        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
          <div className="text-[10px] font-extrabold uppercase text-amber-800 mb-1">
            LIMITATIONS
          </div>
          <p className="text-studioText leading-relaxed">{report.limitations}</p>
        </div>

        <div className="p-3 rounded-xl bg-[#EBEEF8] border border-studioPrimary/25">
          <div className="text-[10px] font-extrabold uppercase text-studioPrimary mb-1">
            BEFORE / AFTER ({report.beforeAfterSummary.beforeMetricLabel})
          </div>
          <div className="font-mono font-bold text-studioText text-xs">
            Before: {report.beforeAfterSummary.beforeValue} → After:{' '}
            {report.beforeAfterSummary.afterValue}
          </div>
          <p className="text-[11px] text-studioText-muted mt-1">
            {report.beforeAfterSummary.netChangeExplanation}
          </p>
        </div>
      </div>

      {/* Documented Model Assumptions */}
      {report.assumptions.length > 0 && (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-studioText-muted">
          <span className="font-bold text-studioText mr-1.5">Documented Model Assumptions:</span>
          {report.assumptions.join(' • ')}
        </div>
      )}

      {/* External Data Source Provenance */}
      <ExternalDataSourceAttribution sources={liveSources} />

      {/* Section 13: AI Engineering Analysis Query */}
      <div className="p-4 rounded-xl bg-studioBg border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-extrabold text-studioText">
              Ask AI Engineering Analyst
            </h4>
            <p className="text-[11px] text-studioText-muted">
              Uses calculated simulation values and separates observed, calculated, simulated, and hypothetical outputs.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {sampleQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => {
                setQuestion(q);
                handleAskAI(q);
              }}
              className="px-2.5 py-1 rounded bg-white border border-slate-200 hover:border-studioPrimary text-[11px] font-medium text-studioText"
            >
              {q}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
            placeholder="Ask an engineering question about this simulation..."
            className="flex-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-studioText outline-none focus:border-studioPrimary"
          />
          <button
            onClick={() => handleAskAI()}
            disabled={aiLoading || !question.trim()}
            className="px-4 py-2 rounded-lg bg-studioPrimary hover:bg-studioPrimary-hover disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Analyze</span>
          </button>
        </div>

        {aiError && (
          <div className="p-3 rounded-lg bg-[#FDEEEF] border border-studioDanger/30 text-xs text-studioDanger flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <strong>AI Service Notice:</strong> {aiError}
            </div>
          </div>
        )}

        {aiResult && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-white border border-slate-200">
              <strong className="text-studioPrimary uppercase text-[10px]">Observed Information</strong>
              <p className="text-studioText mt-0.5">{aiResult.observedInformation}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200">
              <strong className="text-studioPrimary uppercase text-[10px]">Calculated Results</strong>
              <p className="text-studioText mt-0.5">{aiResult.calculatedResults}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200">
              <strong className="text-studioSecondary-dark uppercase text-[10px]">Simulated Effects</strong>
              <p className="text-studioText mt-0.5">{aiResult.simulatedEffects}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200">
              <strong className="text-amber-700 uppercase text-[10px]">Hypothetical Human Impact</strong>
              <p className="text-studioText mt-0.5">{aiResult.hypotheticalHumanImpact}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200">
              <strong className="text-studioText uppercase text-[10px]">Engineering Interpretation</strong>
              <p className="text-studioText mt-0.5">{aiResult.engineeringInterpretation}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
              <strong className="text-studioSuccess uppercase text-[10px]">Proposed Solution &amp; Limitations</strong>
              <p className="text-studioText mt-0.5">
                {aiResult.proposedSolution} — <em>Limitations: {aiResult.limitations}</em>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
