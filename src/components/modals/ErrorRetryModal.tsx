import React, { useEffect } from 'react';
import { X, AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorRetryModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  errorMessage: string;
  onRetry: () => void;
}

export const ErrorRetryModal: React.FC<ErrorRetryModalProps> = ({
  isOpen,
  onClose,
  title = 'Processing Error',
  errorMessage,
  onRetry,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-conceptText/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-card-lg shadow-xl w-full max-w-md overflow-hidden border border-white/60">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-conceptDanger">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="text-base font-bold text-conceptText">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-xs text-conceptText leading-relaxed">
            {errorMessage}
          </p>
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all"
          >
            Dismiss
          </button>
          <button
            onClick={() => {
              onClose();
              onRetry();
            }}
            className="flex items-center space-x-1.5 px-5 py-2 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Action</span>
          </button>
        </div>
      </div>
    </div>
  );
};
