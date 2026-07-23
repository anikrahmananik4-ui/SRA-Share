import React, { useState } from 'react';
import { Wifi, QrCode, Sun, Moon, Sparkles, Volume2, VolumeX, ShieldCheck, Cpu } from 'lucide-react';
import { AppSettings, ThemeMode, AccentColor } from '../../types';
import { soundEffects } from '../../lib/sound';
import { ACCENT_COLORS } from '../../lib/theme';

interface NavbarProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onOpenPairing: () => void;
  isOnline: boolean;
  localIp: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  onUpdateSettings,
  onOpenPairing,
  isOnline,
  localIp,
}) => {
  const [showDeveloperModal, setShowDeveloperModal] = useState(false);

  const toggleSound = () => {
    const nextSound = !settings.soundNotifications;
    onUpdateSettings({ soundNotifications: nextSound });
    if (nextSound) soundEffects.playTap();
  };

  const cycleTheme = () => {
    soundEffects.playTap();
    const themes: ThemeMode[] = ['light', 'dark', 'amoled', 'dynamic'];
    const currentIndex = themes.indexOf(settings.themeMode);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    onUpdateSettings({ themeMode: nextTheme });
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/80 dark:bg-neutral-900/80 amoled:bg-black/90 border-b border-neutral-200/80 dark:border-neutral-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="relative group cursor-pointer" onClick={() => setShowDeveloperModal(true)}>
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Wifi className="w-5 h-5 animate-pulse" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-neutral-900 rounded-full" title="LAN Active" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  SRA Share
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 rounded-full border border-blue-200 dark:border-blue-800/50">
                  v1.0 ULTRA
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 font-medium hidden md:block">
                SRA Digital Labs • Sahadatur Rahman Anik
              </p>
            </div>
          </div>

          {/* Network Status & Quick Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* IP Badge */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800/80 text-xs text-neutral-700 dark:text-neutral-300 font-mono border border-neutral-200 dark:border-neutral-700">
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-ping' : 'bg-rose-500'}`} />
              <span>{localIp}:3000</span>
            </div>

            {/* QR / Pair Button */}
            <button
              onClick={() => {
                soundEffects.playTap();
                onOpenPairing();
              }}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs sm:text-sm shadow-sm transition-all active:scale-95"
            >
              <QrCode className="w-4 h-4" />
              <span className="hidden sm:inline">Pair Device</span>
            </button>

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              className="p-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title={settings.soundNotifications ? 'Mute Sounds' : 'Enable Sounds'}
            >
              {settings.soundNotifications ? <Volume2 className="w-5 h-5 text-blue-600 dark:text-blue-400" /> : <VolumeX className="w-5 h-5 text-neutral-400" />}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={cycleTheme}
              className="p-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors flex items-center justify-center"
              title={`Theme: ${settings.themeMode.toUpperCase()}`}
            >
              {settings.themeMode === 'light' && <Sun className="w-5 h-5 text-amber-500" />}
              {settings.themeMode === 'dark' && <Moon className="w-5 h-5 text-indigo-400" />}
              {settings.themeMode === 'amoled' && <Sparkles className="w-5 h-5 text-purple-400" />}
              {settings.themeMode === 'dynamic' && <Cpu className="w-5 h-5 text-emerald-500" />}
            </button>
          </div>
        </div>
      </header>

      {/* Developer & Brand Modal */}
      {showDeveloperModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 amoled:bg-neutral-950 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-neutral-200 dark:border-neutral-800 shadow-2xl relative text-center">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-500/30">
              <ShieldCheck className="w-9 h-9" />
            </div>

            <h3 className="text-2xl font-bold text-neutral-900 dark:text-white">SRA Share</h3>
            <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold mt-1">
              Official Production Platform
            </p>

            <div className="my-6 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 text-left text-xs space-y-2 border border-neutral-200/60 dark:border-neutral-700/50">
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Developer:</span>
                <span className="font-semibold text-neutral-900 dark:text-white">Sahadatur Rahman Anik</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Organization:</span>
                <span className="font-semibold text-neutral-900 dark:text-white">SRA Digital Labs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Engine Protocol:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">WiFi / LAN Chunked Socket</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Checksum Security:</span>
                <span className="font-semibold text-neutral-900 dark:text-white">SHA-256 / CRC32</span>
              </div>
            </div>

            <button
              onClick={() => setShowDeveloperModal(false)}
              className="w-full py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Close Info
            </button>
          </div>
        </div>
      )}
    </>
  );
};
