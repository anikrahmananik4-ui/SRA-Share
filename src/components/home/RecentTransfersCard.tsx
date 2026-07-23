import React from 'react';
import { TransferTask } from '../../types';
import { formatBytes, formatSpeed } from '../../lib/crypto';
import { CheckCircle2, ArrowUpRight, ArrowDownLeft, Clock, Trash2, ExternalLink } from 'lucide-react';
import { soundEffects } from '../../lib/sound';

interface RecentTransfersCardProps {
  transfers: TransferTask[];
  onClearHistory: () => void;
  onPreviewFile?: (transfer: TransferTask) => void;
}

export const RecentTransfersCard: React.FC<RecentTransfersCardProps> = ({
  transfers,
  onClearHistory,
  onPreviewFile,
}) => {
  const completedTransfers = transfers.filter((t) => t.status === 'completed');
  const totalBytesTransferred = completedTransfers.reduce((acc, curr) => acc + curr.totalBytes, 0);
  const maxSpeedRecord = transfers.reduce((max, curr) => Math.max(max, curr.maxSpeedBps || 0), 0);

  return (
    <div className="bg-white dark:bg-neutral-900 amoled:bg-neutral-950 rounded-3xl p-6 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-neutral-900 dark:text-white">Transfer Overview</h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Real-time speed & file history
          </p>
        </div>

        {transfers.length > 0 && (
          <button
            onClick={() => {
              soundEffects.playTap();
              onClearHistory();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Mini Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/60 dark:border-neutral-700/50">
          <p className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
            Total Shared
          </p>
          <p className="text-lg font-extrabold text-neutral-900 dark:text-white mt-1">
            {formatBytes(totalBytesTransferred)}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/60 dark:border-neutral-700/50">
          <p className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
            Peak Speed
          </p>
          <p className="text-lg font-extrabold text-blue-600 dark:text-blue-400 mt-1">
            {maxSpeedRecord > 0 ? formatSpeed(maxSpeedRecord) : '---'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/60 dark:border-neutral-700/50 col-span-2 sm:col-span-1">
          <p className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
            Transfers Count
          </p>
          <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {completedTransfers.length} Files
          </p>
        </div>
      </div>

      {/* Recent History List */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
          Recent Activity
        </h4>

        {transfers.length === 0 ? (
          <div className="text-center py-8 text-xs text-neutral-400">
            No transfers recorded yet. Start sending or receiving files!
          </div>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {transfers.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors border border-neutral-200/50 dark:border-neutral-800"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      task.direction === 'send'
                        ? 'bg-blue-100 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400'
                        : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400'
                    }`}
                  >
                    {task.direction === 'send' ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <ArrowDownLeft className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                      {task.file.name}
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5 mt-0.5">
                      <span>{formatBytes(task.totalBytes)}</span>
                      <span>•</span>
                      <span>{task.direction === 'send' ? `To ${task.receiver.name}` : `From ${task.sender.name}`}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {task.status === 'completed' && (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      Done
                    </span>
                  )}

                  {onPreviewFile && task.status === 'completed' && (
                    <button
                      onClick={() => {
                        soundEffects.playTap();
                        onPreviewFile(task);
                      }}
                      className="p-1.5 rounded-lg text-neutral-500 hover:text-blue-600 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                      title="Preview / Open File"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
