export interface StudyNote {
  id: string;
  title: string;
  content: string;
  tag: string;
  pinned: boolean;
  updatedAt: string;
}

export interface UploadedStudyNote {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  subject: string;
  uploadedAt: string;
  textContent?: string;
  dataUrl?: string;
}

export type TimerMode = 'focus' | 'sprint' | 'short_break' | 'long_break' | 'custom';

export interface FocusTimerStats {
  completedSessions: number;
  totalMinutes: number;
}

function safeUserPrefix(userId: string): string {
  return `conceptai_user_${(userId || 'guest-student-01').replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

export function loadUserNotes(userId: string): StudyNote[] {
  try {
    const raw = localStorage.getItem(`${safeUserPrefix(userId)}_study_notes_v1`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [
    {
      id: 'welcome-note',
      title: 'My Study Plan & Key Takeaways',
      content:
        'Welcome to your ConceptAI Study Notes!\n\n- Capture key insights from Logic Arena & 3D Labs\n- Draft formulas, summaries, and revision checklists\n- Everything saves automatically to your account.',
      tag: 'General',
      pinned: true,
      updatedAt: new Date().toISOString(),
    },
  ];
}

export function saveUserNotes(userId: string, notes: StudyNote[]): void {
  try {
    localStorage.setItem(`${safeUserPrefix(userId)}_study_notes_v1`, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadUploadedNotes(userId: string): UploadedStudyNote[] {
  try {
    const raw = localStorage.getItem(`${safeUserPrefix(userId)}_uploaded_notes_v1`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export function saveUploadedNotes(userId: string, items: UploadedStudyNote[]): boolean {
  try {
    localStorage.setItem(`${safeUserPrefix(userId)}_uploaded_notes_v1`, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function loadFocusStats(userId: string): FocusTimerStats {
  try {
    const raw = localStorage.getItem(`${safeUserPrefix(userId)}_focus_stats_v1`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.completedSessions === 'number') {
        return {
          completedSessions: parsed.completedSessions,
          totalMinutes: Number(parsed.totalMinutes) || 0,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return { completedSessions: 0, totalMinutes: 0 };
}

export function saveFocusStats(userId: string, stats: FocusTimerStats): void {
  try {
    localStorage.setItem(`${safeUserPrefix(userId)}_focus_stats_v1`, JSON.stringify(stats));
  } catch {
    // Ignore
  }
}

export function loadFavoriteFacts(userId: string): string[] {
  try {
    const raw = localStorage.getItem(`${safeUserPrefix(userId)}_favorite_facts_v1`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore
  }
  return [];
}

export function saveFavoriteFacts(userId: string, ids: string[]): void {
  try {
    localStorage.setItem(`${safeUserPrefix(userId)}_favorite_facts_v1`, JSON.stringify(ids));
  } catch {
    // Ignore
  }
}

export function formatTimerDisplay(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
