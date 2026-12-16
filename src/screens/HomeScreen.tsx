import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Coins,
  Crown,
  History,
  Moon,
  NotebookPen,
  Play,
  Sun,
  User,
} from 'lucide-react';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { UpdateBanner } from '../components/UpdateBanner';
import { useGameStore } from '../store/useGameStore';
import { MODE_META, type GameMode, type UpdateInfo } from '../types/game';

interface HomeScreenProps {
  updateInfo: UpdateInfo | null;
  onDismissUpdate: () => void;
}

const MODE_CARDS: Array<{
  mode: GameMode;
  icon: typeof Crown;
  accentBg: string;
  accentText: string;
}> = [
  {
    mode: 'host',
    icon: Crown,
    accentBg: 'bg-amber-100/90 dark:bg-amber-500/15',
    accentText: 'text-amber-600 dark:text-amber-400',
  },
  {
    mode: 'monopoly',
    icon: Coins,
    accentBg: 'bg-emerald-100/90 dark:bg-emerald-500/15',
    accentText: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    mode: 'free',
    icon: NotebookPen,
    accentBg: 'bg-blue-100/90 dark:bg-blue-500/15',
    accentText: 'text-blue-600 dark:text-blue-400',
  },
  {
    mode: 'werewolf',
    icon: Moon,
    accentBg: 'bg-indigo-100/90 dark:bg-indigo-500/15',
    accentText: 'text-indigo-600 dark:text-indigo-400',
  },
];

export function HomeScreen({ updateInfo, onDismissUpdate }: HomeScreenProps) {
  const {
    ownerName,
    setOwnerName,
    theme,
    toggleTheme,
    hasActiveSession,
    mode,
    players,
    sessionHistory,
    setScreen,
    selectModeForSetup,
    archiveActiveSessionAndSetup,
    resumeSession,
  } = useGameStore();

  const [pendingMode, setPendingMode] = useState<GameMode | null>(null);

  const handleModeClick = (targetMode: GameMode) => {
    if (hasActiveSession && players.length > 0) {
      setPendingMode(targetMode);
    } else {
      selectModeForSetup(targetMode);
    }
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-4 pb-10 safe-top">
      {/* Header */}
      <header className="mb-5 flex items-center justify-between pt-2">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/25 dark:bg-blue-500">
            <NotebookPen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Sổ Tính Điểm
            </h1>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Offline • Lưu tự động
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScreen('history')}
            aria-label="Lịch sử chơi"
            className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-xs transition active:scale-95 dark:border-slate-800 dark:bg-[#141B2D] dark:text-slate-200"
          >
            <History className="h-5 w-5" />
            {sessionHistory.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white tabular-nums">
                {sessionHistory.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Đổi giao diện Sáng / Tối"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-xs transition active:scale-95 dark:border-slate-800 dark:bg-[#141B2D] dark:text-slate-200"
          >
            {theme === 'light' ? (
              <Moon className="h-5 w-5" />
            ) : (
              <Sun className="h-5 w-5" />
            )}
          </button>
        </div>
      </header>

      {updateInfo?.hasUpdate && (
        <UpdateBanner update={updateInfo} onDismiss={onDismissUpdate} />
      )}

      {/* Owner Name Card */}
      <div className="mb-5 flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-3.5 py-2.5 shadow-xs dark:border-slate-800 dark:bg-[#141B2D]">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
          <User className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <label
            htmlFor="owner-name-input"
            className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
          >
            Tên của bạn
          </label>
          <input
            id="owner-name-input"
            type="text"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="Nhập tên để tự điền vào bàn..."
            maxLength={28}
            className="w-full bg-transparent text-base font-bold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 dark:text-white"
          />
        </div>
      </div>

      {/* Resume active game */}
      {hasActiveSession && players.length > 0 && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={resumeSession}
          className="mb-6 flex w-full items-center justify-between rounded-3xl bg-blue-600 p-4 text-left text-white shadow-lg shadow-blue-600/20 transition active:scale-[0.98] dark:bg-blue-500"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
              <Play className="h-5 w-5 fill-current" />
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-100">
                Ván đang chơi
              </p>
              <p className="text-base font-bold">
                {MODE_META[mode].title} • {players.length} người
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-blue-100" />
        </motion.button>
      )}

      {/* 4 Modes Grid */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Chọn chế độ
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        {MODE_CARDS.map(
          ({ mode: cardMode, icon: Icon, accentBg, accentText }, idx) => {
            const meta = MODE_META[cardMode];
            return (
              <motion.button
                key={cardMode}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.2 }}
                onClick={() => handleModeClick(cardMode)}
                className="group flex flex-col items-start rounded-3xl border border-slate-200/90 bg-white p-4 text-left shadow-xs transition hover:border-blue-300 active:scale-[0.97] dark:border-slate-800 dark:bg-[#141B2D] dark:hover:border-blue-500/50"
              >
                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${accentBg} ${accentText}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-base font-bold text-slate-900 dark:text-white">
                  {meta.title}
                </span>
                <span className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {meta.subtitle}
                </span>
              </motion.button>
            );
          }
        )}
      </div>

      {/* Warning modal when an active session exists and user taps a mode */}
      <ConfirmActionModal
        open={pendingMode !== null}
        title={`Đang có ván ${MODE_META[mode].title} chưa kết thúc`}
        description="Bạn có thể tiếp tục ván đang chơi, hoặc lưu ván cũ vào lịch sử rồi tạo ván mới."
        cancelLabel="Tiếp tục ván cũ"
        confirmLabel="Lưu & tạo mới"
        tone="amber"
        icon={<AlertCircle className="h-5 w-5" />}
        onDismiss={() => setPendingMode(null)}
        onCancel={() => {
          setPendingMode(null);
          resumeSession();
        }}
        onConfirm={() => {
          if (pendingMode) {
            archiveActiveSessionAndSetup(pendingMode);
          }
          setPendingMode(null);
        }}
      />
    </div>
  );
}
