import React, { useEffect } from 'react';
import { InspectableTwinObject } from '../../../types/digitalTwin';
import { X, Sparkles, Activity, CheckCircle2, AlertTriangle } from 'lucide-react';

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

  const statusBadge = {
    nominal: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'Operational Nominal', icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" /> },
    warning: { bg: 'bg-amber-50 text-amber-700 border-amber-200', text: 'Telemetry Warning', icon: <AlertTriangle className="w-4 h-4 text-amber-600" /> },
    alert: { bg: 'bg-red-50 text-red-700 border-red-200', text: 'Subsystem Alert', icon: <AlertTriangle className="w-4 h-4 text-red-600" /> },
  }[object.status];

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
            className="p-1.5 rounded-full hover:bg-slate-100 text-conceptText-muted hover:text-conceptText transition-all"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-conceptText leading-relaxed">
            {object.description}
          </p>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="text-xs font-bold uppercase text-conceptText-muted flex items-center space-x-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-600" />
              <span>Telemetry & Technical Specifications</span>
            </h4>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {Object.entries(object.specifications).map(([key, val]) => (
                <div key={key} className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] uppercase text-conceptText-muted block font-semibold">
                    {key}
                  </span>
                  <span className="text-xs font-bold text-conceptText font-mono mt-0.5 block">
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow-md transition-all active:scale-95"
          >
            Dismiss (Esc)
          </button>
        </div>
      </div>
    </div>
  );
};
