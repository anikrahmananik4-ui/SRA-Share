import React from 'react';
import { AppSettings, TargetOS, ThemeMode, AccentColor } from '../../types';
import { ACCENT_COLORS } from '../../lib/theme';
import { Smartphone, ShieldCheck, Palette, HardDrive, Trash2, Cpu, Save, Volume2 } from 'lucide-react';
import { soundEffects } from '../../lib/sound';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onClearCache: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
  onClearCache,
}) => {
  const avatars = ['📱', '💻', '🖥️', '📺', '🚀', '⚡', '🛡️', '🌐'];
  const osOptions: { id: TargetOS; label: string }[] = [
    { id: 'android', label: 'Android' },
    { id: 'windows', label: 'Windows' },
    { id: 'linux', label: 'Linux' },
    { id: 'macos', label: 'macOS' },
    { id: 'ios', label: 'iOS' },
    { id: 'chromeos', label: 'ChromeOS' },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-8">
      
      {/* Header */}
      <div>
        <h3 className="text-xl font-bold text-neutral-900 dark:text-white">Settings & Customization</h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Configure device identity, transfer protocol, themes, and storage
        </p>
      </div>

      {/* SECTION 1: DEVICE IDENTITY */}
      <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 amoled:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-3">
          <Smartphone className="w-4 h-4 text-blue-500" />
          <span>Device Identity</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-neutral-700 dark:text-neutral-300">
              Device Name
            </label>
            <input
              type="text"
              value={settings.deviceName}
              onChange={(e) => onUpdateSettings({ deviceName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-neutral-700 dark:text-neutral-300">
              Operating System Flag
            </label>
            <select
              value={settings.deviceOS}
              onChange={(e) => onUpdateSettings({ deviceOS: e.target.value as TargetOS })}
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {osOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Avatar Picker */}
        <div className="space-y-1.5 text-xs">
          <label className="font-semibold text-neutral-700 dark:text-neutral-300 block">
            Avatar Icon
          </label>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {avatars.map((av) => (
              <button
                key={av}
                onClick={() => {
                  soundEffects.playTap();
                  onUpdateSettings({ deviceAvatar: av });
                }}
                className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                  settings.deviceAvatar === av
                    ? 'bg-blue-600 ring-2 ring-blue-500/50 scale-110'
                    : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 2: TRANSFER PROTOCOL */}
      <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 amoled:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-3">
          <Cpu className="w-4 h-4 text-emerald-500" />
          <span>Transfer Engine Parameters</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-neutral-700 dark:text-neutral-300">
              Chunk Size Protocol
            </label>
            <select
              value={settings.chunkSizeKB}
              onChange={(e) => onUpdateSettings({ chunkSizeKB: parseInt(e.target.value, 10) })}
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={256}>256 KB (Ultra Low Memory)</option>
              <option value={512}>512 KB (Balanced Standard)</option>
              <option value={1024}>1024 KB / 1 MB (High Speed WiFi)</option>
              <option value={2048}>2048 KB / 2 MB (Maximum Throughput)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-neutral-700 dark:text-neutral-300">
              Parallel Streams
            </label>
            <select
              value={settings.maxParallelStreams}
              onChange={(e) => onUpdateSettings({ maxParallelStreams: parseInt(e.target.value, 10) })}
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={1}>1 Stream (Sequential)</option>
              <option value={2}>2 Parallel Streams</option>
              <option value={4}>4 Parallel Streams (Recommended)</option>
              <option value={8}>8 Parallel Streams (High RAM)</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 pt-2 text-xs">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoAcceptFromTrusted}
              onChange={(e) => onUpdateSettings({ autoAcceptFromTrusted: e.target.checked })}
              className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
            />
            <span className="font-semibold text-neutral-700 dark:text-neutral-300">
              Auto-Accept files from Trusted Devices
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.enableEncryption}
              onChange={(e) => onUpdateSettings({ enableEncryption: e.target.checked })}
              className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
            />
            <span className="font-semibold text-neutral-700 dark:text-neutral-300">
              Enable AES Chunk Encryption
            </span>
          </label>
        </div>
      </div>

      {/* SECTION 3: THEME & COLOR ACCENT */}
      <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 amoled:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-3">
          <Palette className="w-4 h-4 text-purple-500" />
          <span>Material You Styling</span>
        </div>

        {/* Theme Modes */}
        <div className="space-y-2 text-xs">
          <label className="font-semibold text-neutral-700 dark:text-neutral-300 block">
            Theme Mode
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(['light', 'dark', 'amoled', 'dynamic'] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => {
                  soundEffects.playTap();
                  onUpdateSettings({ themeMode: mode });
                }}
                className={`py-2.5 px-3 rounded-xl font-bold uppercase text-[11px] transition-all border ${
                  settings.themeMode === mode
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Accent Colors */}
        <div className="space-y-2 text-xs">
          <label className="font-semibold text-neutral-700 dark:text-neutral-300 block">
            Accent Color Palette
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {(Object.keys(ACCENT_COLORS) as AccentColor[]).map((key) => {
              const data = ACCENT_COLORS[key];
              const isSelected = settings.accentColor === key;

              return (
                <button
                  key={key}
                  onClick={() => {
                    soundEffects.playTap();
                    onUpdateSettings({ accentColor: key });
                  }}
                  style={{ backgroundColor: data.primary }}
                  className={`py-2.5 px-2 rounded-xl text-white font-bold text-[10px] transition-transform ${
                    isSelected ? 'ring-4 ring-blue-400 scale-105 shadow-md' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {data.name.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 4: STORAGE CLEANER */}
      <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 amoled:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-3">
          <HardDrive className="w-4 h-4 text-amber-500" />
          <span>Storage & Cache</span>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-bold text-neutral-900 dark:text-white">Clear IndexedDB Temporary Chunks</p>
            <p className="text-neutral-500 dark:text-neutral-400 mt-0.5">
              Removes cached chunk buffers and resets local offline storage cache
            </p>
          </div>

          <button
            onClick={() => {
              soundEffects.playTap();
              onClearCache();
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold border border-rose-200 dark:border-rose-800/50 hover:bg-rose-100 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Purge Storage Cache</span>
          </button>
        </div>
      </div>

      {/* DEVELOPER & COMPANY BRANDING FOOTER */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 text-white text-center space-y-2 border border-neutral-800">
        <h4 className="text-base font-extrabold tracking-tight">SRA Share • Official Platform</h4>
        <p className="text-xs text-neutral-400">
          Created & Maintained by <span className="text-blue-400 font-semibold">Sahadatur Rahman Anik</span>
        </p>
        <p className="text-[11px] text-neutral-500 font-mono">
          SRA Digital Labs • All Rights Reserved © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
};
