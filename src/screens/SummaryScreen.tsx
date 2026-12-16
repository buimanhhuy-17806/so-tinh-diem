import { Crown, History, Home, RotateCcw, Trophy } from 'lucide-react';
import { calculateHostScore, formatSignedScore } from '../core/hostMode';
import { useGameStore } from '../store/useGameStore';
import { MODE_META } from '../types/game';

export function SummaryScreen() {
  const {
    mode,
    players,
    hostId,
    lastCompletedSession,
    setScreen,
    startNewGameSamePlayers,
  } = useGameStore();

  const summaryMode = lastCompletedSession?.mode ?? mode;
  const ranked = lastCompletedSession
    ? [...lastCompletedSession.players].sort((a, b) => b.score - a.score)
    : players
        .map((p) => ({
          id: p.id,
          name: p.name,
          score:
            mode === 'host' && p.id === hostId
              ? calculateHostScore(players, hostId)
              : p.score,
          isHost: mode === 'host' && p.id === hostId,
          role: p.role,
          alive: p.alive,
        }))
        .sort((a, b) => b.score - a.score);

  const formatScore = (score: number) => {
    if (summaryMode === 'monopoly') return score.toLocaleString('vi-VN');
    return formatSignedScore(score);
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col">
      <header className="px-4 pt-6 pb-4 text-center safe-top">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
          <Trophy className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Tổng kết • {MODE_META[summaryMode].title}
        </h1>
        {lastCompletedSession && (
          <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Đã lưu vào lịch sử • {lastCompletedSession.roundCount} ván
          </p>
        )}
      </header>

      <main className="flex-1 px-4 pb-44">
        <div className="space-y-2.5">
          {ranked.map((player, index) => (
            <div
              key={player.id}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 ${
                index === 0
                  ? 'border-amber-300 bg-amber-50/70 dark:border-amber-500/40 dark:bg-amber-500/10'
                  : 'border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#141B2D]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900/5 text-sm font-extrabold tabular-nums text-slate-700 dark:bg-white/10 dark:text-slate-200">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-base font-bold text-slate-900 dark:text-white">
                      {player.name}
                    </p>
                    {player.isHost && (
                      <Crown className="h-4 w-4 shrink-0 text-amber-500" />
                    )}
                  </div>
                  {summaryMode === 'werewolf' && player.role && (
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {player.role} •{' '}
                      {player.alive === false ? 'Đã loại' : 'Còn sống'}
                    </p>
                  )}
                </div>
              </div>

              <span
                className={`tabular-nums text-xl font-extrabold ${
                  player.score > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : player.score < 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {formatScore(player.score)}
              </span>
            </div>
          ))}
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-slate-200/80 bg-white/95 px-4 pt-3 backdrop-blur-md safe-bottom dark:border-slate-800/80 dark:bg-[#141B2D]/95">
        <div className="mb-2.5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm font-bold text-slate-700 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Home className="h-4 w-4" />
            Trang chủ
          </button>
          <button
            type="button"
            onClick={startNewGameSamePlayers}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-sm shadow-blue-600/25 active:scale-[0.98] dark:bg-blue-500"
          >
            <RotateCcw className="h-4 w-4" />
            Chơi lại
          </button>
        </div>

        <button
          type="button"
          onClick={() => setScreen('history')}
          className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <History className="h-3.5 w-3.5" />
          Xem toàn bộ lịch sử
        </button>
      </div>
    </div>
  );
}
