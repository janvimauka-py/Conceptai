import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Search,
  Sparkles,
  Loader2,
  ArrowRight,
  Brain,
  Box,
  FileText,
  Timer,
  UploadCloud,
} from 'lucide-react';
import { exploreConceptAPI, ConceptExplanation } from '../../services/apiClient';
import { NavTab } from '../common/Navbar';
import { StudyNote } from './dashboardStorage';

interface DashboardQuickSearchModalProps {
  isOpen: boolean;
  initialQuery: string;
  onClose: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenTool: (tool: 'notes' | 'upload' | 'timer') => void;
  userNotes: StudyNote[];
}

export const DashboardQuickSearchModal: React.FC<DashboardQuickSearchModalProps> = ({
  isOpen,
  initialQuery,
  onClose,
  onNavigate,
  onOpenTool,
  userNotes,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ConceptExplanation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runConceptLookup = useCallback(async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await exploreConceptAPI(q.trim(), 'beginner');
      setResult(res.concept);
    } catch {
      setError('Unable to fetch ConceptAI explanation right now. Try again shortly.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen || initialQuery.trim().length < 2) return;
    void runConceptLookup(initialQuery.trim());
  }, [isOpen, initialQuery, runConceptLookup]);

  if (!isOpen) return null;

  const qLower = query.trim().toLowerCase();
  const matchingNotes = qLower
    ? userNotes.filter(
        (n) =>
          n.title.toLowerCase().includes(qLower) ||
          n.content.toLowerCase().includes(qLower) ||
          n.tag.toLowerCase().includes(qLower)
      )
    : [];

  const quickShortcuts = [
    { label: 'Write Notes', icon: <FileText className="w-3.5 h-3.5" />, action: () => { onClose(); onOpenTool('notes'); } },
    { label: 'Upload Notes', icon: <UploadCloud className="w-3.5 h-3.5" />, action: () => { onClose(); onOpenTool('upload'); } },
    { label: 'Focus Timer', icon: <Timer className="w-3.5 h-3.5" />, action: () => { onClose(); onOpenTool('timer'); } },
    { label: 'Logic Arena', icon: <Brain className="w-3.5 h-3.5" />, action: () => { onClose(); onNavigate('logic_arena'); } },
    { label: '3D Labs', icon: <Box className="w-3.5 h-3.5" />, action: () => { onClose(); onNavigate('digital_twin_lab'); } },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/35 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-2xl rounded-[28px] bg-[#F7FAFF]/95 backdrop-blur-2xl border border-white shadow-[0_24px_60px_-12px_rgba(37,99,235,0.28)] overflow-hidden text-[#1E2B4D]">
        <div className="p-4 sm:p-5 bg-white/85 border-b border-blue-100/80 flex items-center gap-3">
          <Search className="w-5 h-5 text-blue-600 shrink-0" />
          <form
            className="flex-1 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void runConceptLookup(query);
            }}
          >
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search concepts, notes, or ask ConceptAI..."
              className="flex-1 bg-transparent text-sm font-medium text-[#162447] placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white text-xs font-bold disabled:opacity-40 transition"
            >
              {loading ? 'Searching...' : 'Ask AI'}
            </button>
          </form>
          <button
            onClick={onClose}
            aria-label="Close Search"
            className="p-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E2B4D] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="flex flex-wrap items-center gap-2">
            {quickShortcuts.map((s) => (
              <button
                key={s.label}
                onClick={s.action}
                className="px-3 py-1.5 rounded-full bg-white border border-blue-100 hover:border-blue-300 text-xs font-bold text-[#1E2B4D] flex items-center gap-1.5 transition"
              >
                <span className="text-blue-600">{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          {matchingNotes.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5B6B8C]">
                Matching Study Notes ({matchingNotes.length})
              </p>
              <div className="space-y-1.5">
                {matchingNotes.slice(0, 3).map((note) => (
                  <button
                    key={note.id}
                    onClick={() => {
                      onClose();
                      onOpenTool('notes');
                    }}
                    className="w-full text-left p-3 rounded-2xl bg-white border border-blue-100 hover:border-blue-300 flex items-center justify-between gap-2 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#162447] truncate">{note.title}</p>
                      <p className="text-[11px] text-[#5B6B8C] truncate">{note.content}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-blue-600 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading && (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-[#5B6B8C]">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              <span>ConceptAI is preparing a clear explanation...</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          {result && !loading && (
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-blue-100 space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold">
                  <Sparkles className="w-3 h-3" />
                  {result.domain || 'ConceptAI'}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[#162447]">{result.title}</h3>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {result.simpleExplanation || result.summary || result.answer}
              </p>
              {result.detailedExplanation && (
                <div className="p-3 rounded-xl bg-[#F4F8FF] border border-blue-100 text-xs text-[#1E2B4D]">
                  <strong className="text-blue-700">Deeper Insight: </strong>
                  {result.detailedExplanation}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
