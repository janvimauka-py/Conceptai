import React, { useState } from 'react';
import { Sparkles, Brain, Box, Boxes, BarChart3, User, Menu, X, Flame } from 'lucide-react';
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

  const navItems: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Home', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'logic_arena', label: 'Logic Arena', icon: <Brain className="w-4 h-4" /> },
    { id: 'digital_twin_lab', label: 'Digital Twin Lab', icon: <Boxes className="w-4 h-4 text-cyan-600" /> },
    { id: 'progress', label: 'My Progress', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
  ];

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-gray-200/60 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Tagline */}
        <div
          onClick={() => handleNavClick('home')}
          className="flex items-center space-x-2.5 cursor-pointer select-none group"
        >
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-electricBlue via-vibrantViolet to-aquaCyan flex items-center justify-center text-white shadow-glow-primary group-hover:scale-105 transition-all">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-extrabold text-base md:text-lg tracking-tight text-conceptText">
                Concept<span className="text-electricBlue">AI</span>
              </span>
              <span className="text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded-full bg-electricBlue/10 text-electricBlue border border-electricBlue/20">
                Simulation Universe
              </span>
            </div>
            <p className="hidden sm:block text-[10px] text-conceptText-muted font-medium -mt-0.5">
              Explore. Simulate. Experiment. Understand.
            </p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 bg-conceptBg p-1 rounded-full border border-gray-200/50">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-conceptPrimary shadow-sm'
                    : 'text-conceptText-muted hover:text-conceptText hover:bg-white/50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Stats & Auth Actions */}
        <div className="flex items-center space-x-3">
          {/* Daily Streak Badge */}
          <div
            className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 shadow-xs cursor-pointer hover:bg-amber-100 transition-all"
            title={`${analytics.currentStreak} Day Learning Streak`}
            onClick={() => handleNavClick('progress')}
          >
            <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 animate-pulse" />
            <span className="text-xs font-bold font-mono">{analytics.currentStreak}d</span>
          </div>

          {/* User Profile / Auth Button */}
          <button
            onClick={onOpenAuth}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-conceptPrimary/10 hover:bg-conceptPrimary/20 text-conceptPrimary text-xs font-bold transition-all"
          >
            <User className="w-3.5 h-3.5" />
            <span className="max-w-[100px] truncate">
              {user ? (isGuest ? 'Guest' : user.displayName) : 'Sign In'}
            </span>
          </button>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-conceptText hover:bg-conceptBg transition-all"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white/95 backdrop-blur-md px-4 py-3 space-y-1 shadow-lg animate-fade-in">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition-all ${
                  isActive
                    ? 'bg-conceptPrimary text-white shadow-sm'
                    : 'text-conceptText hover:bg-conceptBg'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
