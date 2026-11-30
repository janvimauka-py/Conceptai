import React from 'react';
import { HeartPulse, AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react';
import { MedicalInfo } from '../../types/universalAI';

interface MedicalGuidanceViewerProps {
  medicalInfo: MedicalInfo;
  title?: string;
}

export const MedicalGuidanceViewer: React.FC<MedicalGuidanceViewerProps> = ({
  medicalInfo,
  title = 'Health Assessment & Guidance',
}) => {
  return (
    <div className="space-y-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30 p-5 md:p-6 shadow-xl backdrop-blur-md text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
            <HeartPulse className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">{title}</h3>
            <p className="text-[11px] text-emerald-400/80 font-medium">
              Evidence-based supportive guidance • Not a clinical diagnosis
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-950/80 text-emerald-300 border border-emerald-800/60">
          Triage Guide
        </span>
      </div>

      {/* Symptom Clarification Questions */}
      {medicalInfo.symptomQuestions && medicalInfo.symptomQuestions.length > 0 && (
        <div className="space-y-2 rounded-xl bg-slate-950/70 p-4 border border-slate-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
            <span>Key Questions to Clarify Your Condition:</span>
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {medicalInfo.symptomQuestions.map((q, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-sky-400 font-bold shrink-0">{idx + 1}.</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Self-Care & Recovery Steps */}
      {medicalInfo.selfCareSteps && medicalInfo.selfCareSteps.length > 0 && (
        <div className="space-y-2 rounded-xl bg-slate-950/70 p-4 border border-slate-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>General Self-Care & Supportive Measures:</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {medicalInfo.selfCareSteps.map((step, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2 text-xs"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                <span className="text-slate-300">{step}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Emergency Red-Flag Warning Signs */}
      {medicalInfo.warningSigns && medicalInfo.warningSigns.length > 0 && (
        <div className="space-y-2 rounded-xl bg-rose-950/40 p-4 border border-rose-800/60 text-rose-200">
          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Seek Urgent Medical Attention If You Experience:</span>
          </h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {medicalInfo.warningSigns.map((sign, idx) => (
              <li key={idx} className="flex items-start gap-2 bg-rose-950/60 p-2 rounded-lg border border-rose-900/60">
                <span className="text-rose-400 font-bold shrink-0">⚠️</span>
                <span className="text-rose-100 font-medium">{sign}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Clinical Disclaimer */}
      <div className="flex items-start gap-2 rounded-xl bg-slate-950/80 p-3 border border-slate-800 text-[11px] text-slate-400">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-300">Medical Disclaimer: </strong>
          {medicalInfo.disclaimer ||
            'ConceptAI is an AI educational assistant. This information is for general learning and wellness awareness only and does not replace professional diagnosis, treatment, or clinical consultation. Always consult a qualified physician for symptoms or emergencies.'}
        </p>
      </div>
    </div>
  );
};
