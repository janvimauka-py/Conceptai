import React, { useMemo, useState } from 'react';
import {
  X,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Download,
  Award,
  Lock,
  Unlock,
  TrendingUp,
  BookOpen,
  Brain,
  Target,
  Play,
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { useAuth } from '../../context/AuthContext';
import { PuzzleAttemptRecord, PuzzleCategory } from '../../types/puzzles';

export type ProgressCardId =
  | 'attendance_calendar'
  | 'questions_attempted'
  | 'questions_completed'
  | 'incorrect_answers'
  | 'accuracy_rate'
  | 'topics_improvement'
  | 'performance_insights'
  | 'academic_strengths'
  | 'progress_reports'
  | 'achievements';

interface ProgressCardDetailsModalProps {
  cardId: ProgressCardId | null;
  onClose: () => void;
  allAttempts: PuzzleAttemptRecord[];
}

const CATEGORY_LABELS: Record<PuzzleCategory, string> = {
  number_patterns: 'Number Patterns & Matrix Logic',
  logical_puzzles: 'Logical Puzzles & Strategy',
  verbal_reasoning: 'Detective & Critical Reasoning',
  spatial_reasoning: 'Spatial & 3D Geometry',
  mathematical_logic: 'Mathematical, Clock & Finance Lab',
  algorithmic_thinking: 'Code, Circuits & Cyber Systems',
};

const CATEGORY_SUBJECT_MAP: Record<PuzzleCategory, string> = {
  number_patterns: 'Mathematics & Pattern Science',
  logical_puzzles: 'Deductive Logic & Operations',
  verbal_reasoning: 'Critical Thinking & Forensics',
  spatial_reasoning: '3D Spatial Intelligence',
  mathematical_logic: 'Applied Mathematics & Finance',
  algorithmic_thinking: 'Computer Science & Engineering',
};

const PRACTICE_RETRY_BANK: Record<
  PuzzleCategory,
  Array<{
    question: string;
    options: string[];
    correctAnswer: string;
    steps: string[];
  }>
> = {
  number_patterns: [
    {
      question: 'Find the next value in the progression: 3, 7, 13, 21, 31, ?',
      options: ['41', '43', '45', '39'],
      correctAnswer: '43',
      steps: ['Compute adjacent differences: +4, +6, +8, +10.', 'Next difference is +12.', '31 + 12 = 43.'],
    },
    {
      question: 'What completes n(n+1): 2, 6, 12, 20, 30, ?',
      options: ['40', '42', '44', '36'],
      correctAnswer: '42',
      steps: ['Terms equal 1×2, 2×3, 3×4, 4×5, 5×6.', 'The 6th term is 6 × 7 = 42.'],
    },
  ],
  logical_puzzles: [
    {
      question: 'In a 3-pile Nim game with piles [2, 4, 6], what is the bitwise XOR (Nim-Sum)?',
      options: ['0', '2', '4', '6'],
      correctAnswer: '0',
      steps: ['Convert to binary: 2=010, 4=100, 6=110.', 'XOR bits: 010 ⊕ 100 ⊕ 110 = 000 = 0.'],
    },
  ],
  verbal_reasoning: [
    {
      question: 'If P implies Q and Q is strictly false, what must logically follow about P?',
      options: ['P is false', 'P is true', 'Q is true', 'Cannot be determined'],
      correctAnswer: 'P is false',
      steps: ['Apply Modus Tollens: (P → Q) and ¬Q.', 'Therefore ¬P (P must be false).'],
    },
  ],
  spatial_reasoning: [
    {
      question: 'On a standard 6-sided die (opposite faces sum to 7), TOP is 2 and FRONT is 4. After rolling 90° forward toward you, which face lands on TOP?',
      options: ['3', '5', '1', '6'],
      correctAnswer: '3',
      steps: ['Opposite of FRONT (4) is BACK = 7 - 4 = 3.', 'Rolling forward rotates BACK onto TOP -> 3.'],
    },
  ],
  mathematical_logic: [
    {
      question: 'What is the smaller interior angle between hour and minute hands at 3:30?',
      options: ['75°', '90°', '105°', '60°'],
      correctAnswer: '75°',
      steps: ['Minute hand at 30 min = 180°.', 'Hour hand = 3×30 + 30×0.5 = 105°.', 'Difference = |180 - 105| = 75°.'],
    },
    {
      question: 'Simple Interest on ₹5,000 at 8% p.a. for 3 years equals:',
      options: ['₹1,200', '₹1,000', '₹1,500', '₹800'],
      correctAnswer: '₹1,200',
      steps: ['SI = (P × R × T) / 100.', 'SI = (5000 × 8 × 3) / 100 = ₹1,200.'],
    },
  ],
  algorithmic_thinking: [
    {
      question: 'Evaluate Boolean logic gate expression: ((1 AND 0) OR 1) AND NOT(0).',
      options: ['1', '0', 'Undefined', '-1'],
      correctAnswer: '1',
      steps: ['1 AND 0 = 0; 0 OR 1 = 1.', 'NOT(0) = 1; 1 AND 1 = 1.'],
    },
  ],
};

function generateValidPdfBlob(lines: string[]): Blob {
  const esc = (s: string) =>
    s
      .replace(/[^\x20-\x7E]/g, '-')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');

  let contentStream = 'BT\n/F1 11 Tf\n48 760 Td\n15 TL\n';
  lines.slice(0, 44).forEach((line, i) => {
    if (i === 0) {
      contentStream += `/F1 15 Tf (${esc(line)}) Tj T*\n/F1 10 Tf `;
    } else {
      contentStream += `(${esc(line)}) Tj T*\n`;
    }
  });
  contentStream += 'ET';

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) {
    pdf += `${String(off).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export const ProgressCardDetailsModal: React.FC<ProgressCardDetailsModalProps> = ({
  cardId,
  onClose,
  allAttempts,
}) => {
  const { analytics, twinSimulations, recordAttempt } = useProgress();
  const { user } = useAuth();

  // Attendance Calendar state
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  // Performance Insights filter
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Progress Report filter
  const [reportPeriod, setReportPeriod] = useState<'weekly' | 'monthly'>('weekly');

  // Incorrect Answers retry / practice interactive state
  const [activePracticeCat, setActivePracticeCat] = useState<PuzzleCategory | null>(null);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [practiceChoice, setPracticeChoice] = useState('');
  const [practiceResult, setPracticeResult] = useState<'correct' | 'wrong' | null>(null);

  const [mountTimestamp] = useState(() => Date.now());

  const hasAnyActivity =
    analytics.totalAttempted > 0 ||
    analytics.quizHistory.length > 0 ||
    twinSimulations.length > 0;

  const todayStr = useMemo(() => {
    const now = new Date(mountTimestamp);
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  }, [mountTimestamp]);

  // Build map of date -> activity from genuine records
  const activityByDate = useMemo(() => {
    const map = new Map<
      string,
      { attempted: number; completed: number; incorrect: number; topics: Set<string> }
    >();
    const ensure = (d: string) => {
      if (!map.has(d)) {
        map.set(d, { attempted: 0, completed: 0, incorrect: 0, topics: new Set() });
      }
      return map.get(d)!;
    };

    allAttempts.forEach((a) => {
      if (!a.completedAt) return;
      const d = a.completedAt.split('T')[0];
      const rec = ensure(d);
      rec.attempted += 1;
      if (a.isCorrect) rec.completed += 1;
      else rec.incorrect += 1;
      rec.topics.add(CATEGORY_LABELS[a.category] || a.category);
    });

    (analytics.quizHistory || []).forEach((q) => {
      if (!q.completedAt) return;
      const d = q.completedAt.split('T')[0];
      const rec = ensure(d);
      rec.attempted += q.totalQuestions;
      rec.completed += q.score;
      rec.incorrect += Math.max(0, q.totalQuestions - q.score);
      rec.topics.add(`${q.category.replace('_', ' ')} Quiz`);
    });

    (twinSimulations || []).forEach((s) => {
      if (!s.savedAt) return;
      const d = s.savedAt.split('T')[0];
      const rec = ensure(d);
      rec.topics.add(`${s.environmentName} 3D Twin`);
    });

    return map;
  }, [allAttempts, analytics.quizHistory, twinSimulations]);

  // Month stats for Attendance Calendar
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const monthLabel = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const attendanceMetrics = useMemo(() => {
    let workingDays = 0;
    let presentDays = 0;
    let absentDays = 0;
    let holidayDays = 0;
    const history: Array<{ date: string; status: string; count: number }> = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dow = dateObj.getDay();
      const isWeekend = dow === 0; // Sunday scheduled holiday
      const act = activityByDate.get(dateStr);
      const hasAct = Boolean(act && (act.attempted > 0 || act.topics.size > 0));

      if (dateStr > todayStr) continue;

      if (isWeekend) {
        holidayDays += 1;
        if (hasAct) {
          presentDays += 1;
          history.push({ date: dateStr, status: 'Present (Holiday Study)', count: act?.attempted || 1 });
        }
      } else {
        workingDays += 1;
        if (hasAct) {
          presentDays += 1;
          history.push({ date: dateStr, status: 'Present', count: act?.attempted || 1 });
        } else {
          absentDays += 1;
        }
      }
    }

    const pct = workingDays > 0 ? Math.min(100, Math.round((presentDays / workingDays) * 100)) : 0;
    return {
      workingDays,
      presentDays,
      absentDays,
      holidayDays,
      percentage: pct,
      history: history.reverse(),
    };
  }, [year, month, daysInMonth, todayStr, activityByDate]);

  // Topic Improvement: compare earlier half vs recent half of attempts per category
  const topicImprovementRows = useMemo(() => {
    const ordered = [...allAttempts].sort((a, b) => a.completedAt.localeCompare(b.completedAt));
    return (Object.keys(analytics.categoryStats) as PuzzleCategory[]).map((cat) => {
      const stat = analytics.categoryStats[cat];
      const overallPct = stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : 0;
      const catAttempts = ordered.filter((a) => a.category === cat);
      let earlierPct = overallPct;
      let recentPct = overallPct;
      if (catAttempts.length >= 2) {
        const mid = Math.floor(catAttempts.length / 2);
        const firstHalf = catAttempts.slice(0, mid);
        const secondHalf = catAttempts.slice(mid);
        earlierPct = Math.round(
          (firstHalf.filter((x) => x.isCorrect).length / firstHalf.length) * 100
        );
        recentPct = Math.round(
          (secondHalf.filter((x) => x.isCorrect).length / secondHalf.length) * 100
        );
      }
      const delta = recentPct - earlierPct;
      const status =
        stat.attempted === 0
          ? 'Not Started'
          : overallPct < 60
          ? 'Needs Practice'
          : delta > 0
          ? 'Improving'
          : 'Strong & Steady';
      return {
        cat,
        label: CATEGORY_LABELS[cat],
        subject: CATEGORY_SUBJECT_MAP[cat],
        attempted: stat.attempted,
        correct: stat.correct,
        overallPct,
        earlierPct,
        recentPct,
        delta,
        status,
      };
    });
  }, [allAttempts, analytics.categoryStats]);

  // Repeated mistakes grouped by category
  const repeatedMistakesSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    allAttempts
      .filter((a) => !a.isCorrect)
      .forEach((a) => {
        counts[a.category] = (counts[a.category] || 0) + 1;
      });
    return Object.entries(counts)
      .map(([cat, count]) => ({ cat: cat as PuzzleCategory, label: CATEGORY_LABELS[cat as PuzzleCategory] || cat, count }))
      .sort((a, b) => b.count - a.count);
  }, [allAttempts]);

  // Achievements computed dynamically from real saved activity
  const achievementsList = useMemo(() => {
    const activeDaysCount = activityByDate.size;
    const hardSolved = allAttempts.filter((a) => a.difficulty === 'hard' && a.isCorrect).length;
    return [
      {
        id: 'first_spark',
        title: 'First Spark',
        desc: 'Attempt your first challenge in Logic Arena or Quizzes.',
        unlocked: analytics.totalAttempted >= 1,
        progress: `${Math.min(1, analytics.totalAttempted)} / 1`,
      },
      {
        id: 'streak_starter',
        title: 'Consistent Learner',
        desc: 'Record genuine learning activity on at least 2 distinct days.',
        unlocked: activeDaysCount >= 2,
        progress: `${Math.min(2, activeDaysCount)} / 2 days`,
      },
      {
        id: 'quiz_champion',
        title: 'Quiz & Logic Achiever',
        desc: 'Solve 5 challenges correctly or complete a Quiz session.',
        unlocked: analytics.totalCorrect >= 5 || analytics.quizHistory.length >= 1,
        progress: `${Math.min(5, analytics.totalCorrect)} / 5 solved`,
      },
      {
        id: 'sharp_accuracy',
        title: 'Precision Strategist',
        desc: 'Maintain 75%+ overall accuracy across at least 4 attempted questions.',
        unlocked: analytics.totalAttempted >= 4 && analytics.accuracyPercentage >= 75,
        progress: `${analytics.accuracyPercentage}% (min 4 attempts)`,
      },
      {
        id: 'arena_conqueror',
        title: 'Logic Arena Conqueror',
        desc: 'Complete 10 correct reasoning challenges across 3D arenas.',
        unlocked: analytics.totalCorrect >= 10,
        progress: `${Math.min(10, analytics.totalCorrect)} / 10 solved`,
      },
      {
        id: 'master_thinker',
        title: 'Master Challenge Victor',
        desc: 'Solve a Master Challenge / Hard difficulty Logic Arena problem.',
        unlocked: hardSolved >= 1,
        progress: `${Math.min(1, hardSolved)} / 1 master solve`,
      },
      {
        id: 'twin_explorer',
        title: '3D Digital Twin Engineer',
        desc: 'Complete and save a real-world 3D Digital Twin engineering simulation.',
        unlocked: twinSimulations.length >= 1,
        progress: `${Math.min(1, twinSimulations.length)} / 1 simulation`,
      },
      {
        id: 'consistency_star',
        title: '5-Day Study Dedication',
        desc: 'Build a 5-day attendance streak across ConceptAI.',
        unlocked: activeDaysCount >= 5,
        progress: `${Math.min(5, activeDaysCount)} / 5 days`,
      },
    ];
  }, [activityByDate.size, allAttempts, analytics, twinSimulations.length]);

  // Build Performance Insights chart data strictly from real saved activity
  const insightSeries = useMemo(() => {
    if (timeframe === 'daily') {
      const sorted = [...analytics.recentActivity].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
      return sorted.map((d) => ({ label: d.date.slice(5), value: d.count }));
    }
    if (timeframe === 'weekly') {
      const weeks = [0, 0, 0, 0];
      allAttempts.forEach((a) => {
        const diffDays = Math.floor((mountTimestamp - new Date(a.completedAt).getTime()) / (1000 * 86400));
        if (diffDays >= 0 && diffDays < 28) {
          const wIdx = 3 - Math.floor(diffDays / 7);
          weeks[wIdx] += 1;
        }
      });
      return weeks.map((v, i) => ({ label: `Week ${i + 1}`, value: v }));
    }
    const mMap = new Map<string, number>();
    allAttempts.forEach((a) => {
      const ym = a.completedAt.slice(0, 7);
      mMap.set(ym, (mMap.get(ym) || 0) + 1);
    });
    if (mMap.size === 0) return [{ label: todayStr.slice(0, 7), value: 0 }];
    return Array.from(mMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([label, value]) => ({ label, value }));
  }, [timeframe, analytics.recentActivity, allAttempts, todayStr, mountTimestamp]);

  // Upcoming academic schedule markers (next checkpoint dates)
  const upcomingAcademicDates = useMemo(() => {
    const items: Array<{ date: string; title: string }> = [];
    const base = new Date(mountTimestamp);
    for (let offset = 1; offset <= 14 && items.length < 3; offset++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
      const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      if (d.getDay() === 3) items.push({ date: ds, title: 'Mid-Week Logic Arena Checkpoint' });
      if (d.getDay() === 6) items.push({ date: ds, title: 'Weekly Accuracy & Twin Assessment' });
    }
    return items;
  }, [mountTimestamp]);

  if (!cardId) return null;

  const handleDownloadPdfReport = () => {
    const learner = user?.displayName || 'Concept Explorer';
    const lines = [
      `CONCEPTAI ACADEMIC PROGRESS REPORT (${reportPeriod.toUpperCase()})`,
      `Student: ${learner} | Date: ${todayStr}`,
      '------------------------------------------------------------------------',
      `Attendance Summary: ${attendanceMetrics.presentDays} Present / ${attendanceMetrics.workingDays} Working Days (${attendanceMetrics.percentage}%)`,
      `Questions Attempted: ${analytics.totalAttempted} | Completed: ${analytics.totalCorrect} | Incorrect: ${Math.max(0, analytics.totalAttempted - analytics.totalCorrect)}`,
      `Accuracy Rate Formula: (${analytics.totalCorrect} / ${Math.max(1, analytics.totalAttempted)}) * 100 = ${analytics.accuracyPercentage}%`,
      `Average Solving Time: ${analytics.averageSolvingTimeSeconds}s | Active Days: ${activityByDate.size}`,
      '------------------------------------------------------------------------',
      'SUBJECT & TOPIC PERFORMANCE:',
      ...topicImprovementRows.map(
        (r) => `- ${r.label}: ${r.correct}/${r.attempted} (${r.overallPct}%) | Status: ${r.status}`
      ),
      '------------------------------------------------------------------------',
      `Strongest Areas: ${analytics.strongTopics.join(', ')}`,
      `Focus Areas: ${analytics.weakTopics.join(', ')}`,
      `Achievements Unlocked: ${achievementsList.filter((a) => a.unlocked).length} / ${achievementsList.length}`,
    ];
    const blob = generateValidPdfBlob(lines);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ConceptAI_Progress_Report_${reportPeriod}_${todayStr}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const activePracticePool = activePracticeCat
    ? PRACTICE_RETRY_BANK[activePracticeCat] || PRACTICE_RETRY_BANK.logical_puzzles
    : [];
  const activePracticeQ =
    activePracticePool.length > 0 ? activePracticePool[practiceIdx % activePracticePool.length] : null;

  const handleVerifyRetry = async () => {
    if (!activePracticeQ || !activePracticeCat || !practiceChoice) return;
    const ok = practiceChoice === activePracticeQ.correctAnswer;
    setPracticeResult(ok ? 'correct' : 'wrong');
    await recordAttempt({
      puzzleId: `retry_${activePracticeCat}_${Date.now()}`,
      category: activePracticeCat,
      difficulty: 'medium',
      isCorrect: ok,
      solvingTimeSeconds: 18,
      movesCount: 1,
      hintsUsed: 0,
      mistakeDetails: ok ? undefined : `Submitted "${practiceChoice}" instead of "${activePracticeQ.correctAnswer}"`,
    });
  };

  const titlesMap: Record<ProgressCardId, string> = {
    attendance_calendar: 'My Attendance Calendar',
    questions_attempted: 'Questions Attempted',
    questions_completed: 'Questions Completed',
    incorrect_answers: 'Incorrect Answers & Mistake Review',
    accuracy_rate: 'Accuracy Rate Analytics',
    topics_improvement: 'Topics Improvement Tracker',
    performance_insights: 'Performance Insights & Graphs',
    academic_strengths: 'Academic Strengths & Readiness',
    progress_reports: 'Official Progress Reports',
    achievements: 'Dynamic Achievements & Badges',
  };

  const selectedDayRecord = selectedDay ? activityByDate.get(selectedDay) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/55 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white/95 backdrop-blur-xl rounded-[28px] w-full max-w-4xl max-h-[88vh] flex flex-col border border-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white flex items-center justify-between shrink-0">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-200">
              ConceptAI Student Progress Analytics
            </p>
            <h2 className="text-lg sm:text-xl font-black">{titlesMap[cardId]}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-slate-800">
          {!hasAnyActivity && cardId !== 'attendance_calendar' && cardId !== 'achievements' && cardId !== 'progress_reports' && (
            <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-5 text-center space-y-1.5">
              <Sparkles className="w-6 h-6 text-blue-600 mx-auto" />
              <p className="text-sm font-extrabold text-slate-900">
                Start learning to see your progress here!
              </p>
              <p className="text-xs text-slate-600">
                Solve puzzles in Logic Arena, complete a quiz, or simulate a 3D Lab world — every metric updates automatically from your real activity.
              </p>
            </div>
          )}

          {/* 1. MY ATTENDANCE CALENDAR */}
          {cardId === 'attendance_calendar' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
                  <span className="text-[10px] uppercase font-bold text-blue-700 block">Attendance %</span>
                  <span className="text-2xl font-black text-blue-900 font-mono">{attendanceMetrics.percentage}%</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Working Days</span>
                  <span className="text-2xl font-black text-slate-900 font-mono">{attendanceMetrics.workingDays}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">Present Days</span>
                  <span className="text-2xl font-black text-emerald-700 font-mono">{attendanceMetrics.presentDays}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200">
                  <span className="text-[10px] uppercase font-bold text-rose-700 block">Absent Days</span>
                  <span className="text-2xl font-black text-rose-700 font-mono">{attendanceMetrics.absentDays}</span>
                </div>
              </div>

              {/* Month Navigation */}
              <div className="flex items-center justify-between bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200">
                <span className="font-bold text-xs text-slate-600 flex items-center gap-1.5">
                  <CalendarIcon className="w-4 h-4 text-blue-600" />
                  Select any past or current date to inspect recorded activity
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCalendarDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-extrabold min-w-[125px] text-center">{monthLabel}</span>
                  <button
                    type="button"
                    onClick={() => setCalendarDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Calendar Grid */}
              <div>
                <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-extrabold text-slate-400 uppercase pb-1">
                  <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div key={`e-${i}`} className="h-10" />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const dow = new Date(year, month, day).getDay();
                    const isFuture = ds > todayStr;
                    const isHoliday = dow === 0;
                    const isUpcomingMilestone = upcomingAcademicDates.some((u) => u.date === ds);
                    const rec = activityByDate.get(ds);
                    const isPresent = Boolean(rec && (rec.attempted > 0 || rec.topics.size > 0));
                    const isAbsent = !isFuture && !isHoliday && !isPresent;

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedDay(ds)}
                        className={`h-10 rounded-xl text-xs font-extrabold border transition-all flex flex-col items-center justify-center ${
                          isPresent
                            ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                            : isUpcomingMilestone
                            ? 'bg-sky-100 text-sky-900 border-sky-300'
                            : isFuture
                            ? 'bg-slate-50 text-slate-400 border-slate-100'
                            : isHoliday
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : isAbsent
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-slate-100 text-slate-700'
                        } ${ds === todayStr ? 'ring-2 ring-blue-600' : ''}`}
                      >
                        <span>{day}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-600 pt-3">
                  <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500" /> Present (Verified Activity)</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-rose-100 border border-rose-300" /> Absent (No Activity)</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-100 border border-amber-300" /> Holiday (Sunday)</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-sky-100 border border-sky-300" /> Upcoming Milestone</span>
                </div>
              </div>

              {selectedDay && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <p className="font-extrabold text-slate-900">Record for {selectedDay}</p>
                  {selectedDayRecord ? (
                    <p>
                      Attempted: <b>{selectedDayRecord.attempted}</b> • Completed: <b>{selectedDayRecord.completed}</b> • Topics:{' '}
                      {Array.from(selectedDayRecord.topics).join(', ')}
                    </p>
                  ) : (
                    <p className="text-slate-500">No learning activity recorded on {selectedDay}.</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <h4 className="font-extrabold text-slate-900 uppercase">Recent Attendance History</h4>
                  {attendanceMetrics.history.length === 0 ? (
                    <p className="text-slate-500">Complete a puzzle or simulation today to record Present attendance.</p>
                  ) : (
                    attendanceMetrics.history.slice(0, 5).map((h) => (
                      <div key={h.date} className="flex justify-between py-1 border-b border-slate-200/60">
                        <span className="font-mono font-bold">{h.date}</span>
                        <span className="text-emerald-700 font-bold">{h.status} ({h.count} actions)</span>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2">
                  <h4 className="font-extrabold text-sky-900 uppercase">Upcoming Academic Dates</h4>
                  {upcomingAcademicDates.map((u) => (
                    <div key={u.date} className="flex justify-between py-1 border-b border-sky-200/60">
                      <span className="font-mono font-bold text-sky-900">{u.date}</span>
                      <span className="font-semibold text-sky-800">{u.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. QUESTIONS ATTEMPTED */}
          {cardId === 'questions_attempted' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
                  <span className="text-[10px] uppercase font-bold text-blue-700 block">Total Attempted</span>
                  <span className="text-2xl font-black text-blue-900 font-mono">{analytics.totalAttempted}</span>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">Correct</span>
                  <span className="text-2xl font-black text-emerald-700 font-mono">{analytics.totalCorrect}</span>
                </div>
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
                  <span className="text-[10px] uppercase font-bold text-rose-700 block">Incorrect</span>
                  <span className="text-2xl font-black text-rose-700 font-mono">
                    {Math.max(0, analytics.totalAttempted - analytics.totalCorrect)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase text-slate-600">Subject &amp; Topic-Wise Breakdown (Logic Arena + Quizzes)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {topicImprovementRows.map((row) => (
                    <div key={row.cat} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <p className="font-extrabold text-slate-900">{row.label}</p>
                        <p className="text-[11px] text-slate-500">{row.subject}</p>
                      </div>
                      <span className="font-mono font-black text-blue-700">{row.attempted} Qs</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase text-slate-600">Recently Attempted Questions &amp; Date History</h4>
                {allAttempts.length === 0 ? (
                  <p className="text-xs text-slate-500 p-3 rounded-xl bg-slate-50">No questions attempted yet.</p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
                    {allAttempts.slice(0, 10).map((att) => (
                      <div key={att.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-800">{CATEGORY_LABELS[att.category]}</span>
                          <span className="text-[11px] text-slate-500 block font-mono">
                            {att.puzzleId} • {att.completedAt.split('T')[0]} • {att.solvingTimeSeconds}s
                          </span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${att.isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {att.isCorrect ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. QUESTIONS COMPLETED */}
          {cardId === 'questions_completed' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block">Solved Challenges</span>
                  <span className="text-2xl font-black text-emerald-700 font-mono">{analytics.totalCorrect}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
                  <span className="text-[10px] font-bold uppercase text-blue-700 block">Completed Quizzes</span>
                  <span className="text-2xl font-black text-blue-800 font-mono">{analytics.quizHistory.length}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200">
                  <span className="text-[10px] font-bold uppercase text-indigo-700 block">3D Twin Sessions</span>
                  <span className="text-2xl font-black text-indigo-800 font-mono">{twinSimulations.length}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-600 block">Completion Rate</span>
                  <span className="text-2xl font-black text-slate-900 font-mono">{analytics.accuracyPercentage}%</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase text-slate-600">Completed Challenge &amp; Lesson History</h4>
                {allAttempts.filter((a) => a.isCorrect).length === 0 && analytics.quizHistory.length === 0 ? (
                  <p className="text-xs text-slate-500 p-3 rounded-xl bg-slate-50">Solve challenges in Logic Arena to see completed milestones here.</p>
                ) : (
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1 text-xs">
                    {allAttempts
                      .filter((a) => a.isCorrect)
                      .slice(0, 8)
                      .map((att) => (
                        <div key={att.id} className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between">
                          <span className="font-bold text-emerald-950">
                            {CATEGORY_LABELS[att.category]} — {att.difficulty.toUpperCase()}
                          </span>
                          <span className="font-mono text-[11px] text-emerald-700">
                            ✓ Solved ({att.completedAt.split('T')[0]})
                          </span>
                        </div>
                      ))}
                    {analytics.quizHistory.slice(0, 5).map((q) => (
                      <div key={q.id} className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between">
                        <span className="font-bold text-blue-950">
                          {q.category.replace('_', ' ')} Quiz ({q.score}/{q.totalQuestions})
                        </span>
                        <span className="font-mono text-[11px] text-blue-700">{q.percentage}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. INCORRECT ANSWERS */}
          {cardId === 'incorrect_answers' && (
            <div className="space-y-4">
              {repeatedMistakesSummary.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs space-y-1.5">
                  <span className="font-extrabold text-rose-900 uppercase">Repeated Mistake Tracking</span>
                  <div className="flex flex-wrap gap-2">
                    {repeatedMistakesSummary.map((rm) => (
                      <span key={rm.cat} className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-800 font-bold">
                        {rm.label}: {rm.count} mistake(s)
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {analytics.mistakeHistory.length === 0 ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-xs text-emerald-900 font-bold">
                  Zero incorrect answers logged! Still want to warm up? Pick a category below to practice similar questions.
                  <div className="flex flex-wrap justify-center gap-2 mt-3">
                    {(Object.keys(CATEGORY_LABELS) as PuzzleCategory[]).slice(0, 3).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setActivePracticeCat(cat);
                          setPracticeChoice('');
                          setPracticeResult(null);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                      >
                        Practice {cat.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {analytics.mistakeHistory.map((m) => (
                    <div key={m.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-black uppercase text-rose-600">
                            {m.category.replace('_', ' ')} • {m.date}
                          </span>
                          <p className="font-extrabold text-slate-900 mt-0.5">{m.question}</p>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setActivePracticeCat((m.category as PuzzleCategory) || 'logical_puzzles');
                              setPracticeIdx(0);
                              setPracticeChoice('');
                              setPracticeResult(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] inline-flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" /> Retry
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActivePracticeCat((m.category as PuzzleCategory) || 'logical_puzzles');
                              setPracticeIdx((p) => p + 1);
                              setPracticeChoice('');
                              setPracticeResult(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-bold text-[11px] inline-flex items-center gap-1"
                          >
                            <Play className="w-3 h-3" /> Similar Qs
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="p-2 rounded-lg bg-rose-50 border border-rose-200">
                          <span className="font-bold text-rose-700">Your Submitted Answer: </span>
                          {m.userAnswer}
                        </div>
                        <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                          <span className="font-bold text-emerald-700">Expected Answer: </span>
                          {m.correctAnswer}
                        </div>
                      </div>

                      <p className="text-slate-700 leading-relaxed">
                        <b>Step-by-Step Explanation: </b>
                        {m.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Live Retry / Practice Similar Interactive Simulator */}
              {activePracticeCat && activePracticeQ && (
                <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-indigo-900 uppercase">
                      Interactive Practice ({CATEGORY_LABELS[activePracticeCat]})
                    </span>
                    <button
                      type="button"
                      onClick={() => setActivePracticeCat(null)}
                      className="text-slate-500 hover:text-slate-800 font-bold"
                    >
                      Close
                    </button>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">{activePracticeQ.question}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {activePracticeQ.options.map((o) => (
                      <button
                        key={o}
                        type="button"
                        onClick={() => {
                          setPracticeChoice(o);
                          setPracticeResult(null);
                        }}
                        className={`p-2.5 rounded-xl border font-bold text-left ${
                          practiceChoice === o ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-800 border-slate-200'
                        }`}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={!practiceChoice}
                    onClick={handleVerifyRetry}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold disabled:opacity-50"
                  >
                    Submit &amp; Update Accuracy
                  </button>
                  {practiceResult && (
                    <div className={`p-3 rounded-xl border ${practiceResult === 'correct' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                      <p className="font-extrabold mb-1">
                        {practiceResult === 'correct' ? 'Great recovery! Accuracy updated.' : `Correct answer: ${activePracticeQ.correctAnswer}`}
                      </p>
                      <ol className="list-decimal list-inside space-y-0.5">
                        {activePracticeQ.steps.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 5. ACCURACY RATE */}
          {cardId === 'accuracy_rate' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row items-center gap-6 p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 120 120" className="w-32 h-32 -rotate-90">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="#E2E8F0" strokeWidth="12" />
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={314}
                      strokeDashoffset={314 - (314 * analytics.accuracyPercentage) / 100}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-2xl font-black text-slate-900 font-mono">{analytics.accuracyPercentage}%</span>
                    <span className="block text-[10px] font-bold text-slate-500">ACCURACY</span>
                  </div>
                </div>
                <div className="space-y-1.5 text-xs">
                  <p className="font-extrabold text-slate-900 uppercase">Verified Calculation Formula</p>
                  <p className="font-mono bg-white px-3 py-2 rounded-xl border border-slate-200 text-blue-700 font-bold">
                    ({analytics.totalCorrect} Correct / {analytics.totalAttempted} Total Attempted) × 100 = {analytics.accuracyPercentage}%
                  </p>
                  <p className="text-slate-600">
                    Updates automatically whenever you answer any challenge in Logic Arena, Quizzes, or Mistake Retry.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <h4 className="font-extrabold uppercase text-slate-600">Subject &amp; Topic Accuracy Bars</h4>
                {topicImprovementRows.map((row) => (
                  <div key={row.cat} className="space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>{row.label}</span>
                      <span className="font-mono text-blue-700">{row.overallPct}% ({row.correct}/{row.attempted})</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
                        style={{ width: `${row.overallPct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. TOPICS IMPROVEMENT */}
          {cardId === 'topics_improvement' && (
            <div className="space-y-3 text-xs">
              <p className="text-slate-600">
                Compares earlier vs recent half of your saved attempts across each ConceptAI topic:
              </p>
              <div className="space-y-2.5">
                {topicImprovementRows.map((row) => (
                  <div key={row.cat} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-extrabold text-slate-900">{row.label}</p>
                      <p className="text-[11px] text-slate-500">
                        Earlier: {row.earlierPct}% → Recent: {row.recentPct}% ({row.delta >= 0 ? `+${row.delta}%` : `${row.delta}%`})
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full font-extrabold text-[11px] self-start sm:self-auto ${
                        row.status === 'Improving' || row.status === 'Strong & Steady'
                          ? 'bg-emerald-100 text-emerald-800'
                          : row.status === 'Needs Practice'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. PERFORMANCE INSIGHTS */}
          {cardId === 'performance_insights' && (
            <div className="space-y-5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-extrabold uppercase text-slate-600 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-blue-600" /> Activity &amp; Consistency Analytics
                </span>
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                  {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`px-3 py-1 rounded-lg capitalize font-bold ${
                        timeframe === tf ? 'bg-blue-600 text-white' : 'text-slate-600'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              {/* SVG Bar Chart of Questions Over Time */}
              <div className="p-4 rounded-2xl bg-slate-950 text-white space-y-2">
                <p className="text-[11px] font-bold text-cyan-300 uppercase">
                  Questions Attempted Over Time ({timeframe})
                </p>
                <div className="flex items-end gap-3 h-36 pt-4">
                  {insightSeries.map((pt) => {
                    const maxV = Math.max(1, ...insightSeries.map((x) => x.value));
                    const barH = Math.max(8, Math.round((pt.value / maxV) * 95));
                    return (
                      <div key={pt.label} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-[10px] font-mono text-cyan-200">{pt.value}</span>
                        <div
                          className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-blue-600 to-cyan-400 transition-all duration-500"
                          style={{ height: `${barH}px` }}
                        />
                        <span className="text-[10px] font-mono text-slate-400">{pt.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 space-y-1">
                <p className="font-extrabold text-indigo-900 uppercase flex items-center gap-1.5">
                  <Brain className="w-4 h-4" /> AI Activity Insight
                </p>
                <p className="text-slate-700 leading-relaxed">
                  {analytics.totalAttempted === 0
                    ? 'No activity recorded yet. Complete your first 3D puzzle or quiz to unlock personalized pace and accuracy insights.'
                    : `You have solved ${analytics.totalCorrect} of ${analytics.totalAttempted} questions (${analytics.accuracyPercentage}% accuracy) across ${activityByDate.size} active day(s) averaging ${analytics.averageSolvingTimeSeconds}s per challenge.`}
                </p>
              </div>
            </div>
          )}

          {/* 8. ACADEMIC STRENGTHS */}
          {cardId === 'academic_strengths' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                <p className="font-extrabold text-emerald-900 uppercase flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-emerald-600" /> Consistently High-Performing Areas (75%+)
                </p>
                <div className="flex flex-wrap gap-2">
                  {analytics.strongTopics.map((st, idx) => (
                    <span key={idx} className="px-3 py-1.5 rounded-xl bg-white border border-emerald-200 text-emerald-800 font-bold capitalize">
                      {st}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-extrabold text-slate-700 uppercase">Recommended Master Challenges Based on Your Performance</p>
                {topicImprovementRows
                  .filter((r) => r.overallPct >= 70 || r.attempted === 0)
                  .slice(0, 3)
                  .map((r) => (
                    <div key={r.cat} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900">{r.label}</p>
                        <p className="text-[11px] text-slate-500">{r.subject}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-800 font-bold">
                        {r.attempted === 0 ? 'Explore Intro' : 'Try Master Tier'}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* 9. PROGRESS REPORTS */}
          {cardId === 'progress_reports' && (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
                  {(['weekly', 'monthly'] as const).map((rp) => (
                    <button
                      key={rp}
                      type="button"
                      onClick={() => setReportPeriod(rp)}
                      className={`px-3.5 py-1.5 rounded-lg capitalize font-bold ${
                        reportPeriod === rp ? 'bg-blue-600 text-white' : 'text-slate-600'
                      }`}
                    >
                      {rp} Report
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleDownloadPdfReport}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Report PDF</span>
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="font-black text-slate-900">
                    {user?.displayName || 'Concept Explorer'} — {reportPeriod.toUpperCase()} Summary
                  </span>
                  <span className="font-mono text-slate-500">{todayStr}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div><span className="text-slate-500 block">Attendance</span><b>{attendanceMetrics.percentage}%</b></div>
                  <div><span className="text-slate-500 block">Attempted</span><b>{analytics.totalAttempted}</b></div>
                  <div><span className="text-slate-500 block">Completed</span><b>{analytics.totalCorrect}</b></div>
                  <div><span className="text-slate-500 block">Accuracy</span><b>{analytics.accuracyPercentage}%</b></div>
                </div>
                <div className="space-y-1 pt-1">
                  <p className="font-bold text-slate-800 flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-blue-600" /> Subject Summary
                  </p>
                  {topicImprovementRows.map((r) => (
                    <div key={r.cat} className="flex justify-between text-[11px] py-0.5 border-b border-slate-200/50">
                      <span>{r.label}</span>
                      <span className="font-mono font-bold">{r.overallPct}% ({r.status})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 10. ACHIEVEMENTS */}
          {cardId === 'achievements' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs bg-indigo-50 border border-indigo-200 px-4 py-2.5 rounded-2xl">
                <span className="font-extrabold text-indigo-950 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-indigo-600" />
                  Unlocked Milestones: {achievementsList.filter((a) => a.unlocked).length} / {achievementsList.length}
                </span>
                <span className="text-indigo-700 font-bold">Auto-awarded from verified progress</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {achievementsList.map((ach) => (
                  <div
                    key={ach.id}
                    className={`p-4 rounded-2xl border transition-all duration-300 flex items-start gap-3 ${
                      ach.unlocked
                        ? 'bg-gradient-to-br from-blue-50 via-white to-indigo-50 border-blue-300 shadow-sm scale-[1.01]'
                        : 'bg-slate-50 border-slate-200 opacity-75'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        ach.unlocked ? 'bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {ach.unlocked ? <Unlock className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                    </div>
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-slate-900">{ach.title}</span>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${ach.unlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                          {ach.unlocked ? 'Unlocked' : ach.progress}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{ach.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
