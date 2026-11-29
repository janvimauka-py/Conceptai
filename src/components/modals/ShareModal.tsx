import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Share2 } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  conceptTitle: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, conceptTitle }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://conceptai.app';

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-conceptText/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-card-lg shadow-xl w-full max-w-md overflow-hidden border border-white/60">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Share2 className="w-5 h-5 text-conceptPrimary" />
            <h3 className="text-base font-bold text-conceptText">Share Interactive 3D Lesson</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-conceptText leading-relaxed">
            Invite classmates or fellow engineers to explore the 3D storyboard and interactive reasoning simulation for{' '}
            <span className="font-bold text-conceptPrimary">{conceptTitle}</span>.
          </p>

          <div className="flex items-center space-x-2 p-2 bg-conceptBg rounded-xl border border-gray-200">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 text-xs bg-transparent text-conceptText outline-none px-2 font-mono truncate"
            />
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-conceptPrimary text-white text-xs font-semibold shadow-sm hover:bg-conceptPrimary-hover transition-all active:scale-95"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
