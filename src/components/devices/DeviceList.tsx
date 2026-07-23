import React from 'react';
import { DeviceInfo } from '../../types';
import { Smartphone, Laptop, Tv, Monitor, Battery, Signal, Star, ShieldCheck, Send, QrCode, RefreshCw } from 'lucide-react';
import { soundEffects } from '../../lib/sound';

interface DeviceListProps {
  devices: DeviceInfo[];
  onSelectSend: (device: DeviceInfo) => void;
  onToggleFavorite: (deviceId: string) => void;
  onToggleTrusted: (deviceId: string) => void;
  onOpenPairing: () => void;
  onRefreshScan: () => void;
  isScanning: boolean;
}

export const DeviceList: React.FC<DeviceListProps> = ({
  devices,
  onSelectSend,
  onToggleFavorite,
  onToggleTrusted,
  onOpenPairing,
  onRefreshScan,
  isScanning,
}) => {
  const getOsBadge = (os: string) => {
    switch (os) {
      case 'windows':
        return { label: 'Windows', icon: <Laptop className="w-3.5 h-3.5 text-blue-500" /> };
      case 'linux':
        return { label: 'Linux', icon: <Laptop className="w-3.5 h-3.5 text-amber-500" /> };
      case 'macos':
        return { label: 'macOS', icon: <Laptop className="w-3.5 h-3.5 text-purple-500" /> };
      case 'ios':
        return { label: 'iOS', icon: <Smartphone className="w-3.5 h-3.5 text-indigo-500" /> };
      case 'android-tv':
        return { label: 'Android TV', icon: <Tv className="w-3.5 h-3.5 text-teal-500" /> };
      case 'chromeos':
        return { label: 'ChromeOS', icon: <Monitor className="w-3.5 h-3.5 text-cyan-500" /> };
      default:
        return { label: 'Android', icon: <Smartphone className="w-3.5 h-3.5 text-emerald-500" /> };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
            Discovered LAN Devices ({devices.length})
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Active peers broadcasting on local WiFi subnet
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => {
              soundEffects.playTap();
              onOpenPairing();
            }}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-sm transition-all"
          >
            <QrCode className="w-4 h-4" />
            <span>QR / PIN Pair</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playTap();
              onRefreshScan();
            }}
            disabled={isScanning}
            className="p-2.5 rounded-xl bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 transition-colors disabled:opacity-50"
            title="Scan Again"
          >
            <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Devices Grid */}
      {devices.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-neutral-900 amoled:bg-neutral-950 rounded-3xl border border-neutral-200 dark:border-neutral-800 p-8 space-y-3">
          <Smartphone className="w-12 h-12 mx-auto text-neutral-400 opacity-60" />
          <h4 className="text-base font-bold text-neutral-800 dark:text-neutral-200">
            No Devices Auto-Discovered
          </h4>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            Ensure both devices are connected to the same WiFi network and SRA Share is running on both. You can also pair manually via QR Code or PIN.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {devices.map((device) => {
            const osData = getOsBadge(device.os);

            return (
              <div
                key={device.id}
                className="p-5 rounded-3xl bg-white dark:bg-neutral-900 amoled:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 shadow-sm hover:border-blue-500/50 transition-all space-y-4"
              >
                {/* Device Card Top */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-2xl shrink-0 border border-neutral-200/50 dark:border-neutral-700/50">
                      {device.avatar || '📱'}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-neutral-900 dark:text-white truncate">
                          {device.name}
                        </h4>
                        <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                          {osData.icon}
                          {osData.label}
                        </span>
                      </div>

                      <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400 mt-0.5">
                        {device.ip}:{device.port}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        soundEffects.playTap();
                        onToggleFavorite(device.id);
                      }}
                      className={`p-2 rounded-xl transition-colors ${
                        device.isFavorite
                          ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40'
                          : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
                      }`}
                      title="Favorite Device"
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>

                    <button
                      onClick={() => {
                        soundEffects.playTap();
                        onToggleTrusted(device.id);
                      }}
                      className={`p-2 rounded-xl transition-colors ${
                        device.isTrusted
                          ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                          : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
                      }`}
                      title={device.isTrusted ? 'Trusted Device (Auto-Accept)' : 'Mark as Trusted'}
                    >
                      <ShieldCheck className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Specs Pill Row */}
                <div className="grid grid-cols-3 gap-2 py-2 px-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 text-[11px] text-neutral-600 dark:text-neutral-400 border border-neutral-200/50 dark:border-neutral-800">
                  <div className="flex items-center gap-1.5">
                    <Battery className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{device.batteryLevel}%</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Signal className="w-3.5 h-3.5 text-blue-500" />
                    <span>{device.signalStrength}% Signal</span>
                  </div>

                  <div className="flex items-center gap-1.5 truncate">
                    <span>Free: {device.storageFreeGB} GB</span>
                  </div>
                </div>

                {/* Send Button */}
                <button
                  onClick={() => {
                    soundEffects.playTap();
                    onSelectSend(device);
                  }}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Files to {device.name}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
