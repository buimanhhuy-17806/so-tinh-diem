import { AnimatePresence, motion } from 'framer-motion';
import { Crown, History, X } from 'lucide-react';
import { formatSignedScore } from '../core/hostMode';
import type { RoundRecord } from '../types/game';

interface RoundHistoryModalProps {
  open: boolean;
  rounds: RoundRecord[];
  onClose: () => void;
}

export function RoundHistoryModal({
  open,
  rounds,
  onClose,
}: RoundHistoryModalProps) {
  const reversed = [...rounds].reverse();

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 flex max-h-[82dvh] w-full max-w-md flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:bg-[#141B2D] dark:ring-1 dark:ring-slate-700"
          >
            <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <History className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <div>
                  <h3 className="text-base font-bold leading-tight text-slate-900 dark:text-white">
                    Lịch sử trong trận
                  </h3>
                  <p className="text-[11px] font-medium text-slate-400">
                    Tối đa 10 ván gần nhất & mốc đổi Chủ bàn
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {reversed.length === 0 ? (
                <p className="py-10 text-center text-sm font-medium text-slate-400">
                  Chưa có ván nào được chốt
                </p>
              ) : (
                <div className="space-y-3">
                  {reversed.map((record) => {
                    const timeStr = new Date(record.timestamp).toLocaleTimeString(
                      'vi-VN',
                      { hour: '2-digit', minute: '2-digit' }
                    );
                    return (
                      <div
                        key={record.id}
                        className={`rounded-2xl border p-3.5 ${
                          record.type === 'host-change'
                            ? 'border-amber-300/80 bg-amber-50/70 dark:border-amber-500/40 dark:bg-amber-500/10'
                            : 'border-slate-200/90 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/60'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800 dark:text-slate-100">
                            {record.type === 'host-change'
                              ? record.note || 'Đổi Chủ bàn'
                              : `Ván ${record.roundNumber}`}
                          </span>
                          <span className="tabular-nums text-slate-400">
                            {timeStr}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {record.entries.map((entry) => (
                            <div
                              key={entry.playerId}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                                {entry.isHost && (
                                  <Crown className="h-3.5 w-3.5 text-amber-500" />
                                )}
                                {entry.name}
                              </span>
                              <div className="flex items-center gap-2.5 tabular-nums">
                                {record.type === 'round' && entry.delta !== 0 && (
                                  <span
                                    className={`text-xs font-bold ${
                                      entry.delta > 0
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-rose-600 dark:text-rose-400'
                                    }`}
                                  >
                                    ({formatSignedScore(entry.delta)})
                                  </span>
                                )}
                                <span
                                  className={`font-extrabold ${
                                    entry.totalAfter > 0
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : entry.totalAfter < 0
                                        ? 'text-rose-600 dark:text-rose-400'
                                        : 'text-slate-500'
                                  }`}
                                >
                                  {formatSignedScore(entry.totalAfter)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
