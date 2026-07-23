import React from 'react';
import { DeviceInfo, FileItem } from '../../types';
import { formatBytes } from '../../lib/crypto';
import { Download, XCircle, CheckCircle2, ShieldCheck, Folder, File } from 'lucide-react';
import { soundEffects } from '../../lib/sound';

interface ReceiveFlowModalProps {
  isOpen: boolean;
  sender: DeviceInfo | null;
  files: FileItem[];
  onAccept: () => void;
  onReject: () => void;
}

export const ReceiveFlowModal: React.FC<ReceiveFlowModalProps> = ({
  isOpen,
  sender,
  files,
  onAccept,
  onReject,
}) => {
  if (!isOpen || !sender) return null;

  const totalSize = files.reduce((acc, curr) => acc + curr.size, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-neutral-900 amoled:bg-neutral-950 rounded-3xl max-w-md w-full p-6 border border-neutral-200 dark:border-neutral-800 shadow-2xl space-y-6 text-center">
        
        {/* Animated Receive Header Icon */}
        <div className="relative w-16 h-16 mx-auto rounded-3xl bg-emerald-500 text-white flex items-center justify-center shadow-xl shadow-emerald-500/30">
          <Download className="w-8 h-8 animate-bounce" />
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center border-2 border-white dark:border-neutral-900 text-[10px] font-bold">
            {files.length}
          </span>
        </div>

        <div>
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
            Incoming Transfer Request
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            <span className="font-semibold text-neutral-900 dark:text-neutral-200">{sender.name}</span> wants to send you {files.length} file{files.length > 1 ? 's' : ''}.
          </p>
        </div>

        {/* Sender Device Specifications */}
        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/60 dark:border-neutral-700/50 flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center text-xl shrink-0">
            {sender.avatar || '📱'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-neutral-900 dark:text-white truncate">{sender.name}</p>
            <p className="text-[10px] text-neutral-500 dark:text-neutral-400 font-mono">
              IP: {sender.ip} • OS: {sender.os.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Files Preview List */}
        <div className="space-y-2 text-left">
          <div className="flex justify-between text-xs font-bold text-neutral-500 dark:text-neutral-400">
            <span>Files List</span>
            <span className="text-emerald-600 dark:text-emerald-400">{formatBytes(totalSize)}</span>
          </div>

          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
            {files.map((file, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800/40 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <File className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="font-semibold text-neutral-900 dark:text-white truncate">
                    {file.name}
                  </span>
                </div>
                <span className="text-[11px] text-neutral-500 shrink-0">{formatBytes(file.size)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Folder Target Info */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-800/50 text-xs text-blue-900 dark:text-blue-200">
          <span className="flex items-center gap-2">
            <Folder className="w-4 h-4 text-amber-500" />
            Save Folder: Downloads/SRA_Share
          </span>
          <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" /> Checked
          </span>
        </div>

        {/* Modal Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={() => {
              soundEffects.playTap();
              onReject();
            }}
            className="py-3 rounded-2xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-bold text-xs transition-colors flex items-center justify-center gap-2"
          >
            <XCircle className="w-4 h-4 text-rose-500" />
            Decline
          </button>

          <button
            onClick={() => {
              soundEffects.playTap();
              soundEffects.playAlert();
              onAccept();
            }}
            className="py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            Accept Transfer
          </button>
        </div>
      </div>
    </div>
  );
};
