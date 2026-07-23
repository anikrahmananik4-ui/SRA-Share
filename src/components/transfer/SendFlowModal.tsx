import React, { useState, useRef } from 'react';
import { DeviceInfo, FileItem, FileCategory } from '../../types';
import { formatBytes, calculateSHA256 } from '../../lib/crypto';
import { Upload, X, File, Shield, Lock, Zap, CheckCircle2, Smartphone, Folder } from 'lucide-react';
import { soundEffects } from '../../lib/sound';

interface SendFlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  discoveredDevices: DeviceInfo[];
  onStartSend: (files: FileItem[], selectedDevice: DeviceInfo, options: { encrypt: boolean; compress: boolean }) => void;
  onOpenPairing?: () => void;
  onAddDemoDevice?: () => void;
}

export const SendFlowModal: React.FC<SendFlowModalProps> = ({
  isOpen,
  onClose,
  discoveredDevices,
  onStartSend,
  onOpenPairing,
  onAddDemoDevice,
}) => {
  const [selectedFiles, setSelectedFiles] = useState<FileItem[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<DeviceInfo | null>(null);
  const [enableEncryption, setEnableEncryption] = useState(true);
  const [enableCompression, setEnableCompression] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  // Auto-select first device when list changes or opens
  React.useEffect(() => {
    if (discoveredDevices.length > 0) {
      if (!selectedDevice || !discoveredDevices.some((d) => d.id === selectedDevice.id)) {
        setSelectedDevice(discoveredDevices[0]);
      }
    }
  }, [discoveredDevices, selectedDevice]);

  if (!isOpen) return null;

  const handleFilesAdded = async (files: FileList | File[]) => {
    const newItems: FileItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      let category: FileCategory = 'all';

      if (file.type.startsWith('image/')) category = 'image';
      else if (file.type.startsWith('video/')) category = 'video';
      else if (file.type.startsWith('audio/')) category = 'audio';
      else if (file.name.endsWith('.apk')) category = 'apk';
      else if (file.name.match(/\.(zip|rar|7z|tar|gz)$/i)) category = 'archive';
      else category = 'document';

      // Create dataUrl for image previews
      let dataUrl: string | undefined = undefined;
      if (category === 'image') {
        dataUrl = URL.createObjectURL(file);
      }

      // Compute initial checksum
      const checksum = await calculateSHA256(file.slice(0, 1024 * 100)); // fast head checksum

      newItems.push({
        id: `file_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        category,
        blob: file,
        dataUrl,
        checksum,
      });
    }

    setSelectedFiles((prev) => [...prev, ...newItems]);
    soundEffects.playTap();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesAdded(e.dataTransfer.files);
    }
  };

  const removeFile = (id: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== id));
    soundEffects.playTap();
  };

  const totalBytes = selectedFiles.reduce((acc, curr) => acc + curr.size, 0);

  const handleSubmit = () => {
    if (selectedFiles.length === 0 || !selectedDevice) return;
    soundEffects.playTap();
    onStartSend(selectedFiles, selectedDevice, {
      encrypt: enableEncryption,
      compress: enableCompression,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-neutral-900 amoled:bg-neutral-950 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden border border-neutral-200 dark:border-neutral-800 shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white">Send Files</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Select files or folder and pick recipient device
            </p>
          </div>

          <button
            onClick={() => {
              soundEffects.playTap();
              onClose();
            }}
            className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* Drag and Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-8 text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-3 ${
              isDragging
                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30'
                : 'border-neutral-300 dark:border-neutral-700 hover:border-blue-500 dark:hover:border-blue-500'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              multiple
              className="hidden"
              onChange={(e) => e.target.files && handleFilesAdded(e.target.files)}
            />
            <input
              type="file"
              ref={folderInputRef}
              // @ts-ignore
              webkitdirectory=""
              directory=""
              className="hidden"
              onChange={(e) => e.target.files && handleFilesAdded(e.target.files)}
            />

            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Upload className="w-7 h-7" />
            </div>

            <div>
              <p className="text-sm font-bold text-neutral-900 dark:text-white">
                Drag & Drop Files Here
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Supports Unlimited Size • Images, Videos, Documents, APKs, Folders
              </p>
            </div>

            <div className="flex gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-sm"
              >
                Browse Files
              </button>
              <button
                type="button"
                onClick={() => folderInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-medium text-xs flex items-center gap-1.5"
              >
                <Folder className="w-3.5 h-3.5 text-amber-500" />
                Select Folder
              </button>
            </div>
          </div>

          {/* Selected Files List */}
          {selectedFiles.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-600 dark:text-neutral-300">
                <span>Selected Files ({selectedFiles.length})</span>
                <span className="text-blue-600 dark:text-blue-400">{formatBytes(totalBytes)}</span>
              </div>

              <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                {selectedFiles.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/50 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {f.dataUrl ? (
                        <img src={f.dataUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />
                      ) : (
                        <File className="w-5 h-5 text-blue-500 shrink-0" />
                      )}
                      <span className="font-semibold text-neutral-900 dark:text-white truncate">
                        {f.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-neutral-500">{formatBytes(f.size)}</span>
                      <button
                        onClick={() => removeFile(f.id)}
                        className="text-neutral-400 hover:text-rose-500 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Select Target Device */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
              Select Target Device
            </h4>

            {discoveredDevices.length === 0 ? (
              <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300 space-y-3">
                <div className="flex items-start gap-3">
                  <Smartphone className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                  <div>
                    <p className="font-bold">No nearby WiFi devices auto-discovered yet.</p>
                    <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5">
                      Pair a device using PIN, IP, or QR Code to send files immediately.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {onOpenPairing && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEffects.playTap();
                        onOpenPairing();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Pair via PIN / QR</span>
                    </button>
                  )}

                  {onAddDemoDevice && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEffects.playTap();
                        onAddDemoDevice();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-bold text-xs"
                    >
                      + Add Target Receiver Node
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {discoveredDevices.map((d) => {
                  const isSelected = selectedDevice?.id === d.id;
                  return (
                    <button
                      type="button"
                      key={d.id}
                      onClick={() => {
                        soundEffects.playTap();
                        setSelectedDevice(d);
                      }}
                      className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-950/80 border-blue-500 text-blue-900 dark:text-blue-100 shadow-sm'
                          : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200/80 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center text-xl shrink-0">
                          {d.avatar || '📱'}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{d.name}</p>
                          <p className="text-[10px] text-neutral-500 dark:text-neutral-400 font-mono">
                            {d.ip}
                          </p>
                        </div>
                      </div>

                      {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Transfer Options */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/80 dark:border-neutral-800 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={enableEncryption}
                onChange={(e) => setEnableEncryption(e.target.checked)}
                className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="flex items-center gap-1 font-semibold text-neutral-700 dark:text-neutral-300">
                <Lock className="w-3.5 h-3.5 text-emerald-500" />
                AES Security
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={enableCompression}
                onChange={(e) => setEnableCompression(e.target.checked)}
                className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="flex items-center gap-1 font-semibold text-neutral-700 dark:text-neutral-300">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Chunk Compression
              </span>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-end gap-3">
          <button
            onClick={() => {
              soundEffects.playTap();
              onClose();
            }}
            className="px-5 py-2.5 rounded-xl text-neutral-600 dark:text-neutral-400 font-medium text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={selectedFiles.length === 0 || !selectedDevice}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
          >
            Start Transfer ({selectedFiles.length})
          </button>
        </div>
      </div>
    </div>
  );
};
