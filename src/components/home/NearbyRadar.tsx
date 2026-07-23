import React from 'react';
import { DeviceInfo } from '../../types';
import { Wifi, RefreshCw, Battery, Signal, Smartphone, Laptop, Tv, Monitor } from 'lucide-react';
import { soundEffects } from '../../lib/sound';

interface NearbyRadarProps {
  discoveredDevices: DeviceInfo[];
  onSelectDevice: (device: DeviceInfo) => void;
  onRefreshScan: () => void;
  isScanning: boolean;
}

export const NearbyRadar: React.FC<NearbyRadarProps> = ({
  discoveredDevices,
  onSelectDevice,
  onRefreshScan,
  isScanning,
}) => {
  const getOsIcon = (os: string) => {
    switch (os) {
      case 'windows':
      case 'linux':
      case 'macos':
        return <Laptop className="w-3.5 h-3.5 text-blue-500" />;
      case 'android-tv':
        return <Tv className="w-3.5 h-3.5 text-purple-500" />;
      case 'chromeos':
        return <Monitor className="w-3.5 h-3.5 text-amber-500" />;
      default:
        return <Smartphone className="w-3.5 h-3.5 text-emerald-500" />;
    }
  };

  return (
    <div className="bg-white dark:bg-neutral-900 amoled:bg-neutral-950 rounded-3xl p-6 border border-neutral-200/80 dark:border-neutral-800 shadow-sm relative overflow-hidden">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">Nearby Radar</h3>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Scanning local WiFi & mDNS network for SRA Share peers
          </p>
        </div>

        <button
          onClick={() => {
            soundEffects.playTap();
            onRefreshScan();
          }}
          disabled={isScanning}
          className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors disabled:opacity-50"
          title="Rescan Network"
        >
          <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin text-blue-600' : ''}`} />
        </button>
      </div>

      {/* Radar Container */}
      <div className="relative w-full h-64 sm:h-72 rounded-2xl bg-gradient-to-b from-neutral-900 to-neutral-950 flex items-center justify-center overflow-hidden border border-neutral-800">
        
        {/* Radar Concentric Rings */}
        <div className="absolute w-24 h-24 rounded-full border border-blue-500/20" />
        <div className="absolute w-44 h-44 rounded-full border border-blue-500/20" />
        <div className="absolute w-64 h-64 rounded-full border border-blue-500/15" />

        {/* Sweep Radar Line */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-full h-full rounded-full animate-spin [animation-duration:4s] bg-[conic-gradient(from_0deg,transparent_0_300deg,rgba(59,130,246,0.25)_360deg)]" />
        </div>

        {/* Center Host Device Marker */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-blue-500/40 ring-4 ring-blue-500/20">
            <Wifi className="w-6 h-6 animate-pulse" />
          </div>
          <span className="mt-2 text-[11px] font-semibold text-neutral-300 bg-neutral-900/90 px-2.5 py-0.5 rounded-full border border-neutral-800">
            This Device (Host)
          </span>
        </div>

        {/* Floating Discovered Peer Nodes */}
        {discoveredDevices.map((device, index) => {
          // Pre-calculate positions around concentric circle
          const angles = [45, 135, 225, 315, 90, 270, 0, 180];
          const angleDeg = angles[index % angles.length];
          const angleRad = (angleDeg * Math.PI) / 180;
          const radius = 95; // distance from center
          const x = Math.cos(angleRad) * radius;
          const y = Math.sin(angleRad) * radius;

          return (
            <button
              key={device.id}
              onClick={() => {
                soundEffects.playTap();
                onSelectDevice(device);
              }}
              style={{ transform: `translate(${x}px, ${y}px)` }}
              className="absolute z-20 group flex flex-col items-center transition-all hover:scale-110 active:scale-95"
            >
              <div className="relative w-11 h-11 rounded-2xl bg-neutral-800 hover:bg-blue-600 text-white border-2 border-emerald-500/80 flex items-center justify-center text-xl shadow-lg shadow-black/50 transition-colors">
                <span>{device.avatar || '📱'}</span>
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-neutral-900 rounded-full flex items-center justify-center p-0.5 border border-neutral-700">
                  {getOsIcon(device.os)}
                </span>
              </div>

              <div className="mt-1 flex flex-col items-center">
                <span className="text-[10px] font-semibold text-white bg-neutral-900/90 px-2 py-0.5 rounded-md border border-neutral-800 shadow-md whitespace-nowrap">
                  {device.name}
                </span>
                <div className="flex items-center gap-1 text-[9px] text-neutral-400 mt-0.5">
                  <Battery className="w-2.5 h-2.5 text-emerald-400" />
                  <span>{device.batteryLevel}%</span>
                  <span>•</span>
                  <Signal className="w-2.5 h-2.5 text-blue-400" />
                  <span>{device.ip}</span>
                </div>
              </div>
            </button>
          );
        })}

        {discoveredDevices.length === 0 && (
          <div className="absolute bottom-3 flex items-center gap-2 text-xs text-neutral-300 font-medium bg-neutral-900/90 px-4 py-2 rounded-full border border-neutral-800 shadow-xl">
            <Wifi className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
            <span>Scanning subnet... Use PIN/QR pair if peer is offline</span>
          </div>
        )}
      </div>
    </div>
  );
};
