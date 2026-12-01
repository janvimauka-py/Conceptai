import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  ArrowRight,
  Heart,
  Lightbulb,
  RefreshCw,
  Home,
  Brain,
  Box,
  BarChart3,
  User,
  Clock,
} from 'lucide-react';
import { NavTab } from '../components/common/Navbar';
import { TwinEnvironmentId } from '../types/digitalTwin';
import { useAuth } from '../context/AuthContext';
import {
  Lightbulb3DIcon,
  GradCapBooks3D,
  WriteNotes3DIcon,
  UploadNotes3DIcon,
  FocusTimer3DIcon,
} from '../components/home/DashboardIllustrations';
import { DashboardNotesModal } from '../components/home/DashboardNotesModal';
import { DashboardUploadModal } from '../components/home/DashboardUploadModal';
import { DashboardFocusTimerModal } from '../components/home/DashboardFocusTimerModal';
import { DashboardQuickSearchModal } from '../components/home/DashboardQuickSearchModal';
import {
  TimerMode,
  FocusTimerStats,
  formatTimerDisplay,
  loadUserNotes,
  loadUploadedNotes,
  loadFocusStats,
  saveFocusStats,
  loadFavoriteFacts,
  saveFavoriteFacts,
} from '../components/home/dashboardStorage';

interface HomePageProps {
  onNavigate: (tab: NavTab) => void;
  onSelectConceptPrompt?: (prompt: string, envId?: TwinEnvironmentId) => void;
}

interface DailyFactItem {
  id: string;
  text: string;
  category: 'Motivation' | 'Science Fact';
}

const DAILY_FACTS: DailyFactItem[] = [
  {
    id: 'small-steps',
    text: '“Small steps every day\nlead to big changes.”',
    category: 'Motivation',
  },
  {
    id: 'light-speed',
    text: 'Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.',
    category: 'Science Fact',
  },
  {
    id: 'consistent-learning',
    text: '“Curiosity turns difficult concepts into lasting understanding.”',
    category: 'Motivation',
  },
  {
    id: 'brain-neurons',
    text: 'Every time you learn something new, your brain forms and strengthens physical synaptic connections.',
    category: 'Science Fact',
  },
  {
    id: 'fibonacci-nature',
    text: 'Sunflower seed spirals and pinecones naturally follow Fibonacci numbers to pack efficiently.',
    category: 'Science Fact',
  },
  {
    id: 'spaced-practice',
    text: '“Focused 25-minute study sessions with short breaks boost memory retention far more than cramming.”',
    category: 'Motivation',
  },
];

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.08, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.45);
    });
  } catch {
    // Ignore audio unavailability
  }
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const activeUserId = user?.id || 'guest-student-01';

  const [searchInput, setSearchInput] = useState('');
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const [factIndex, setFactIndex] = useState(0);
  const [favoriteFactIds, setFavoriteFactIds] = useState<string[]>(() =>
    loadFavoriteFacts(activeUserId)
  );

  const [notesModalOpen, setNotesModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [timerModalOpen, setTimerModalOpen] = useState(false);
  const [noteDraftFromUpload, setNoteDraftFromUpload] = useState<{
    title: string;
    content: string;
    tag?: string;
  } | null>(null);

  const [notesCount, setNotesCount] = useState(() => loadUserNotes(activeUserId).length);
  const [uploadsCount, setUploadsCount] = useState(() => loadUploadedNotes(activeUserId).length);

  const [timerMode, setTimerMode] = useState<TimerMode>('focus');
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionGoal, setSessionGoal] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(
    user?.preferences?.soundEffects ?? true
  );
  const [focusStats, setFocusStats] = useState<FocusTimerStats>(() =>
    loadFocusStats(activeUserId)
  );
  const completedRef = useRef(false);

  // Live Focus Timer interval
  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setIsRunning(false);
          if (!completedRef.current) {
            completedRef.current = true;
            if (soundEnabled) playGentleChime();
            const earnedMins = Math.max(1, Math.round(totalSeconds / 60));
            setFocusStats((curr) => {
              const updated = {
                completedSessions: curr.completedSessions + 1,
                totalMinutes: curr.totalMinutes + earnedMins,
              };
              saveFocusStats(activeUserId, updated);
              return updated;
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, soundEnabled, totalSeconds, activeUserId]);

  const currentFact = DAILY_FACTS[factIndex % DAILY_FACTS.length];
  const isFactLiked = favoriteFactIds.includes(currentFact.id);

  const toggleFactLike = () => {
    setFavoriteFactIds((prev) => {
      const next = prev.includes(currentFact.id)
        ? prev.filter((id) => id !== currentFact.id)
        : [...prev, currentFact.id];
      saveFavoriteFacts(activeUserId, next);
      return next;
    });
  };

  const handleNextFact = () => {
    setFactIndex((prev) => (prev + 1) % DAILY_FACTS.length);
  };

  const handleSelectTimerMode = (nextMode: TimerMode, minutes = 25) => {
    const secs = Math.max(1, minutes) * 60;
    setIsRunning(false);
    completedRef.current = false;
    setTimerMode(nextMode);
    setTotalSeconds(secs);
    setSecondsLeft(secs);
  };

  const handleToggleTimerRunning = () => {
    if (secondsLeft === 0) {
      completedRef.current = false;
      setSecondsLeft(totalSeconds);
      setIsRunning(true);
      return;
    }
    completedRef.current = false;
    setIsRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    completedRef.current = false;
    setSecondsLeft(totalSeconds);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchModalOpen(true);
  };

  const firstName = user?.displayName?.trim().split(' ')[0];

  const mobileQuickNav: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Home', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'logic_arena', label: 'Logic Arena', icon: <Brain className="w-3.5 h-3.5" /> },
    { id: 'digital_twin_lab', label: '3D Labs', icon: <Box className="w-3.5 h-3.5" /> },
    { id: 'progress', label: 'Progress', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#F3F7FF]/95 via-[#EAF1FF]/90 to-[#F6F4FF]/95 backdrop-blur-2xl border border-white shadow-[0_24px_60px_-15px_rgba(59,130,246,0.16)] p-5 sm:p-8 lg:p-10 min-h-[calc(100vh-9.5rem)] flex flex-col justify-between">
      {/* Decorative Pastel-Blue Floating Orbs & Soft Wave Accents */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#BFDBFE]/35 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-[#C7D2FE]/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-[#93C5FD]/25 blur-3xl" />

      {/* Subtle 3D Blue Floating Spheres matching Reference Image */}
      <div className="pointer-events-none hidden sm:block absolute bottom-6 left-10 w-9 h-9 rounded-full bg-gradient-to-br from-[#93C5FD] via-[#60A5FA] to-[#3B82F6] opacity-75 shadow-lg shadow-blue-500/25" />
      <div className="pointer-events-none hidden md:block absolute bottom-8 right-1/4 w-5 h-5 rounded-full bg-gradient-to-br from-[#93C5FD] to-[#3B82F6] opacity-65 shadow-md shadow-blue-500/20" />
      <div className="pointer-events-none hidden lg:block absolute top-32 right-6 w-4 h-4 rounded-full bg-gradient-to-br from-[#93C5FD] to-[#3B82F6] opacity-70" />

      <div className="relative z-10 space-y-7 sm:space-y-8">
        {/* Mobile Quick Navigation Strip */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {mobileQuickNav.map((item) => {
            const active = item.id === 'home';
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
                  active
                    ? 'bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-sm'
                    : 'bg-white/80 text-[#5B6B8C] border border-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. TOP GREETING + SEARCH BAR + PROFILE AVATAR */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative pl-1">
            <svg
              viewBox="0 0 28 28"
              className="hidden sm:block w-6 h-6 text-[#60A5FA] absolute -left-6 -top-1"
              fill="none"
              aria-hidden="true"
            >
              <path d="M6 6L13 11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M3 14H12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M6 22L13 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#162447] leading-tight flex flex-wrap items-center gap-2.5">
              <span>Welcome Back!</span>
              <span className="inline-block animate-float-slow" role="img" aria-label="waving hand">
                👋
              </span>
            </h1>
            <p className="mt-1 text-sm sm:text-base font-medium text-[#5B6B8C]">
              Keep Learning. Keep Growing.
              {firstName && firstName !== 'Explorer' ? ` Ready when you are, ${firstName}.` : ''}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-center w-full md:w-auto">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 md:w-72">
              <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search anything..."
                aria-label="Search anything"
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/85 backdrop-blur-md border border-white shadow-[0_6px_20px_-4px_rgba(59,130,246,0.14)] text-xs sm:text-sm font-medium text-[#1E2B4D] placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-blue-300/70 transition"
              />
            </form>

            <button
              onClick={() => onNavigate('profile')}
              title="Open Your Profile"
              aria-label="Open Profile"
              className="w-11 h-11 rounded-full bg-white/90 border-2 border-white shadow-[0_6px_18px_-4px_rgba(59,130,246,0.22)] flex items-center justify-center overflow-hidden hover:scale-105 transition-transform shrink-0"
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.displayName || 'Profile'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#60A5FA] to-[#2563EB] text-white flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
              )}
            </button>
          </div>
        </div>

        {/* 2. FACT OF THE DAY SECTION */}
        <section className="relative pt-4">
          <div className="hidden sm:block pointer-events-none absolute -top-9 right-6 z-20 animate-float-slow">
            <GradCapBooks3D className="w-32 h-24 lg:w-36 lg:h-28 drop-shadow-md" />
          </div>

          <div className="relative rounded-[28px] bg-white/75 backdrop-blur-2xl border border-white shadow-[0_18px_45px_-12px_rgba(59,130,246,0.18)] p-5 sm:p-7 flex flex-col sm:flex-row items-center gap-5 sm:gap-7">
            <button
              onClick={handleNextFact}
              title="Click for next educational fact or quote"
              className="shrink-0 group focus:outline-none"
            >
              <Lightbulb3DIcon className="w-20 h-20 sm:w-24 sm:h-24 transition-transform duration-300 group-hover:scale-105" />
            </button>

            <div className="flex-1 w-full min-w-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pr-0 sm:pr-24">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#93C5FD] to-[#3B82F6] text-white flex items-center justify-center shadow-sm shadow-blue-500/25">
                    <Lightbulb className="w-3.5 h-3.5" />
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#162447] tracking-tight">
                    Fact of the Day
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EAF2FF] text-[#2563EB] text-[10px] font-bold">
                    {currentFact.category}
                  </span>
                </div>

                <button
                  onClick={handleNextFact}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 hover:bg-[#EAF2FF] border border-blue-100 text-[11px] font-bold text-[#3B82F6] transition"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Next</span>
                </button>
              </div>

              <div className="relative rounded-2xl bg-[#EEF4FF]/85 border border-white/95 px-5 sm:px-8 py-4 shadow-inner flex items-center justify-center gap-3">
                <p className="text-center text-sm sm:text-base font-semibold text-[#2B3A5E] whitespace-pre-line leading-relaxed">
                  {currentFact.text}
                </p>

                <button
                  onClick={toggleFactLike}
                  aria-label={isFactLiked ? 'Unlike fact' : 'Like fact'}
                  title={isFactLiked ? 'Saved to favorites' : 'Save to favorites'}
                  className={`p-1.5 rounded-full transition shrink-0 ${
                    isFactLiked
                      ? 'text-rose-500 bg-rose-50 scale-110'
                      : 'text-[#64748B] hover:text-rose-500 hover:bg-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFactLiked ? 'fill-rose-500' : ''}`} />
                </button>
              </div>
            </div>

            <svg
              viewBox="0 0 28 28"
              className="hidden md:block w-6 h-6 text-[#60A5FA] shrink-0 self-end mb-2"
              fill="none"
              aria-hidden="true"
            >
              <path d="M22 6L15 11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M25 14H16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M22 22L15 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </section>

        {/* 3. THREE MAIN FEATURE CARDS: WRITE NOTES, UPLOAD NOTES, FOCUS TIMER */}
        <section
          aria-label="Core Study Tools"
          className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 pt-1"
        >
          {/* Card 1: Write Notes */}
          <button
            type="button"
            onClick={() => setNotesModalOpen(true)}
            className="group text-left rounded-[28px] bg-white/85 backdrop-blur-xl border border-white shadow-[0_14px_38px_-10px_rgba(59,130,246,0.16)] hover:-translate-y-1.5 hover:shadow-[0_22px_48px_-10px_rgba(59,130,246,0.28)] transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between min-h-[235px]"
          >
            <div className="flex-1 flex items-center justify-center py-2">
              <WriteNotes3DIcon className="w-28 h-28 sm:w-32 sm:h-32 transition-transform duration-300 group-hover:scale-105" />
            </div>

            <div className="pt-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#162447]">
                  Write Notes
                </h3>
                <p className="text-[11px] font-medium text-[#64748B]">
                  {notesCount} saved {notesCount === 1 ? 'note' : 'notes'}
                </p>
              </div>
              <span className="w-9 h-9 rounded-full bg-[#DBE8FF] text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center shadow-sm transition-colors shrink-0">
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </button>

          {/* Card 2: Upload Notes */}
          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="group text-left rounded-[28px] bg-white/85 backdrop-blur-xl border border-white shadow-[0_14px_38px_-10px_rgba(59,130,246,0.16)] hover:-translate-y-1.5 hover:shadow-[0_22px_48px_-10px_rgba(59,130,246,0.28)] transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between min-h-[235px]"
          >
            <div className="flex-1 flex items-center justify-center py-2">
              <UploadNotes3DIcon className="w-28 h-28 sm:w-32 sm:h-32 transition-transform duration-300 group-hover:scale-105" />
            </div>

            <div className="pt-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#162447]">
                  Upload Notes
                </h3>
                <p className="text-[11px] font-medium text-[#64748B]">
                  {uploadsCount > 0 ? `${uploadsCount} uploaded file${uploadsCount === 1 ? '' : 's'}` : 'PDF, text & diagrams'}
                </p>
              </div>
              <span className="w-9 h-9 rounded-full bg-[#DBE8FF] text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center shadow-sm transition-colors shrink-0">
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </button>

          {/* Card 3: Focus Timer */}
          <button
            type="button"
            onClick={() => setTimerModalOpen(true)}
            className="group text-left rounded-[28px] bg-white/85 backdrop-blur-xl border border-white shadow-[0_14px_38px_-10px_rgba(59,130,246,0.16)] hover:-translate-y-1.5 hover:shadow-[0_22px_48px_-10px_rgba(59,130,246,0.28)] transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between min-h-[235px] relative"
          >
            {isRunning && (
              <span className="absolute top-4 right-4 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-extrabold tabular-nums shadow-md shadow-blue-500/25">
                <Clock className="w-3 h-3 animate-pulse" />
                {formatTimerDisplay(secondsLeft)}
              </span>
            )}

            <div className="flex-1 flex items-center justify-center py-2">
              <FocusTimer3DIcon className="w-28 h-28 sm:w-32 sm:h-32 transition-transform duration-300 group-hover:scale-105" />
            </div>

            <div className="pt-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#162447]">
                  Focus Timer
                </h3>
                <p className="text-[11px] font-medium text-[#64748B]">
                  {isRunning
                    ? 'Active session running'
                    : focusStats.completedSessions > 0
                    ? `${focusStats.completedSessions} session${focusStats.completedSessions === 1 ? '' : 's'} • ${focusStats.totalMinutes}m`
                    : `${Math.round(totalSeconds / 60)} min focus block`}
                </p>
              </div>
              <span className="w-9 h-9 rounded-full bg-[#DBE8FF] text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center shadow-sm transition-colors shrink-0">
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </button>
        </section>
      </div>

      {/* Interactive Modals for Home Dashboard Features */}
      <DashboardNotesModal
        key={`notes-${activeUserId}`}
        isOpen={notesModalOpen}
        onClose={() => setNotesModalOpen(false)}
        userId={activeUserId}
        initialDraft={noteDraftFromUpload}
        onClearInitialDraft={() => setNoteDraftFromUpload(null)}
        onNotesCountChange={setNotesCount}
      />

      <DashboardUploadModal
        key={`upload-${activeUserId}`}
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        userId={activeUserId}
        onOpenInNotesEditor={(draft) => {
          setUploadModalOpen(false);
          setNoteDraftFromUpload(draft);
          setNotesModalOpen(true);
        }}
        onUploadsCountChange={setUploadsCount}
      />

      <DashboardFocusTimerModal
        isOpen={timerModalOpen}
        onClose={() => setTimerModalOpen(false)}
        mode={timerMode}
        secondsLeft={secondsLeft}
        totalSeconds={totalSeconds}
        isRunning={isRunning}
        sessionGoal={sessionGoal}
        soundEnabled={soundEnabled}
        stats={focusStats}
        onSelectMode={handleSelectTimerMode}
        onToggleRunning={handleToggleTimerRunning}
        onReset={handleResetTimer}
        onChangeGoal={setSessionGoal}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      <DashboardQuickSearchModal
        key={`search-${searchInput}-${searchModalOpen ? 'open' : 'closed'}`}
        isOpen={searchModalOpen}
        initialQuery={searchInput}
        onClose={() => setSearchModalOpen(false)}
        onNavigate={onNavigate}
        onOpenTool={(tool) => {
          if (tool === 'notes') setNotesModalOpen(true);
          if (tool === 'upload') setUploadModalOpen(true);
          if (tool === 'timer') setTimerModalOpen(true);
        }}
        userNotes={loadUserNotes(activeUserId)}
      />
    </div>
  );
};
