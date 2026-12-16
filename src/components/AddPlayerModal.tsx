import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { UserPlus } from 'lucide-react';

interface AddPlayerModalProps {
  open: boolean;
  showStake?: boolean;
  onClose: () => void;
  onAdd: (name: string, stake?: number) => void;
}

export function AddPlayerModal({
  open,
  showStake = false,
  onClose,
  onAdd,
}: AddPlayerModalProps) {
  const [name, setName] = useState('');
  const [stakeText, setStakeText] = useState('10');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setStakeText('10');
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const parsedStake = Number(stakeText.replace(/[^0-9]/g, ''));
    onAdd(trimmed, parsedStake > 0 ? parsedStake : 10);
    setName('');
    onClose();
  };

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

          <motion.form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-5 dark:bg-[#141B2D] dark:ring-1 dark:ring-slate-700/70"
          >
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                <UserPlus className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Thêm người chơi mới
              </h3>
            </div>

            <div className="mb-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">
                  Tên người chơi
                </label>
                <input
                  ref={inputRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nhập tên..."
                  maxLength={28}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-base font-medium text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-blue-400 dark:focus:bg-slate-900"
                />
              </div>

              {showStake && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">
                    Mức điểm riêng mỗi lượt
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={stakeText}
                    onChange={(e) =>
                      setStakeText(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    placeholder="10"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-base font-bold tabular-nums text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-blue-400 dark:focus:bg-slate-900"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="h-12 rounded-2xl border border-slate-200 font-semibold text-slate-700 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={!name.trim()}
                className="h-12 rounded-2xl bg-blue-600 font-semibold text-white shadow-sm shadow-blue-600/25 active:scale-[0.98] disabled:opacity-45 dark:bg-blue-500"
              >
                Thêm
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
