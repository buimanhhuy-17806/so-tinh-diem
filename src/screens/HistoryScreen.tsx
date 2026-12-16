import { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Crown, Trash2 } from 'lucide-react';
import { formatSignedScore } from '../core/hostMode';
import { useGameStore } from '../store/useGameStore';
import { MODE_META, type GameMode } from '../types/game';

const FILTER_OPTIONS: Array<{ value: 'all' | GameMode; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'host', label: 'Chủ bàn' },
  { value: 'monopoly', label: 'Cờ tỷ phú' },
  { value: 'free', label: 'Tự do' },
  { value: 'werewolf', label: 'Ma sói' },
];

export function HistoryScreen() {
  const {
    sessionHistory,
    setScreen,
    deleteCompletedSession,
    clearAllHistory,
  } = useGameStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | GameMode>('all');

  const filteredSessions =
    filterMode === 'all'
      ? sessionHistory
      : sessionHistory.filter((s) => s.mode === filterMode);

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/80 bg-slate-50/90 px-4 py-3 backdrop-blur-md safe-top dark:border-slate-800/80 dark:bg-[#0B0F19]/90">
        <button
          type="button"
          onClick={() => setScreen('home')}
          aria-label="Quay lại"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200/70 active:scale-95 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <h1 className="text-base font-bold text-slate-900 dark:text-white">
          Lịch sử chơi
        </h1>

        {sessionHistory.length > 0 ? (
          <button
            type="button"
            onClick={clearAllHistory}
            className="rounded-xl px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            Xóa hết
          </button>
        ) : (
          <div className="w-10" />
        )}
      </header>

      <main className="flex-1 px-4 pt-3 pb-12">
        {/* Filter chips by mode */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = filterMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilterMode(opt.value)}
                className={`h-9 rounded-xl px-3 text-xs font-bold transition active:scale-95 ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs dark:bg-blue-500'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-[#141B2D] dark:text-slate-300 dark:ring-slate-800'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {filteredSessions.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-semibold text-slate-400">
              {sessionHistory.length === 0
                ? 'Chưa có trận nào được lưu'
                : 'Chưa có trận nào ở chế độ này'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredSessions.map((session) => {
              const expanded = expandedId === session.id;
              const dateText = new Date(session.endedAt).toLocaleString(
                'vi-VN',
                {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                }
              );

              const sortedPlayers = [...session.players].sort(
                (a, b) => b.score - a.score
              );

              const hostChanges = session.rounds.filter(
                (r) => r.type === 'host-change'
              );
              const hasHostChanges = hostChanges.length > 0;

              return (
                <div
                  key={session.id}
                  className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-[#141B2D]"
                >
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <button
                      type="button"
                      disabled={!hasHostChanges}
                      onClick={() => {
                        if (hasHostChanges) {
                          setExpandedId(expanded ? null : session.id);
                        }
                      }}
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left disabled:cursor-default"
                    >
                      <div className="min-w-0">
                        <p className="text-base font-bold text-slate-900 dark:text-white">
                          {MODE_META[session.mode].title}
                        </p>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {dateText} • {session.roundCount} ván •{' '}
                          {session.players.length} người
                          {hasHostChanges
                            ? ` • ${hostChanges.length} lần đổi Chủ bàn`
                            : ''}
                        </p>
                      </div>
                      {hasHostChanges &&
                        (expanded ? (
                          <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                        ))}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteCompletedSession(session.id)}
                      aria-label="Xóa lịch sử này"
                      className="ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Summary scores */}
                  <div className="border-t border-slate-100 px-4 py-3 dark:border-slate-800/80">
                    <div className="space-y-1.5">
                      {sortedPlayers.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                            {p.isHost && (
                              <Crown className="h-3.5 w-3.5 text-amber-500" />
                            )}
                            {p.name}
                          </span>
                          <span
                            className={`tabular-nums font-extrabold ${
                              p.score > 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : p.score < 0
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-slate-500'
                            }`}
                          >
                            {session.mode === 'monopoly'
                              ? p.score.toLocaleString('vi-VN')
                              : formatSignedScore(p.score)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Expandable host-change milestones only */}
                  {expanded && hasHostChanges && (
                    <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50">
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Các mốc đổi Chủ bàn
                      </p>
                      <div className="space-y-2">
                        {hostChanges.map((r) => (
                          <div
                            key={r.id}
                            className="rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2 text-xs dark:border-amber-500/30 dark:bg-amber-500/10"
                          >
                            <p className="mb-1 font-bold text-amber-900 dark:text-amber-300">
                              {r.note || 'Đổi Chủ bàn'}
                            </p>
                            <div className="flex flex-wrap gap-x-3 gap-y-1">
                              {r.entries.map((e) => (
                                <span
                                  key={e.playerId}
                                  className="tabular-nums text-slate-600 dark:text-slate-300"
                                >
                                  {e.name}:{' '}
                                  <strong
                                    className={
                                      e.totalAfter > 0
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : e.totalAfter < 0
                                          ? 'text-rose-600 dark:text-rose-400'
                                          : ''
                                    }
                                  >
                                    {formatSignedScore(e.totalAfter)}
                                  </strong>
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
