import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface ConfirmActionModalProps {
  open: boolean;
  title: string;
  description: string;
  cancelLabel?: string;
  confirmLabel: string;
  tone?: 'primary' | 'amber' | 'danger';
  icon?: ReactNode;
  onDismiss?: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmActionModal({
  open,
  title,
  description,
  cancelLabel = 'Hủy',
  confirmLabel,
  tone = 'primary',
  icon,
  onDismiss,
  onCancel,
  onConfirm,
}: ConfirmActionModalProps) {
  const confirmClass =
    tone === 'danger'
      ? 'bg-rose-600 text-white shadow-rose-600/25 dark:bg-rose-500'
      : tone === 'amber'
        ? 'bg-amber-500 text-white shadow-amber-500/25'
        : 'bg-blue-600 text-white shadow-blue-600/25 dark:bg-blue-500';

  const iconBgClass =
    tone === 'danger'
      ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
      : tone === 'amber'
        ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'
        : 'bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400';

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
            onClick={onDismiss ?? onCancel}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-5 dark:bg-[#141B2D] dark:ring-1 dark:ring-slate-700/70"
          >
            <div className="mb-4 flex items-start gap-3">
              {icon && (
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconBgClass}`}
                >
                  {icon}
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="h-12 rounded-2xl border border-slate-200 bg-white font-semibold text-slate-700 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`h-12 rounded-2xl font-semibold shadow-sm active:scale-[0.98] ${confirmClass}`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
