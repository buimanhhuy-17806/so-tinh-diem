import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { formatSignedScore } from '../core/hostMode';

interface ConfirmDeleteModalProps {
  open: boolean;
  playerName: string;
  playerScore: number;
  isHostMode: boolean;
  currentHostScore?: number;
  nextHostScore?: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  open,
  playerName,
  playerScore,
  isHostMode,
  currentHostScore = 0,
  nextHostScore = 0,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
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
            onClick={onCancel}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-5 dark:bg-[#141B2D] dark:ring-1 dark:ring-slate-700/70"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Xóa {playerName}?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Có thể hoàn tác bất cứ lúc nào
                </p>
              </div>
            </div>

            <div className="mb-5 space-y-2 rounded-2xl bg-slate-50 p-3.5 text-sm dark:bg-slate-900/70">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Điểm hiện tại
                </span>
                <span
                  className={`tabular-nums font-bold ${
                    playerScore > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : playerScore < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {formatSignedScore(playerScore)}
                </span>
              </div>

              {isHostMode && (
                <div className="flex items-center justify-between border-t border-slate-200/80 pt-2 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">
                    Chủ bàn sau khi xóa
                  </span>
                  <div className="flex items-center gap-2 tabular-nums font-bold">
                    <span className="text-slate-400 line-through">
                      {formatSignedScore(currentHostScore)}
                    </span>
                    <span className="text-slate-400">→</span>
                    <span
                      className={
                        nextHostScore > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : nextHostScore < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-700 dark:text-slate-200'
                      }
                    >
                      {formatSignedScore(nextHostScore)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="flex h-12 items-center justify-center rounded-2xl border border-slate-200 bg-white font-semibold text-slate-700 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-rose-600 font-semibold text-white shadow-sm shadow-rose-600/25 active:scale-[0.98] dark:bg-rose-500"
              >
                <Trash2 className="h-4 w-4" />
                Xác nhận
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
