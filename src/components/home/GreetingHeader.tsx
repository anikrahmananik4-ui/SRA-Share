import React from 'react';
import { Send, Download, HardDrive, Wifi, Smartphone, Zap } from 'lucide-react';
import { AppSettings } from '../../types';
import { formatBytes } from '../../lib/crypto';
import { soundEffects } from '../../lib/sound';

interface GreetingHeaderProps {
  settings: AppSettings;
  onOpenSend: () => void;
  onOpenReceive: () => void;
  localIp: string;
}

export const GreetingHeader: React.FC<GreetingHeaderProps> = ({
  settings,
  onOpenSend,
  onOpenReceive,
  localIp,
}) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const freeStorageGB = 120;
  const totalStorageGB = 256;
  const usedStorageGB = totalStorageGB - freeStorageGB;
  const storagePercentage = Math.round((usedStorageGB / totalStorageGB) * 100);

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-6 sm:p-8 text-white shadow-xl shadow-blue-500/10">
        
        {/* Background Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 text-blue-100 text-xs sm:text-sm font-medium mb-1">
              <span>{getGreeting()}</span>
              <span>•</span>
              <span className="flex items-center gap-1 bg-white/15 px-2.5 py-0.5 rounded-full backdrop-blur-sm">
                <Smartphone className="w-3.5 h-3.5" />
                {settings.deviceName}
              </span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready for Ultra-Fast Transfers
            </h2>

            <div className="flex items-center gap-3 mt-3 text-xs text-blue-100/90 font-mono">
              <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-full border border-white/10">
                <Wifi className="w-3.5 h-3.5 text-emerald-300" />
                LAN IP: {localIp}
              </span>
              <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-full border border-white/10">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                Zero Data Needed
              </span>
            </div>
          </div>

          {/* Quick CTA Actions */}
          <div className="flex sm:flex-col gap-3 w-full sm:w-auto">
            <button
              onClick={() => {
                soundEffects.playTap();
                onOpenSend();
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-blue-600 font-bold text-sm shadow-lg shadow-black/10 hover:bg-blue-50 active:scale-95 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Send Files</span>
            </button>

            <button
              onClick={() => {
                soundEffects.playTap();
                onOpenReceive();
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-bold text-sm border border-white/20 active:scale-95 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Receive</span>
            </button>
          </div>
        </div>

        {/* Storage Bar Overview */}
        <div className="mt-6 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-blue-100 font-medium">
            <HardDrive className="w-4 h-4 text-emerald-300" />
            <span>Internal Device Storage</span>
          </div>

          <div className="w-full sm:w-1/2 space-y-1.5">
            <div className="flex justify-between text-[11px] font-medium text-blue-100">
              <span>Used {usedStorageGB} GB</span>
              <span>{freeStorageGB} GB Free / {totalStorageGB} GB</span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/30 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-500"
                style={{ width: `${storagePercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
