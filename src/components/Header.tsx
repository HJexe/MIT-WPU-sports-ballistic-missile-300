import React from 'react';
import { BookOpen } from 'lucide-react';

export type NavTab = 'cockpit' | 'credits' | 'slots' | 'sandbox' | 'reverse';

interface HeaderProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  hoursCompleted: number;
  totalTargetHours: number;
  completedStepsCount: number;
  onOpenGuide: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  hoursCompleted,
  totalTargetHours,
  completedStepsCount,
  onOpenGuide,
}) => {
  const navItems: { id: NavTab; label: string; badge?: string }[] = [
    { id: 'cockpit', label: 'Cockpit' },
    { id: 'credits', label: '30h Tracker', badge: `${hoursCompleted.toFixed(0)}/${totalTargetHours}h` },
    { id: 'slots', label: 'Slot Matrix' },
    { id: 'sandbox', label: 'Sandbox' },
    { id: 'reverse', label: 'Reverse Studio' },
  ];

  return (
    <header className="border-b border-zinc-800 bg-black/95 sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('cockpit')}
          className="flex items-center gap-3 shrink-0 text-left focus:outline-none"
        >
          <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center font-black text-xs tracking-wider shrink-0">
            WPU
          </div>
          <span className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            Mit wpu sports sniper 3000
          </span>
        </button>

        {/* Zone 2: 5 Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 flex items-center gap-1.5 ${
                  isActive
                    ? 'text-white border-b-2 border-white font-semibold'
                    : 'hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="font-mono text-xs text-zinc-400 tabular-nums">
                    ({item.badge})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action Button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenGuide}
            className="px-3.5 py-1.5 text-xs font-bold rounded-md bg-white hover:bg-zinc-200 text-black transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 shadow-sm"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>How to Use</span>
            <span className="font-mono text-[11px] text-zinc-600 tabular-nums">
              {completedStepsCount}/4
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Row */}
      <div className="md:hidden flex items-center justify-around border-t border-zinc-800 px-2 py-2 text-xs bg-black overflow-x-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`py-1 px-2.5 rounded whitespace-nowrap shrink-0 ${
              activeTab === item.id ? 'text-white font-bold bg-zinc-900' : 'text-zinc-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};
