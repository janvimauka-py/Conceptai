import React from 'react';
import { Home, Brain, Box, BarChart3, User, Settings, Bot } from 'lucide-react';
import { NavTab } from './Navbar';

interface LeftSidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSettings: () => void;
  onOpenAIAssistant: () => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeTab,
  onSelectTab,
  onOpenSettings,
  onOpenAIAssistant,
}) => {
  const items = [
    {
      id: 'home',
      label: 'Home',
      icon: <Home className="w-4 h-4" />,
      active: activeTab === 'home',
      onClick: () => onSelectTab('home'),
    },
    {
      id: 'logic_arena',
      label: 'Logic Arena',
      icon: <Brain className="w-4 h-4" />,
      active: activeTab === 'logic_arena',
      onClick: () => onSelectTab('logic_arena'),
    },
    {
      id: 'digital_twin_lab',
      label: '3D Labs',
      icon: <Box className="w-4 h-4" />,
      active: activeTab === 'digital_twin_lab',
      onClick: () => onSelectTab('digital_twin_lab'),
    },
    {
      id: 'progress',
      label: 'Progress',
      icon: <BarChart3 className="w-4 h-4" />,
      active: activeTab === 'progress',
      onClick: () => onSelectTab('progress'),
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: <User className="w-4 h-4" />,
      active: activeTab === 'profile',
      onClick: () => onSelectTab('profile'),
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-4 h-4" />,
      active: false,
      onClick: onOpenSettings,
    },
  ];

  return (
    <aside
      aria-label="Primary Sidebar Navigation"
      className="hidden lg:flex flex-col items-center justify-between w-[74px] shrink-0 py-4 px-2 sticky top-20 h-[calc(100vh-6rem)] rounded-3xl bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_8px_32px_-6px_rgba(59,91,219,0.12)] select-none z-30"
    >
      <div className="flex flex-col items-center space-y-2.5 w-full">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={item.onClick}
            title={item.label}
            className={`group w-full py-2.5 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all ${
              item.active
                ? 'bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white shadow-md shadow-indigo-500/25'
                : 'text-slate-500 hover:text-slate-900 hover:bg-white/90'
            }`}
          >
            <div className="transition-transform group-hover:scale-110">{item.icon}</div>
            <span className="text-[9.5px] font-bold tracking-tight leading-none text-center">
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {/* Bottom AI Assistant Mascot */}
      <button
        onClick={onOpenAIAssistant}
        title="Open AI Coach / Assistant"
        className="group flex flex-col items-center space-y-1.5 focus:outline-none mt-4"
      >
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#3B82F6] via-[#6366F1] to-[#22D3EE] p-0.5 shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform animate-float-slow">
          <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center">
            <Bot className="w-6 h-6 text-[#3B6AF6]" />
          </div>
        </div>
        <div className="px-2 py-1 rounded-xl bg-white border border-blue-100 shadow-sm text-[10px] font-extrabold text-slate-700 leading-tight text-center group-hover:text-blue-600 transition-colors">
          Ask me
          <br />
          anything!
        </div>
      </button>
    </aside>
  );
};
