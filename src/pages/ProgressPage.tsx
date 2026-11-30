import React, { useState, useMemo } from 'react';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../context/AuthContext';
import { getUserAttempts } from '../services/userPersistenceService';
import { PuzzleAttemptRecord } from '../types/puzzles';
import {
  CalendarClock3DIcon,
  ClipboardCheck3DIcon,
  GreenCheck3DIcon,
  RedCross3DIcon,
  TargetDart3DIcon,
  StackedBooks3DIcon,
  InsightsChart3DIcon,
  TrophyCup3DIcon,
  LaptopReport3DIcon,
  MedalAward3DIcon,
} from '../components/progress/Progress3DIcons';
import {
  ProgressCardDetailsModal,
  ProgressCardId,
} from '../components/progress/ProgressCardDetailsModal';

export const ProgressPage: React.FC = () => {
  const { analytics, twinSimulations } = useProgress();
  const { user } = useAuth();
  const [activeCardId, setActiveCardId] = useState<ProgressCardId | null>(null);

  const allAttempts: PuzzleAttemptRecord[] = useMemo(() => {
    try {
      return getUserAttempts(user?.id || 'guest-student-01');
    } catch {
      return [];
    }
  }, [user?.id, analytics.totalAttempted]);

  const totalIncorrect = Math.max(0, analytics.totalAttempted - analytics.totalCorrect);
  const hasAnyActivity =
    analytics.totalAttempted > 0 ||
    analytics.quizHistory.length > 0 ||
    twinSimulations.length > 0;

  const cards: Array<{
    id: ProgressCardId;
    title: string;
    icon: React.ReactNode;
    liveMetric: string;
    badgeTone: string;
  }> = [
    {
      id: 'attendance_calendar',
      title: 'My Attendance\nCalendar',
      icon: <CalendarClock3DIcon />,
      liveMetric: hasAnyActivity ? `${analytics.recentActivity.length}d active` : 'View calendar',
      badgeTone: 'text-blue-600 bg-blue-50 border-blue-100',
    },
    {
      id: 'questions_attempted',
      title: 'Questions\nAttempted',
      icon: <ClipboardCheck3DIcon />,
      liveMetric: `${analytics.totalAttempted} attempted`,
      badgeTone: 'text-blue-600 bg-blue-50 border-blue-100',
    },
    {
      id: 'questions_completed',
      title: 'Questions\nCompleted',
      icon: <GreenCheck3DIcon />,
      liveMetric: `${analytics.totalCorrect} solved`,
      badgeTone: 'text-emerald-700 bg-emerald-50 border-emerald-100',
    },
    {
      id: 'incorrect_answers',
      title: 'Incorrect\nAnswers',
      icon: <RedCross3DIcon />,
      liveMetric: `${totalIncorrect} review`,
      badgeTone: 'text-rose-700 bg-rose-50 border-rose-100',
    },
    {
      id: 'accuracy_rate',
      title: 'Accuracy\nRate',
      icon: <TargetDart3DIcon />,
      liveMetric: `${analytics.accuracyPercentage}%`,
      badgeTone: 'text-blue-700 bg-blue-50 border-blue-100',
    },
    {
      id: 'topics_improvement',
      title: 'Topics\nImprovement',
      icon: <StackedBooks3DIcon />,
      liveMetric: hasAnyActivity ? 'Topic trends' : 'Track topics',
      badgeTone: 'text-indigo-700 bg-indigo-50 border-indigo-100',
    },
    {
      id: 'performance_insights',
      title: 'Performance\nInsights',
      icon: <InsightsChart3DIcon />,
      liveMetric: hasAnyActivity ? `${analytics.averageSolvingTimeSeconds}s avg` : 'View charts',
      badgeTone: 'text-blue-700 bg-blue-50 border-blue-100',
    },
    {
      id: 'academic_strengths',
      title: 'Academic\nStrengths',
      icon: <TrophyCup3DIcon />,
      liveMetric:
        analytics.strongTopics[0] && analytics.strongTopics[0] !== 'Building foundation'
          ? analytics.strongTopics[0]
          : 'Strengths',
      badgeTone: 'text-blue-700 bg-blue-50 border-blue-100',
    },
    {
      id: 'progress_reports',
      title: 'Progress\nReports',
      icon: <LaptopReport3DIcon />,
      liveMetric: 'Export PDF',
      badgeTone: 'text-indigo-700 bg-indigo-50 border-indigo-100',
    },
    {
      id: 'achievements',
      title: 'Achievements',
      icon: <MedalAward3DIcon />,
      liveMetric: hasAnyActivity ? 'Badges live' : 'View badges',
      badgeTone: 'text-violet-700 bg-violet-50 border-violet-100',
    },
  ];

  return (
    <div className="min-h-[76vh] flex flex-col justify-center py-6 sm:py-10 px-2 sm:px-4 max-w-6xl mx-auto animate-fade-in">
      {/* Exact 5x2 Frosted Glassmorphism Card Grid Matching Reference Screenshot */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setActiveCardId(card.id)}
            className="group relative rounded-[28px] bg-white/88 backdrop-blur-xl border border-white/95 shadow-[0_14px_38px_-10px_rgba(37,99,235,0.22),0_0_24px_rgba(255,255,255,0.65)] hover:shadow-[0_20px_44px_-8px_rgba(37,99,235,0.34),0_0_32px_rgba(147,197,253,0.55)] hover:-translate-y-1 transition-all duration-200 px-4 py-7 sm:py-8 flex flex-col items-center justify-center text-center gap-4 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            <div className="transition-transform duration-200 group-hover:scale-105">
              {card.icon}
            </div>

            <div className="space-y-1.5">
              <h2 className="text-[14px] sm:text-[15px] font-bold text-slate-800 leading-snug whitespace-pre-line">
                {card.title}
              </h2>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border opacity-85 group-hover:opacity-100 transition-opacity capitalize ${card.badgeTone}`}
              >
                {card.liveMetric}
              </span>
            </div>
          </button>
        ))}
      </div>

      {!hasAnyActivity && (
        <p className="text-center text-xs sm:text-sm font-semibold text-slate-600 mt-6">
          Start learning to see your progress here! Click any card above to inspect attendance, goals, or achievements.
        </p>
      )}

      {/* Detailed Interactive Popup for All 10 Cards */}
      <ProgressCardDetailsModal
        cardId={activeCardId}
        onClose={() => setActiveCardId(null)}
        allAttempts={allAttempts}
      />
    </div>
  );
};
