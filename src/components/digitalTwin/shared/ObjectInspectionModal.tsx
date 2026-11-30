import React, { useEffect } from 'react';
import { InspectableTwinObject } from '../../../types/digitalTwin';
import { X, CheckCircle2, AlertTriangle, Cpu, Wrench, ShieldAlert, Network, Lightbulb } from 'lucide-react';

interface ObjectInspectionModalProps {
  object: InspectableTwinObject | null;
  onClose: () => void;
}

export const ObjectInspectionModal: React.FC<ObjectInspectionModalProps> = ({
  object,
  onClose,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!object) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'alert':
      case 'critical':
        return { bg: 'bg-red-50 text-red-700 border-red-200', text: 'Subsystem Alert', icon: <AlertTriangle className="w-4 h-4 text-red-600" /> };
      case 'warning':
      case 'degraded':
        return { bg: 'bg-amber-50 text-amber-700 border-amber-200', text: 'Telemetry Warning', icon: <AlertTriangle className="w-4 h-4 text-amber-600" /> };
      case 'standby':
      case 'offline':
        return { bg: 'bg-slate-100 text-slate-700 border-slate-200', text: 'Standby / Offline', icon: <CheckCircle2 className="w-4 h-4 text-slate-500" /> };
      default:
        return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'Operational Nominal', icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" /> };
    }
  };
  const statusBadge = getStatusBadge(object.status);
  const specs = object.technicalSpecs || object.specifications || {};

  // Part 15: Structured 6-point Component Explanation
  const purposeText =
    (specs['Purpose'] as string) || object.description;
  const howItWorksText =
    (specs['Engineering Function'] as string) ||
    `Operates within the ${object.category} subsystem using continuous sensor feedback and closed-loop control actuators.`;
  const whyItMattersText =
    `Essential for maintaining structural/operational continuity, efficiency, and human safety across the digital twin.`;
  const failureImpactText =
    object.cascadeRisk ||
    `Degradation triggers automated safety interlocks, reduces system throughput, and shifts downstream load onto backup redundancy.`;
  const connectedSystems =
    (specs['Connected'] as string) ||
    `Supervisory Control Console, Power & Telemetry Bus, Safety Interlocks`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-card-lg shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto border border-white/60 animate-scale-up">
        {/* Modal Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                {object.category}
              </span>
              <div className={`flex items-center space-x-1 text-xs px-2.5 py-0.5 rounded-full border ${statusBadge.bg}`}>
                {statusBadge.icon}
                <span className="font-semibold">{statusBadge.text}</span>
              </div>
            </div>
            <h3 className="text-lg font-extrabold text-conceptText mt-1.5">1. {object.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-conceptText-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 6-Point Component Inspection Body */}
        <div className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 space-y-1">
              <h4 className="font-extrabold uppercase tracking-wider text-[10px] text-blue-700">
                2. Purpose
              </h4>
              <p className="text-slate-700 leading-relaxed">{purposeText}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100 space-y-1">
              <h4 className="font-extrabold uppercase tracking-wider text-[10px] text-indigo-700">
                3. How It Works
              </h4>
              <p className="text-slate-700 leading-relaxed">{howItWorksText}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100 space-y-1">
              <h4 className="font-extrabold uppercase tracking-wider text-[10px] text-emerald-700 flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5" /> 4. Why It Matters
              </h4>
              <p className="text-slate-700 leading-relaxed">{whyItMattersText}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-100 space-y-1">
              <h4 className="font-extrabold uppercase tracking-wider text-[10px] text-rose-700 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> 5. What Happens If It Fails
              </h4>
              <p className="text-slate-700 leading-relaxed">{failureImpactText}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
            <Network className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-extrabold uppercase tracking-wider text-[10px] text-slate-600">
                6. Connected Components
              </h4>
              <p className="text-slate-800 font-semibold mt-0.5">{connectedSystems}</p>
            </div>
          </div>

          {/* Simulated Telemetry Specifications */}
          {Object.keys(specs).length > 0 && (
            <div>
              <div className="flex items-center space-x-1.5 text-xs font-bold text-conceptText mb-2">
                <Cpu className="w-4 h-4 text-cyan-600" />
                <span>Simulated Component Telemetry</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(specs).map(([key, val]) => (
                  <div key={key} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                    <span className="text-[11px] text-slate-500 font-medium">{key}</span>
                    <span className="font-mono font-bold text-conceptText mt-0.5">{String(val)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {object.maintenanceSchedule && (
            <div className="flex items-center justify-between text-xs text-conceptText-muted pt-2 border-t border-gray-100">
              <div className="flex items-center space-x-1.5">
                <Wrench className="w-3.5 h-3.5 text-slate-400" />
                <span>Preventative Calibration:</span>
              </div>
              <span className="font-mono font-semibold text-conceptText">{object.maintenanceSchedule}</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-gray-100 flex items-center justify-between">
          <span className="text-[11px] text-conceptText-muted">
            Simulated engineering specifications (not live sensor hardware).
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-conceptPrimary text-white text-xs font-bold shadow-soft hover:bg-conceptPrimary-hover transition-all"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
