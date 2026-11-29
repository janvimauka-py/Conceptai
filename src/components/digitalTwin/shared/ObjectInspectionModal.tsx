import React, { useEffect } from 'react';
import { InspectableTwinObject } from '../../../types/digitalTwin';
import { X, CheckCircle2, AlertTriangle, Cpu, Wrench, ShieldAlert } from 'lucide-react';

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-card-lg shadow-2xl w-full max-w-lg overflow-hidden border border-white/60 animate-scale-up">
        {/* Modal Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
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
            <h3 className="text-lg font-bold text-conceptText mt-1.5">{object.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-conceptText-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 space-y-5">
          {/* Component Description */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-conceptText-muted mb-1.5">
              Functional Description
            </h4>
            <p className="text-xs text-conceptText leading-relaxed">
              {object.description}
            </p>
          </div>

          {/* Technical Specifications Table */}
          {Object.keys(specs).length > 0 && (
            <div>
              <div className="flex items-center space-x-1.5 text-xs font-bold text-conceptText mb-2">
                <Cpu className="w-4 h-4 text-cyan-600" />
                <span>Deterministic Engineering Specifications</span>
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

          {/* Cascade Failure Risk Assessment */}
          {object.cascadeRisk && (
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-1">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-900">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>Cascade Anomaly Risk</span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                {object.cascadeRisk}
              </p>
            </div>
          )}

          {/* Maintenance / Verification Schedule */}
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
            Telemetry streamed via deterministic local physics engine.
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
