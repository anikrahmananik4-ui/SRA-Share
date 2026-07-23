import React from 'react';
import { Home, Send, Smartphone, FolderOpen, Settings } from 'lucide-react';
import { soundEffects } from '../../lib/sound';

export type NavTab = 'home' | 'transfer' | 'devices' | 'files' | 'settings';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  activeTransferCount: number;
  discoveredDevicesCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  activeTransferCount,
  discoveredDevicesCount,
}) => {
  const tabs = [
    { id: 'home' as NavTab, label: 'Home', icon: Home },
    {
      id: 'transfer' as NavTab,
      label: 'Transfer',
      icon: Send,
      badge: activeTransferCount > 0 ? activeTransferCount : undefined,
    },
    {
      id: 'devices' as NavTab,
      label: 'Devices',
      icon: Smartphone,
      badge: discoveredDevicesCount > 0 ? discoveredDevicesCount : undefined,
    },
    { id: 'files' as NavTab, label: 'Files', icon: FolderOpen },
    { id: 'settings' as NavTab, label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/90 dark:bg-neutral-900/90 amoled:bg-black/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 pb-safe">
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => {
                soundEffects.playTap();
                onTabChange(tab.id);
              }}
              className="relative flex flex-col items-center justify-center w-14 h-full group"
            >
              <div
                className={`flex items-center justify-center w-10 h-8 rounded-full transition-all ${
                  isActive
                    ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 scale-105'
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.badge !== undefined && (
                  <span className="absolute top-1 right-2 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
