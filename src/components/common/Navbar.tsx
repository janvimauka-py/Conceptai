import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  Brain,
  Box,
  BarChart3,
  User,
  Menu,
  X,
  Bell,
  Atom,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useProgress } from '../../context/ProgressContext';

export type NavTab = 'home' | 'logic_arena' | 'digital_twin_lab' | 'progress' | 'profile';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab, onOpenAuth }) => {
  const { user, isGuest } = useAuth();
  const { analytics } = useProgress();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const displayName = user ? (isGuest ? 'Guest' : user.displayName) : 'Janvi';
  const avatarInitial = displayName.charAt(0).toUpperCase() || 'J';

  // Navigation Order: 1. Home, 2. Logic Arena, 3. 3D Labs, 4. Progress, 5. Profile
  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'home',
      label: 'Home',
      icon: <Home className="w-4 h-4" />,
      isActive: activeTab === 'home',
      onClick: () => {
        onSelectTab('home');
        setMobileMenuOpen(false);
      },
    },
    {
      id: 'logic_arena',
      label: 'Logic Arena',
      icon: <Brain className="w-4 h-4" />,
      isActive: activeTab === 'logic_arena',
      onClick: () => {
        onSelectTab('logic_arena');
        setMobileMenuOpen(false);
      },
    },
    {
      id: 'digital_twin_lab',
      label: '3D Labs',
      icon: <Box className="w-4 h-4" />,
      isActive: activeTab === 'digital_twin_lab',
      onClick: () => {
        onSelectTab('digital_twin_lab');
        setMobileMenuOpen(false);
      },
    },
    {
      id: 'progress',
      label: 'Progress',
      icon: <BarChart3 className="w-4 h-4" />,
      isActive: activeTab === 'progress',
      onClick: () => {
        onSelectTab('progress');
        setMobileMenuOpen(false);
      },
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: <User className="w-4 h-4" />,
      isActive: activeTab === 'profile',
      onClick: () => {
        onSelectTab('profile');
        setMobileMenuOpen(false);
      },
    },
  ];

  const notifications = [
    {
      id: '1',
      title: '17 Logic Arena Worlds Live',
      desc: 'Test your reasoning across 12 upgraded puzzles + 5 new 3D missions with AI Logic Coach.',
      action: () => {
        onSelectTab('logic_arena');
        setNotifOpen(false);
      },
    },
    {
      id: '2',
      title: '14 Digital Twin Worlds Ready',
      desc: 'Explore all 12 core infrastructure twins plus new Smart City & Hospital 3D Twins.',
      action: () => {
        onSelectTab('digital_twin_lab');
        setNotifOpen(false);
      },
    },
    {
      id: '3',
      title: `Streak: ${analytics.currentStreak} Day${analytics.currentStreak === 1 ? '' : 's'}`,
      desc: `Solved ${analytics.totalCorrect} challenges at ${analytics.accuracyPercentage}% accuracy.`,
      action: () => {
        onSelectTab('progress');
        setNotifOpen(false);
      },
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full px-3 sm:px-6 py-2.5 bg-[#EEF4FF]/90 backdrop-blur-xl border-b border-white/80 shadow-[0_6px_24px_-8px_rgba(37,99,235,0.14)]">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
        {/* ConceptAI Brand Logo */}
        <div
          onClick={() => onSelectTab('home')}
          className="flex items-center space-x-2.5 cursor-pointer select-none group shrink-0"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#3B82F6] via-[#6366F1] to-[#22D3EE] flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <Atom className="w-6 h-6" />
          </div>
          <div className="leading-tight">
            <span className="font-extrabold text-lg tracking-tight text-slate-900">
              Concept<span className="text-[#3B6AF6]">AI</span>
            </span>
            <p className="hidden sm:block text-[10px] text-slate-500 font-semibold tracking-wide">
              Learn • Explore • Innovate
            </p>
          </div>
        </div>

        {/* Center Floating Glass Pill Navigation (Equal Spacing, Blue-Violet Gradients) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:grid grid-cols-5 items-center gap-1.5 bg-white/90 backdrop-blur-md p-1.5 rounded-full border border-white shadow-[0_8px_28px_-4px_rgba(59,91,219,0.14)]"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={item.onClick}
              className={`flex items-center justify-center space-x-2 px-4 lg:px-5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all duration-200 ${
                item.isActive
                  ? 'bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white shadow-md shadow-indigo-500/25 scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-indigo-50/70'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Right Actions: Notification Bell & User Avatar */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => {
                setNotifOpen((o) => !o);
                setUnreadCount(0);
              }}
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-white shadow-sm flex items-center justify-center text-slate-700 transition-all hover:scale-105"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-xl p-3 space-y-2 z-50 animate-fade-in">
                <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-100">
                  <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    Platform Updates
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-0.5">
                    <CheckCircle2 className="w-3 h-3" /> Active
                  </span>
                </div>
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={n.action}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-blue-50/70 transition-colors border border-transparent hover:border-blue-100"
                  >
                    <p className="text-xs font-bold text-slate-800">{n.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{n.desc}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => (user ? onSelectTab('profile') : onOpenAuth())}
            title={user ? `${displayName} — Open Profile` : 'Sign In / Profile'}
            className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#2563EB] to-[#7C3AED] text-white font-extrabold text-sm shadow-md shadow-indigo-500/25 flex items-center justify-center hover:scale-105 transition-transform border-2 border-white overflow-hidden"
          >
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              avatarInitial
            )}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            className="md:hidden w-10 h-10 rounded-full bg-white/90 border border-white shadow-sm flex items-center justify-center text-slate-700"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 rounded-2xl border border-white bg-white/95 backdrop-blur-xl px-3 py-3 space-y-1 shadow-xl animate-fade-in">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={item.onClick}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-left transition-all ${
                item.isActive
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
