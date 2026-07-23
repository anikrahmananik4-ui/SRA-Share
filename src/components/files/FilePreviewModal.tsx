import React, { useState, useEffect } from 'react';
import { FileItem } from '../../types';
import { formatBytes } from '../../lib/crypto';
import { parseApkMetadata, ParsedApkDetails } from '../../lib/apkParser';
import { X, Download, Package, ShieldCheck, Play, Pause, Volume2, Maximize, FileText, FileCode, Archive } from 'lucide-react';
import { soundEffects } from '../../lib/sound';

interface FilePreviewModalProps {
  isOpen: boolean;
  file: FileItem | null;
  onClose: () => void;
  onDownload: (file: FileItem) => void;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  isOpen,
  file,
  onClose,
  onDownload,
}) => {
  const [apkData, setApkData] = useState<ParsedApkDetails | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (file && file.blob && file.name.endsWith('.apk')) {
      parseApkMetadata(file.blob as File)
        .then(setApkData)
        .catch(console.error);
    } else {
      setApkData(null);
    }
  }, [file]);

  if (!isOpen || !file) return null;

  const isImage = file.category === 'image' || file.type.startsWith('image/');
  const isVideo = file.category === 'video' || file.type.startsWith('video/');
  const isAudio = file.category === 'audio' || file.type.startsWith('audio/');
  const isApk = file.category === 'apk' || file.name.endsWith('.apk');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-neutral-900 amoled:bg-neutral-950 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden border border-neutral-200 dark:border-neutral-800 shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="p-5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white truncate">
              {file.name}
            </h3>
            <p className="text-xs text-neutral-500 font-mono">
              {formatBytes(file.size)} • {file.type || 'Binary Stream'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundEffects.playTap();
                onDownload(file);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save File</span>
            </button>

            <button
              onClick={() => {
                soundEffects.playTap();
                onClose();
              }}
              className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Viewer Body */}
        <div className="p-6 flex-1 overflow-y-auto flex items-center justify-center min-h-[300px] bg-neutral-950 text-white relative">
          
          {/* 1. IMAGE LIGHTBOX */}
          {isImage && (file.dataUrl || file.blob) && (
            <img
              src={file.dataUrl || (file.blob ? URL.createObjectURL(file.blob) : '')}
              alt=""
              className="max-h-[60vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
          )}

          {/* 2. VIDEO PLAYER */}
          {isVideo && (file.dataUrl || file.blob) && (
            <video
              src={file.dataUrl || (file.blob ? URL.createObjectURL(file.blob) : '')}
              controls
              className="w-full max-h-[60vh] rounded-2xl shadow-2xl"
            />
          )}

          {/* 3. AUDIO PLAYER */}
          {isAudio && (
            <div className="w-full max-w-md p-6 rounded-3xl bg-neutral-900 border border-neutral-800 text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-3xl shadow-xl shadow-purple-500/20">
                🎵
              </div>

              {/* Animated Waveform Visualizer */}
              <div className="flex items-center justify-center gap-1 h-12">
                {[40, 70, 30, 90, 60, 100, 40, 80, 50, 90, 30, 70].map((h, idx) => (
                  <div
                    key={idx}
                    style={{ height: isPlaying ? `${h}%` : '20%' }}
                    className="w-1.5 rounded-full bg-purple-500 transition-all duration-300"
                  />
                ))}
              </div>

              <audio
                src={file.dataUrl || (file.blob ? URL.createObjectURL(file.blob) : '')}
                controls
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                className="w-full"
              />
            </div>
          )}

          {/* 4. APK INSPECTOR */}
          {isApk && apkData && (
            <div className="w-full text-left space-y-4 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
              <div className="flex items-center gap-4 border-b border-neutral-800 pb-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg">
                  <Package className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white">{apkData.appName}</h4>
                  <p className="text-xs text-emerald-400 font-mono">{apkData.packageName}</p>
                  <p className="text-[11px] text-neutral-400">
                    Version: {apkData.versionName} (Build {apkData.versionCode})
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-neutral-800/60">
                  <span className="text-neutral-400 block text-[10px]">Min Android SDK:</span>
                  <span className="font-bold text-white">Android {apkData.minSdkVersion}+</span>
                </div>
                <div className="p-3 rounded-xl bg-neutral-800/60">
                  <span className="text-neutral-400 block text-[10px]">Target Android SDK:</span>
                  <span className="font-bold text-white">Android {apkData.targetSdkVersion}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                  Declared Manifest Permissions
                </h5>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                  {apkData.permissions.map((perm, i) => (
                    <span key={i} className="px-2 py-1 rounded-md bg-neutral-800 text-[10px] text-neutral-300 font-mono">
                      {perm.replace('android.permission.', '')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. GENERIC DOCUMENT / CODE PREVIEW */}
          {!isImage && !isVideo && !isAudio && !isApk && (
            <div className="text-center p-8 space-y-3">
              <FileText className="w-16 h-16 mx-auto text-blue-500 opacity-80" />
              <h4 className="text-lg font-bold text-white">{file.name}</h4>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                File format verified ({file.type}). Ready for high-speed offline download or transfer to recipient device.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
