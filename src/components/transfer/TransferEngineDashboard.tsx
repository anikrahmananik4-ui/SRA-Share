import React from 'react';
import { TransferTask } from '../../types';
import { formatBytes, formatSpeed, formatETA } from '../../lib/crypto';
import { Pause, Play, RefreshCw, XCircle, CheckCircle2, ShieldCheck, Gauge, Layers, AlertCircle } from 'lucide-react';
import { soundEffects } from '../../lib/sound';

interface TransferEngineDashboardProps {
  activeTransfers: TransferTask[];
  onPauseTask: (taskId: string) => void;
  onResumeTask: (taskId: string) => void;
  onCancelTask: (taskId: string) => void;
  onClearCompleted: () => void;
}

export const TransferEngineDashboard: React.FC<TransferEngineDashboardProps> = ({
  activeTransfers,
  onPauseTask,
  onResumeTask,
  onCancelTask,
  onClearCompleted,
}) => {
  const activeCount = activeTransfers.filter(
    (t) => t.status === 'transferring' || t.status === 'queued' || t.status === 'paused'
  ).length;

  const currentTotalSpeed = activeTransfers
    .filter((t) => t.status === 'transferring')
    .reduce((acc, curr) => acc + (curr.speedBps || 0), 0);

  return (
    <div className="space-y-6">
      
      {/* Real-time Transfer Speed Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 text-white border border-neutral-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider">
              <Gauge className="w-4 h-4 animate-spin" />
              <span>SRA Speed Optimization Engine</span>
            </div>
            <h3 className="text-3xl font-extrabold tracking-tight mt-1 text-white">
              {formatSpeed(currentTotalSpeed)}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              {activeCount} Active Queue Task{activeCount !== 1 ? 's' : ''} • Chunk Streaming Protocol
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundEffects.playTap();
                onClearCompleted();
              }}
              className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-medium text-xs border border-neutral-700 transition-colors"
            >
              Clear Finished
            </button>
          </div>
        </div>
      </div>

      {/* Task Queue List */}
      <div className="space-y-4">
        {activeTransfers.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-neutral-900 amoled:bg-neutral-950 rounded-3xl border border-neutral-200 dark:border-neutral-800 p-8 space-y-3">
            <Layers className="w-12 h-12 mx-auto text-neutral-400 opacity-60" />
            <h4 className="text-base font-bold text-neutral-800 dark:text-neutral-200">
              No Active File Transfers
            </h4>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              Your transfer queue is completely clear. Select files to send or ask a nearby device to connect on WiFi.
            </p>
          </div>
        ) : (
          activeTransfers.map((task) => {
            const isSend = task.direction === 'send';
            const progress = Math.min(100, Math.max(0, task.progress || 0));

            return (
              <div
                key={task.id}
                className="p-5 rounded-3xl bg-white dark:bg-neutral-900 amoled:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-4"
              >
                {/* Task Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 ${
                        isSend
                          ? 'bg-blue-100 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400'
                          : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400'
                      }`}
                    >
                      {isSend ? 'SEND' : 'RCV'}
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-neutral-900 dark:text-white truncate">
                        {task.file.name}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                        <span>{formatBytes(task.transferredBytes)} / {formatBytes(task.totalBytes)}</span>
                        <span>•</span>
                        <span>{isSend ? `To: ${task.receiver.name}` : `From: ${task.sender.name}`}</span>
                      </div>
                    </div>
                  </div>

                  {/* Task Status Badge */}
                  <div className="flex items-center gap-2 shrink-0">
                    {task.status === 'completed' && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200/50">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    )}

                    {task.status === 'transferring' && (
                      <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 rounded-full animate-pulse">
                        {formatSpeed(task.speedBps)}
                      </span>
                    )}

                    {task.status === 'paused' && (
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full">
                        Paused
                      </span>
                    )}

                    {task.status === 'failed' && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-3 py-1 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Failed
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Bar & Chunk Counter */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium text-neutral-600 dark:text-neutral-300">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                      Chunk {task.currentChunkIndex || 0} / {task.totalChunks || 1} (SHA-256 Verified)
                    </span>
                    <span className="font-bold text-blue-600 dark:text-blue-400">{progress}%</span>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        task.status === 'completed'
                          ? 'bg-emerald-500'
                          : task.status === 'paused'
                          ? 'bg-amber-500'
                          : task.status === 'failed'
                          ? 'bg-rose-500'
                          : 'bg-gradient-to-r from-blue-600 to-indigo-500'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Speed Details & Actions Footer */}
                <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 pt-1">
                  <div className="flex items-center gap-3">
                    <span>ETA: {formatETA(task.etaSeconds)}</span>
                    <span>•</span>
                    <span>Peak: {formatSpeed(task.maxSpeedBps || 0)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {task.status === 'transferring' && (
                      <button
                        onClick={() => {
                          soundEffects.playTap();
                          onPauseTask(task.id);
                        }}
                        className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                        title="Pause Transfer"
                      >
                        <Pause className="w-4 h-4" />
                      </button>
                    )}

                    {task.status === 'paused' && (
                      <button
                        onClick={() => {
                          soundEffects.playTap();
                          onResumeTask(task.id);
                        }}
                        className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                        title="Resume Transfer"
                      >
                        <Play className="w-4 h-4" />
                      </button>
                    )}

                    {(task.status === 'transferring' || task.status === 'paused' || task.status === 'queued') && (
                      <button
                        onClick={() => {
                          soundEffects.playTap();
                          onCancelTask(task.id);
                        }}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="Cancel Transfer"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
