import React, { useState, useRef } from 'react';
import {
  X,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  File,
  Trash2,
  Download,
  ExternalLink,
  PenLine,
  CheckCircle2,
} from 'lucide-react';
import {
  UploadedStudyNote,
  loadUploadedNotes,
  saveUploadedNotes,
} from './dashboardStorage';

interface DashboardUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onOpenInNotesEditor: (draft: { title: string; content: string; tag?: string }) => void;
  onUploadsCountChange?: (count: number) => void;
}

const SUBJECT_OPTIONS = ['General', 'Mathematics', 'Physics', 'Computer Science', 'Logic', '3D Labs'];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const DashboardUploadModal: React.FC<DashboardUploadModalProps> = ({
  isOpen,
  onClose,
  userId,
  onOpenInNotesEditor,
  onUploadsCountChange,
}) => {
  const [uploads, setUploads] = useState<UploadedStudyNote[]>(() => loadUploadedNotes(userId));
  const [selectedId, setSelectedId] = useState<string>(() => loadUploadedNotes(userId)[0]?.id || '');
  const [subject, setSubject] = useState<string>('General');
  const [isDragging, setIsDragging] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const selectedUpload = uploads.find((u) => u.id === selectedId) || uploads[0] || null;

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const newItems: UploadedStudyNote[] = [];
    for (const file of Array.from(fileList)) {
      const isText =
        file.type.startsWith('text/') ||
        /\.(txt|md|csv|json|py|js|ts|html|css)$/i.test(file.name);

      if (isText && file.size <= 512 * 1024) {
        const textContent = await file.text();
        newItems.push({
          id: `up_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType: file.type || 'text/plain',
          sizeBytes: file.size,
          subject,
          uploadedAt: new Date().toISOString(),
          textContent,
        });
      } else if (file.size <= 2 * 1024 * 1024) {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(String(reader.result || ''));
          reader.readAsDataURL(file);
        });
        newItems.push({
          id: `up_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
          subject,
          uploadedAt: new Date().toISOString(),
          dataUrl,
        });
      } else {
        setStatusMessage(`"${file.name}" exceeds 2 MB browser preview limit. Please upload files under 2 MB.`);
      }
    }

    if (newItems.length > 0) {
      const merged = [...newItems, ...uploads];
      const ok = saveUploadedNotes(userId, merged);
      if (ok) {
        setUploads(merged);
        setSelectedId(newItems[0].id);
        onUploadsCountChange?.(merged.length);
        setStatusMessage(`Uploaded ${newItems.length} study file${newItems.length > 1 ? 's' : ''} successfully.`);
      } else {
        setStatusMessage('Storage limit reached. Delete older large files before uploading more.');
      }
    }
  };

  const handleDelete = (id: string) => {
    const next = uploads.filter((u) => u.id !== id);
    saveUploadedNotes(userId, next);
    setUploads(next);
    onUploadsCountChange?.(next.length);
    if (selectedId === id) {
      setSelectedId(next[0]?.id || '');
    }
  };

  const handleDownload = (item: UploadedStudyNote) => {
    let href = item.dataUrl || '';
    let revoke = false;
    if (!href && item.textContent !== undefined) {
      const blob = new Blob([item.textContent], { type: item.mimeType || 'text/plain' });
      href = URL.createObjectURL(blob);
      revoke = true;
    }
    if (!href) return;
    const a = document.createElement('a');
    a.href = href;
    a.download = item.name;
    a.click();
    if (revoke) URL.revokeObjectURL(href);
  };

  const renderIcon = (mime: string, name: string) => {
    if (mime.startsWith('image/')) return <ImageIcon className="w-4 h-4 text-blue-600" />;
    if (mime.startsWith('text/') || /\.(txt|md|json|csv)$/i.test(name)) {
      return <FileText className="w-4 h-4 text-blue-600" />;
    }
    return <File className="w-4 h-4 text-indigo-600" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/35 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] flex flex-col rounded-[28px] bg-[#F7FAFF]/95 backdrop-blur-2xl border border-white shadow-[0_24px_60px_-12px_rgba(37,99,235,0.28)] overflow-hidden text-[#1E2B4D]">
        <div className="px-5 sm:px-7 py-4 bg-white/80 border-b border-blue-100/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#93C5FD] to-[#3B82F6] text-white flex items-center justify-center shadow-md shadow-blue-500/25">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#162447]">
                Upload Study Notes
              </h2>
              <p className="text-xs text-[#5B6B8C]">
                Store, preview, and organize your PDFs, text notes, markdown, and diagrams
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Upload Notes"
            className="p-2 rounded-xl bg-blue-50/80 hover:bg-blue-100 text-[#1E2B4D] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 max-h-[76vh]">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void processFiles(e.dataTransfer.files);
            }}
            className={`p-6 rounded-3xl border-2 border-dashed transition-all text-center ${
              isDragging
                ? 'border-blue-500 bg-blue-50/90 scale-[1.01]'
                : 'border-blue-200 bg-white/80 hover:border-blue-400'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".txt,.md,.pdf,.png,.jpg,.jpeg,.webp,.csv,.json,.doc,.docx"
              onChange={(e) => {
                void processFiles(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />

            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-extrabold text-[#162447]">
              Drag and drop your study notes here, or browse files
            </p>
            <p className="text-xs text-[#5B6B8C] mt-1">
              Supports TXT, Markdown, PDF, PNG/JPG diagrams, CSV &amp; JSON (up to 2 MB per file)
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#F2F6FF] border border-blue-200 text-xs font-bold text-[#1E2B4D] focus:outline-none"
              >
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    Subject: {s}
                  </option>
                ))}
              </select>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:from-[#2563EB] hover:to-[#1D4ED8] text-white text-xs font-bold shadow-md shadow-blue-500/20 transition"
              >
                Choose Files
              </button>
            </div>

            {statusMessage && (
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#5B6B8C]">
                Uploaded Library ({uploads.length})
              </h3>

              {uploads.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white/70 border border-white text-center text-xs text-[#5B6B8C]">
                  No study notes uploaded yet. Drop a file above to get started!
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {uploads.map((item) => {
                    const isSelected = selectedUpload?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedId(item.id)}
                        className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between gap-2 transition ${
                          isSelected
                            ? 'bg-white border-blue-300 shadow-sm'
                            : 'bg-white/70 border-white hover:border-blue-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                            {renderIcon(item.mimeType, item.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#162447] truncate">{item.name}</p>
                            <p className="text-[10px] text-[#5B6B8C]">
                              {item.subject} • {formatBytes(item.sizeBytes)}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(item.id);
                          }}
                          aria-label={`Delete ${item.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="md:col-span-7 rounded-2xl bg-white/85 border border-white p-4 flex flex-col justify-between min-h-[220px]">
              {selectedUpload ? (
                <>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-blue-50">
                    <div className="min-w-0">
                      <h4 className="text-sm font-extrabold text-[#162447] truncate">
                        {selectedUpload.name}
                      </h4>
                      <span className="text-[11px] text-[#5B6B8C]">
                        {selectedUpload.subject} • Uploaded{' '}
                        {new Date(selectedUpload.uploadedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {selectedUpload.textContent !== undefined && (
                        <button
                          onClick={() =>
                            onOpenInNotesEditor({
                              title: selectedUpload.name.replace(/\.[^.]+$/, ''),
                              content: selectedUpload.textContent || '',
                              tag: selectedUpload.subject === 'Mathematics' ? 'Math' : 'General',
                            })
                          }
                          className="px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center gap-1 transition"
                        >
                          <PenLine className="w-3.5 h-3.5" />
                          <span>Edit in Notes</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleDownload(selectedUpload)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1E2B4D] text-xs font-bold flex items-center gap-1 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex-1 overflow-auto max-h-60">
                    {selectedUpload.textContent !== undefined ? (
                      <pre className="whitespace-pre-wrap font-sans text-xs text-[#1E2B4D] leading-relaxed bg-[#F8FAFF] p-3 rounded-xl border border-blue-50">
                        {selectedUpload.textContent}
                      </pre>
                    ) : selectedUpload.dataUrl && selectedUpload.mimeType.startsWith('image/') ? (
                      <img
                        src={selectedUpload.dataUrl}
                        alt={selectedUpload.name}
                        className="max-h-56 mx-auto rounded-xl object-contain border border-blue-100"
                      />
                    ) : selectedUpload.dataUrl && selectedUpload.mimeType === 'application/pdf' ? (
                      <div className="text-center py-8 space-y-3">
                        <p className="text-xs text-[#5B6B8C]">
                          PDF document ready to view or download.
                        </p>
                        <a
                          href={selectedUpload.dataUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open PDF in New Tab</span>
                        </a>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-xs text-[#5B6B8C]">
                        File saved to your study library. Click Download to open it locally.
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs text-[#5B6B8C]">
                  Select an uploaded file to preview its contents here.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
