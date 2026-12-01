import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Pin,
  Download,
  Sparkles,
  FileText,
  Check,
  Search,
  List,
  CheckSquare,
  Heading,
  Loader2,
} from 'lucide-react';
import { exploreConceptAPI } from '../../services/apiClient';
import { StudyNote, loadUserNotes, saveUserNotes } from './dashboardStorage';

interface DashboardNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  initialDraft?: { title: string; content: string; tag?: string } | null;
  onClearInitialDraft?: () => void;
  onNotesCountChange?: (count: number) => void;
}

const NOTE_TAGS = ['General', 'Logic', 'Math', 'Physics', '3D Labs', 'Revision'];

export const DashboardNotesModal: React.FC<DashboardNotesModalProps> = ({
  isOpen,
  onClose,
  userId,
  initialDraft,
  onClearInitialDraft,
  onNotesCountChange,
}) => {
  const [notes, setNotes] = useState<StudyNote[]>(() => loadUserNotes(userId));
  const [activeNoteId, setActiveNoteId] = useState<string>(() => loadUserNotes(userId)[0]?.id || '');
  const [filterText, setFilterText] = useState('');
  const [savedIndicator, setSavedIndicator] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Import uploaded text draft when provided
  useEffect(() => {
    if (!isOpen || !initialDraft) return;
    const newNote: StudyNote = {
      id: `note_${Date.now()}`,
      title: initialDraft.title || 'Imported Study Note',
      content: initialDraft.content || '',
      tag: initialDraft.tag || 'General',
      pinned: false,
      updatedAt: new Date().toISOString(),
    };
    const next = [newNote, ...loadUserNotes(userId)];
    saveUserNotes(userId, next);
    setNotes(next);
    setActiveNoteId(newNote.id);
    setAiSummary(null);
    onNotesCountChange?.(next.length);
    onClearInitialDraft?.();
  }, [isOpen, initialDraft, userId, onClearInitialDraft, onNotesCountChange]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === activeNoteId) || notes[0] || null,
    [notes, activeNoteId]
  );

  const visibleNotes = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const sorted = [...notes].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
    if (!q) return sorted;
    return sorted.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tag.toLowerCase().includes(q)
    );
  }, [notes, filterText]);

  if (!isOpen) return null;

  const persist = (next: StudyNote[]) => {
    setNotes(next);
    saveUserNotes(userId, next);
    onNotesCountChange?.(next.length);
    setSavedIndicator(true);
    setTimeout(() => setSavedIndicator(false), 1200);
  };

  const handleCreateNote = () => {
    const newNote: StudyNote = {
      id: `note_${Date.now()}`,
      title: 'Untitled Study Note',
      content: '',
      tag: 'General',
      pinned: false,
      updatedAt: new Date().toISOString(),
    };
    persist([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    setAiSummary(null);
  };

  const handleUpdateActive = (patch: Partial<StudyNote>) => {
    if (!activeNote) return;
    const next = notes.map((n) =>
      n.id === activeNote.id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
    );
    persist(next);
  };

  const handleDeleteNote = (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    persist(next);
    if (activeNoteId === id) {
      setActiveNoteId(next[0]?.id || '');
      setAiSummary(null);
    }
  };

  const insertSnippet = (snippet: string) => {
    if (!activeNote) return;
    const sep = activeNote.content && !activeNote.content.endsWith('\n') ? '\n' : '';
    handleUpdateActive({ content: activeNote.content + sep + snippet });
  };

  const handleDownloadNote = () => {
    if (!activeNote) return;
    const blob = new Blob([`# ${activeNote.title}\nTag: ${activeNote.tag}\n\n${activeNote.content}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeNote.title || 'study-note').replace(/[^a-z0-9-_]+/gi, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAskAIExplain = async () => {
    if (!activeNote || (!activeNote.title.trim() && !activeNote.content.trim())) return;
    setIsSummarizing(true);
    setAiSummary(null);
    try {
      const topic = `${activeNote.title}: ${activeNote.content.slice(0, 350)}`;
      const res = await exploreConceptAPI(topic, 'beginner');
      const concept = res.concept;
      setAiSummary(
        concept.simpleExplanation ||
          concept.summary ||
          concept.answer ||
          'Review the core concepts and break complex steps into smaller daily goals.'
      );
    } catch {
      setAiSummary('Could not reach ConceptAI right now — your note is safely saved locally.');
    } finally {
      setIsSummarizing(false);
    }
  };

  const wordCount = activeNote?.content.trim() ? activeNote.content.trim().split(/\s+/).length : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/35 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-5xl max-h-[90vh] flex flex-col rounded-[28px] bg-[#F7FAFF]/95 backdrop-blur-2xl border border-white shadow-[0_24px_60px_-12px_rgba(37,99,235,0.28)] overflow-hidden text-[#1E2B4D]">
        <div className="px-5 sm:px-7 py-4 bg-white/80 border-b border-blue-100/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#60A5FA] to-[#2563EB] text-white flex items-center justify-center shadow-md shadow-blue-500/25">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#162447]">
                Study Notes Editor
              </h2>
              <p className="text-xs text-[#5B6B8C]">
                Write, organize, and export your personal study notes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {savedIndicator && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                <Check className="w-3 h-3" /> Saved
              </span>
            )}
            <button
              onClick={handleCreateNote}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:from-[#2563EB] hover:to-[#1D4ED8] text-white text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>New Note</span>
            </button>
            <button
              onClick={onClose}
              aria-label="Close Notes Editor"
              className="p-2 rounded-xl bg-blue-50/80 hover:bg-blue-100 text-[#1E2B4D] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-[420px] max-h-[75vh] overflow-hidden">
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-blue-100/80 bg-white/55 p-4 flex flex-col gap-3 overflow-y-auto max-h-56 md:max-h-none">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter your notes..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-blue-100 text-xs text-[#1E2B4D] placeholder-slate-400 focus:outline-none focus:border-blue-400"
              />
            </div>

            {visibleNotes.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#5B6B8C]">
                No notes match your filter. Click <strong>New Note</strong> to create one.
              </div>
            ) : (
              <div className="space-y-2">
                {visibleNotes.map((note) => {
                  const isActive = activeNote?.id === note.id;
                  return (
                    <div
                      key={note.id}
                      onClick={() => {
                        setActiveNoteId(note.id);
                        setAiSummary(null);
                      }}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-[#EFF5FF] to-white border-blue-300 shadow-sm'
                          : 'bg-white/70 border-white hover:border-blue-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold">
                          {note.tag}
                        </span>
                        <div className="flex items-center gap-1">
                          {note.pinned && <Pin className="w-3 h-3 text-blue-500 fill-blue-500" />}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteNote(note.id);
                            }}
                            title="Delete note"
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <h4 className="text-xs font-extrabold text-[#162447] truncate">
                        {note.title || 'Untitled Study Note'}
                      </h4>
                      <p className="text-[11px] text-[#5B6B8C] line-clamp-2 mt-0.5">
                        {note.content || 'Empty note — start typing...'}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="md:col-span-8 p-5 sm:p-6 flex flex-col gap-3 overflow-y-auto bg-white/40">
            {activeNote ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    value={activeNote.title}
                    onChange={(e) => handleUpdateActive({ title: e.target.value })}
                    placeholder="Note title..."
                    className="flex-1 min-w-[200px] bg-transparent text-lg sm:text-xl font-extrabold text-[#162447] focus:outline-none border-b border-transparent focus:border-blue-300 pb-1"
                  />

                  <div className="flex items-center gap-1.5">
                    <select
                      value={activeNote.tag}
                      onChange={(e) => handleUpdateActive({ tag: e.target.value })}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-blue-100 text-xs font-bold text-blue-700 focus:outline-none"
                    >
                      {NOTE_TAGS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleUpdateActive({ pinned: !activeNote.pinned })}
                      title={activeNote.pinned ? 'Unpin note' : 'Pin note'}
                      className={`p-2 rounded-xl border transition ${
                        activeNote.pinned
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-500 border-blue-100 hover:text-blue-600'
                      }`}
                    >
                      <Pin className="w-4 h-4" />
                    </button>

                    <button
                      onClick={handleDownloadNote}
                      title="Export note as Markdown"
                      className="p-2 rounded-xl bg-white border border-blue-100 text-slate-600 hover:text-blue-600 transition"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-white/85 border border-blue-100/80">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => insertSnippet('## Section Heading\n')}
                      className="px-2.5 py-1 rounded-lg hover:bg-blue-50 text-xs font-bold text-[#1E2B4D] flex items-center gap-1"
                      title="Insert Heading"
                    >
                      <Heading className="w-3.5 h-3.5 text-blue-600" />
                      <span>Heading</span>
                    </button>
                    <button
                      onClick={() => insertSnippet('- Key point\n')}
                      className="px-2.5 py-1 rounded-lg hover:bg-blue-50 text-xs font-bold text-[#1E2B4D] flex items-center gap-1"
                      title="Insert Bullet Point"
                    >
                      <List className="w-3.5 h-3.5 text-blue-600" />
                      <span>Bullet</span>
                    </button>
                    <button
                      onClick={() => insertSnippet('- [ ] Study task\n')}
                      className="px-2.5 py-1 rounded-lg hover:bg-blue-50 text-xs font-bold text-[#1E2B4D] flex items-center gap-1"
                      title="Insert Checklist Item"
                    >
                      <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
                      <span>Checklist</span>
                    </button>
                  </div>

                  <button
                    onClick={handleAskAIExplain}
                    disabled={isSummarizing}
                    className="px-3 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-50"
                  >
                    {isSummarizing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>AI Concept Insight</span>
                  </button>
                </div>

                <textarea
                  value={activeNote.content}
                  onChange={(e) => handleUpdateActive({ content: e.target.value })}
                  placeholder="Start writing your study notes, key formulas, definitions, or questions..."
                  className="flex-1 min-h-[230px] w-full p-4 rounded-2xl bg-white/90 border border-blue-100 text-sm text-[#1E2B4D] leading-relaxed placeholder-slate-400 focus:outline-none focus:border-blue-400 resize-none shadow-inner"
                />

                {aiSummary && (
                  <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#EEF4FF] to-[#F5F3FF] border border-blue-200 text-xs text-[#1E2B4D] leading-relaxed flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-blue-700 block mb-0.5">ConceptAI Study Insight</strong>
                      {aiSummary}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-[#5B6B8C]">
                  <span>
                    {wordCount} {wordCount === 1 ? 'word' : 'words'} • Auto-saved locally to your account
                  </span>
                  <span>
                    Updated {new Date(activeNote.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 space-y-3">
                <p className="text-sm font-bold text-[#1E2B4D]">No note selected</p>
                <button
                  onClick={handleCreateNote}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                >
                  Create Your First Note
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
