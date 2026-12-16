import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Crown, Plus, X } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { MODE_META } from '../types/game';

export function SetupScreen() {
  const {
    mode,
    players,
    hostId,
    initialScore,
    setScreen,
    addPlayer,
    setPlayerStake,
    removePlayerInSetup,
    selectHostInSetup,
    setInitialScore,
    startGame,
  } = useGameStore();

  const [nameInput, setNameInput] = useState('');
  const [stakeInput, setStakeInput] = useState('10');
  const meta = MODE_META[mode];
  const isHostMode = mode === 'host';
  const canStart = isHostMode ? players.length >= 2 : players.length >= 1;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    const parsedStake = Number(stakeInput.replace(/[^0-9]/g, ''));
    addPlayer(nameInput, parsedStake > 0 ? parsedStake : 10);
    setNameInput('');
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/80 bg-slate-50/90 px-4 py-3 backdrop-blur-md safe-top dark:border-slate-800/80 dark:bg-[#0B0F19]/90">
        <button
          type="button"
          onClick={() => setScreen('home')}
          aria-label="Quay lại"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200/70 active:scale-95 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="text-center">
          <h1 className="text-base font-bold text-slate-900 dark:text-white">
            {meta.title}
          </h1>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {players.length} người chơi
          </p>
        </div>

        <div className="w-10" />
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 pt-4 pb-36">
        {/* Monopoly initial capital input (Bank is unlimited) */}
        {mode === 'monopoly' && (
          <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#141B2D]">
            <label className="mb-1.5 block text-xs font-bold text-slate-500 dark:text-slate-400">
              Tiền khởi điểm mỗi người chơi
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={initialScore === 0 ? '' : String(initialScore)}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^0-9]/g, '');
                setInitialScore(digits === '' ? 0 : Number(digits));
              }}
              placeholder="1500"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-base font-extrabold tabular-nums text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-emerald-400 dark:focus:bg-slate-900"
            />
          </div>
        )}

        {/* Quick add player */}
        <form onSubmit={handleAdd} className="mb-4 flex gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Tên người chơi..."
            maxLength={28}
            className="h-12 min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 shadow-xs outline-none transition focus:border-blue-500 dark:border-slate-800 dark:bg-[#141B2D] dark:text-white dark:focus:border-blue-400"
          />
          {isHostMode && (
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={stakeInput}
              onChange={(e) =>
                setStakeInput(e.target.value.replace(/[^0-9]/g, ''))
              }
              placeholder="Mức"
              aria-label="Mức điểm riêng"
              className="h-12 w-20 shrink-0 rounded-2xl border border-slate-200 bg-white px-2.5 text-center text-sm font-bold tabular-nums text-slate-900 shadow-xs outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-[#141B2D] dark:text-white"
            />
          )}
          <button
            type="submit"
            disabled={!nameInput.trim()}
            aria-label="Thêm người chơi"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm shadow-blue-600/25 transition active:scale-95 disabled:opacity-40 dark:bg-blue-500"
          >
            <Plus className="h-5 w-5" />
          </button>
        </form>

        {/* Player list */}
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {players.map((player) => {
              const isHost = isHostMode && player.id === hostId;
              return (
                <motion.div
                  key={player.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  onClick={() => {
                    if (isHostMode) selectHostInSetup(player.id);
                  }}
                  className={`flex min-h-[60px] items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 transition ${
                    isHost
                      ? 'border-amber-400/90 bg-amber-50/90 shadow-xs dark:border-amber-500/60 dark:bg-amber-500/10'
                      : 'border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#141B2D]'
                  } ${isHostMode ? 'cursor-pointer active:scale-[0.99]' : ''}`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                        isHost
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {isHost ? (
                        <Crown className="h-4 w-4" />
                      ) : (
                        player.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-slate-900 dark:text-white">
                        {player.name}
                      </p>
                      {isHost && (
                        <span className="inline-block text-xs font-semibold text-amber-700 dark:text-amber-400">
                          Chủ bàn
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Per-player stake editor in Host Mode */}
                  {isHostMode && !isHost && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex shrink-0 items-center gap-1 rounded-xl bg-slate-100 px-2 py-1 dark:bg-slate-800"
                    >
                      <span className="text-[11px] font-semibold text-slate-400">
                        Mức
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={player.stake === 0 ? '' : String(player.stake)}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/[^0-9]/g, '');
                          setPlayerStake(
                            player.id,
                            digits === '' ? 0 : Number(digits)
                          );
                        }}
                        placeholder="0"
                        className="w-12 bg-transparent text-right text-sm font-extrabold tabular-nums text-slate-900 outline-none dark:text-white"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removePlayerInSetup(player.id);
                    }}
                    aria-label={`Xóa ${player.name}`}
                    className="flex h-10 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-500 active:scale-95 dark:hover:bg-rose-500/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </main>

      {/* Fixed Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-slate-200/80 bg-white/95 px-4 pt-3 backdrop-blur-md safe-bottom dark:border-slate-800/80 dark:bg-[#141B2D]/95">
        <button
          type="button"
          disabled={!canStart}
          onClick={startGame}
          className="h-13 w-full rounded-2xl bg-blue-600 text-base font-bold text-white shadow-md shadow-blue-600/25 transition active:scale-[0.98] disabled:opacity-40 dark:bg-blue-500"
        >
          Bắt đầu
        </button>
      </div>
    </div>
  );
}
