import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  Search,
  Box,
  BarChart3,
  User,
  Menu,
  X,
  Bell,
  Atom,
  Sparkles,
  CheckCircle2,
  Brain,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useProgress } from '../../context/ProgressContext';

export type NavTab = 'home' | 'logic_arena' | 'digital_twin_lab' | 'progress' | 'profile';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onSearchClick: () => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onSearchClick,
  onOpenAuth,
}) => {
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

  const navItems: Array<{
    id: string;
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
      id: 'search',
      label: 'Search',
      icon: <Search className="w-4 h-4" />,
      isActive: false,
      onClick: () => {
        onSearchClick();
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
      title: '12 Digital Twins Ready',
      desc: 'Explore Space, Disaster, Bridge, Earth & Ozone, Water, and 7 more interactive 3D worlds.',
      action: () => {
        onSelectTab('digital_twin_lab');
        setNotifOpen(false);
      },
    },
    {
      id: '2',
      title: `Learning Streak: ${analytics.currentStreak} Day${analytics.currentStreak === 1 ? '' : 's'}`,
      desc: 'Visit Progress or Logic Arena to continue your interactive streak.',
      action: () => {
        onSelectTab('progress');
        setNotifOpen(false);
      },
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full px-3 sm:px-6 pt-3 pb-1">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <div
          onClick={() => onSelectTab('home')}
          className="flex items-center space-x-2.5 cursor-pointer select-none group shrink-0"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#3B82F6] via-[#6366F1] to-[#22D3EE] flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <Atom className="w-6 h-6" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center space-x-1">
              <span className="font-extrabold text-lg tracking-tight text-slate-900">
                Concept<span className="text-[#3B6AF6]">AI</span>
              </span>
            </div>
            <p className="hidden sm:block text-[10px] text-slate-500 font-semibold tracking-wide">
              Learn • Explore • Innovate
            </p>
          </div>
        </div>

        {/* Center Floating Glass Navigation Pill */}
        <nav className="hidden md:flex items-center space-x-1 bg-white/90 backdrop-blur-md p-1.5 rounded-full border border-white shadow-[0_6px_24px_-4px_rgba(59,91,219,0.12)]">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={item.onClick}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                item.isActive
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-md shadow-blue-500/25'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Right Actions: Logic Arena quick pill (compact), Notification Bell, Avatar */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <button
            onClick={() => onSelectTab('logic_arena')}
            title="Open 3D Logic & Reasoning Arena"
            className={`hidden xl:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
              activeTab === 'logic_arena'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white/85 hover:bg-white text-slate-700 border-white shadow-sm'
            }`}
          >
            <Brain className="w-3.5 h-3.5 text-indigo-500" />
            <span className={activeTab === 'logic_arena' ? 'text-white' : ''}>Logic Arena</span>
          </button>

          {/* Notification Bell */}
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
                    Platform Notifications
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-0.5">
                    <CheckCircle2 className="w-3 h-3" /> All synced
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

          {/* User Avatar */}
          <button
            onClick={() => (user ? onSelectTab('profile') : onOpenAuth())}
            title={user ? `${displayName} — Open Profile` : 'Sign In / Profile'}
            className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#2563EB] to-[#6366F1] text-white font-extrabold text-sm shadow-md shadow-blue-500/25 flex items-center justify-center hover:scale-105 transition-transform border-2 border-white overflow-hidden"
          >
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              avatarInitial
            )}
          </button>

          {/* Mobile Hamburger */}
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
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
          <button
            onClick={() => {
              onSelectTab('logic_arena');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-left transition-all ${
              activeTab === 'logic_arena'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>Logic Arena</span>
          </button>
        </div>
      )}
    </header>
  );
};
