import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Crown,
  Eye,
  EyeOff,
  History,
  Minus,
  Plus,
  Power,
  RotateCcw,
  Trash2,
  Undo2,
  UserPlus,
} from 'lucide-react';
import { AddPlayerModal } from '../components/AddPlayerModal';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { RoundHistoryModal } from '../components/RoundHistoryModal';
import {
  calculateHostPendingDelta,
  calculateHostScore,
  formatSignedScore,
  getEffectiveScore,
  hasAnyNonZeroScore,
  previewHostScoreAfterRemoval,
  requiresDeleteConfirmation,
} from '../core/hostMode';
import { useGameStore } from '../store/useGameStore';
import type { Player } from '../types/game';

export function HostModeScreen() {
  const {
    players,
    hostId,
    roundCount,
    rounds,
    undoStack,
    hostRoundRollbackStack,
    setScreen,
    setPlayerStake,
    adjustPendingDelta,
    setPendingDelta,
    commitCurrentRound,
    rollbackLastHostRound,
    changeHostMidGame,
    addPlayerMidGame,
    removePlayerMidGame,
    undo,
    endGameAndSaveHistory,
  } = useGameStore();

  const [addOpen, setAddOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [endConfirmOpen, setEndConfirmOpen] = useState(false);
  const [undoConfirmOpen, setUndoConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Player | null>(null);
  const [pendingHostSwap, setPendingHostSwap] = useState<Player | null>(null);
  const [isScoreVisible, setIsScoreVisible] = useState(true);
  const [statusBanner, setStatusBanner] = useState<
    'committed' | 'rolled-back' | null
  >(null);
  // Lưu chuỗi đang gõ trong ô điểm tạm (hỗ trợ gõ dấu "-" trước khi gõ số)
  const [rawInputs, setRawInputs] = useState<Record<string, string>>({});

  const canRollback = (hostRoundRollbackStack?.length ?? 0) > 0;

  const hostPlayer = players.find((p) => p.id === hostId) ?? players[0] ?? null;
  const hostScore = calculateHostScore(players, hostPlayer?.id ?? null);
  const hostPendingDelta = calculateHostPendingDelta(
    players,
    hostPlayer?.id ?? null
  );
  const otherPlayers = players.filter((p) => p.id !== hostPlayer?.id);

  const sumOthersPending = otherPlayers.reduce(
    (acc, p) => acc + (p.pendingDelta || 0),
    0
  );
  const hasAnyPending = otherPlayers.some((p) => (p.pendingDelta || 0) !== 0);

  // Đồng bộ rawInputs khi Rollback hoặc Chốt ván làm thay đổi pendingDelta từ store
  useEffect(() => {
    setRawInputs((prev) => {
      const next: Record<string, string> = {};
      for (const p of players) {
        const val = p.pendingDelta || 0;
        if (prev[p.id] === '-' && val === 0) {
          next[p.id] = '-';
        } else {
          next[p.id] = val === 0 ? '' : String(val);
        }
      }
      return next;
    });
  }, [players]);

  const handleManualDeltaChange = (playerId: string, text: string) => {
    // Chỉ cho phép dấu "-" ở đầu và chữ số
    const cleaned = text.replace(/[^0-9-]/g, '').replace(/(?!^)-/g, '');
    setRawInputs((prev) => ({ ...prev, [playerId]: cleaned }));

    if (cleaned === '' || cleaned === '-') {
      setPendingDelta(playerId, 0);
      return;
    }
    const parsed = parseInt(cleaned, 10);
    if (!Number.isNaN(parsed)) {
      setPendingDelta(playerId, parsed);
    }
  };

  const handleAdjustClick = (player: Player, multiplier: 1 | -1) => {
    const stepVal = player.stake > 0 ? player.stake : 0;
    const nextVal = (player.pendingDelta || 0) + stepVal * multiplier;
    adjustPendingDelta(player.id, stepVal * multiplier);
    setRawInputs((prev) => ({
      ...prev,
      [player.id]: nextVal === 0 ? '' : String(nextVal),
    }));
  };

  const handleCommitRound = () => {
    commitCurrentRound();
    setRawInputs({});
    setStatusBanner('committed');
    window.setTimeout(() => {
      setStatusBanner((curr) => (curr === 'committed' ? null : curr));
    }, 2000);
  };

  const handleRollbackRound = () => {
    rollbackLastHostRound();
    setStatusBanner('rolled-back');
    window.setTimeout(() => {
      setStatusBanner((curr) => (curr === 'rolled-back' ? null : curr));
    }, 2500);
  };

  const handleDeleteRequest = (player: Player) => {
    if (requiresDeleteConfirmation(players, hostPlayer?.id ?? null, player.id)) {
      setPendingDelete(player);
    } else {
      removePlayerMidGame(player.id);
    }
  };

  const handleHostTap = (player: Player) => {
    if (player.id === hostPlayer?.id) return;
    if (hasAnyNonZeroScore(players, hostPlayer?.id ?? null)) {
      setPendingHostSwap(player);
    } else {
      changeHostMidGame(player.id);
    }
  };

  const scoreColor = (value: number) => {
    if (value > 0) return 'text-emerald-600 dark:text-emerald-400';
    if (value < 0) return 'text-rose-600 dark:text-rose-400';
    return 'text-slate-500 dark:text-slate-400';
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/80 bg-slate-50/90 px-3 py-2.5 backdrop-blur-md safe-top dark:border-slate-800/80 dark:bg-[#0B0F19]/90">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setScreen('home')}
            aria-label="Về trang chủ"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200/70 active:scale-95 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-sm font-extrabold leading-tight text-slate-900 dark:text-white">
              Chủ bàn
            </h1>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Ván {roundCount + 1}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsScoreVisible((v) => !v)}
            aria-label={isScoreVisible ? 'Ẩn tổng điểm' : 'Hiện tổng điểm'}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-700 shadow-xs ring-1 ring-slate-200 transition active:scale-95 dark:bg-[#141B2D] dark:text-slate-200 dark:ring-slate-700"
          >
            {isScoreVisible ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            aria-label="Lịch sử ván"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-700 shadow-xs ring-1 ring-slate-200 transition active:scale-95 dark:bg-[#141B2D] dark:text-slate-200 dark:ring-slate-700"
          >
            <History className="h-4 w-4" />
            {rounds.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white tabular-nums">
                {rounds.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setUndoConfirmOpen(true)}
            disabled={undoStack.length === 0}
            aria-label="Hoàn tác thao tác trước"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-700 shadow-xs ring-1 ring-slate-200 transition active:scale-95 disabled:opacity-35 dark:bg-[#141B2D] dark:text-slate-200 dark:ring-slate-700"
          >
            <Undo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setEndConfirmOpen(true)}
            aria-label="Kết thúc trò chơi"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 transition active:scale-95 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/30"
          >
            <Power className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Scrollable List */}
      <main className="flex-1 px-4 pt-4 pb-48">
        {/* Host Row (3-column layout with project Amber Host Accent) */}
        {hostPlayer && (
          <motion.div
            layout
            className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-amber-300/90 bg-gradient-to-br from-amber-50 to-orange-50/70 px-3.5 py-3.5 shadow-xs dark:border-amber-500/40 dark:from-amber-500/15 dark:to-orange-500/5"
          >
            {/* Left: Host Name + Tag */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <Crown className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <p className="truncate text-base font-extrabold text-slate-900 dark:text-white">
                  {hostPlayer.name}
                </p>
                <span className="shrink-0 rounded-md bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/25 dark:text-amber-300">
                  Chủ bàn
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-amber-800/70 dark:text-amber-300/70">
                Biến động ván này
              </p>
            </div>

            {/* Center: Live Preview Delta */}
            <div className="flex min-w-[84px] justify-center text-center">
              {hasAnyPending ? (
                <span
                  className={`tabular-nums text-base font-extrabold ${scoreColor(hostPendingDelta)}`}
                >
                  {formatSignedScore(hostPendingDelta)}
                </span>
              ) : (
                <span className="text-xs italic text-slate-400 dark:text-slate-500">
                  Đang chờ...
                </span>
              )}
            </div>

            {/* Right: Total Score + Delete */}
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className={`min-w-[52px] text-right tabular-nums text-xl font-extrabold ${
                  isScoreVisible
                    ? scoreColor(hostScore)
                    : 'tracking-widest text-slate-400'
                }`}
              >
                {isScoreVisible ? formatSignedScore(hostScore) : '•••'}
              </span>
              {players.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteRequest(hostPlayer)}
                  aria-label={`Xóa ${hostPlayer.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-amber-700/50 hover:bg-rose-100 hover:text-rose-600 dark:text-amber-300/50 dark:hover:bg-rose-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Other Players Rows (3-column Game.html layout) */}
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {otherPlayers.map((player) => {
              const rawText = rawInputs[player.id] ?? '';
              return (
                <motion.div
                  key={player.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white px-3 py-3 shadow-xs dark:border-slate-800 dark:bg-[#141B2D]"
                >
                  {/* Left: Name (tap to switch host) + Delete + Inline Mức input */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleHostTap(player)}
                        className="truncate text-left text-sm font-bold text-slate-900 hover:text-blue-600 active:opacity-75 dark:text-white dark:hover:text-blue-400"
                      >
                        {player.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRequest(player)}
                        aria-label={`Xóa ${player.name}`}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-400">
                        Mức:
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
                            digits === '' ? 0 : parseInt(digits, 10)
                          );
                        }}
                        placeholder="0"
                        aria-label={`Mức riêng của ${player.name}`}
                        className="h-7 w-13 rounded-lg border border-slate-200 bg-slate-50 px-1.5 text-center text-xs font-bold tabular-nums text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:bg-slate-900"
                      />
                    </div>
                  </div>

                  {/* Center: [ - ] [ manual score input ] [ + ] */}
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAdjustClick(player, -1)}
                      aria-label={`Trừ ${player.stake} cho ${player.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition active:scale-90 active:border-rose-300 active:bg-rose-100 active:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Minus className="h-4 w-4 stroke-[2.5]" />
                    </button>

                    <input
                      type="text"
                      inputMode="numeric"
                      value={rawText}
                      placeholder="0"
                      onChange={(e) =>
                        handleManualDeltaChange(player.id, e.target.value)
                      }
                      aria-label={`Điểm ván này của ${player.name}`}
                      className={`h-10 w-15 rounded-xl border bg-white text-center text-sm font-extrabold tabular-nums outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 dark:bg-slate-900 ${
                        (player.pendingDelta || 0) > 0
                          ? 'border-emerald-300 text-emerald-600 dark:border-emerald-500/40 dark:text-emerald-400'
                          : (player.pendingDelta || 0) < 0
                            ? 'border-rose-300 text-rose-600 dark:border-rose-500/40 dark:text-rose-400'
                            : 'border-slate-200 text-slate-900 dark:border-slate-700 dark:text-white'
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => handleAdjustClick(player, 1)}
                      aria-label={`Cộng ${player.stake} cho ${player.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition active:scale-90 active:border-emerald-300 active:bg-emerald-100 active:text-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Plus className="h-4 w-4 stroke-[2.5]" />
                    </button>
                  </div>

                  {/* Right: Total Accumulated Score */}
                  <div className="min-w-[50px] shrink-0 text-right">
                    <span
                      className={`tabular-nums text-lg font-extrabold ${
                        isScoreVisible
                          ? scoreColor(player.score)
                          : 'tracking-widest text-slate-400'
                      }`}
                    >
                      {isScoreVisible ? formatSignedScore(player.score) : '•••'}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Add player dashed button at bottom of list (like Game.html) */}
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 text-sm font-bold text-slate-500 transition hover:border-blue-400 hover:text-blue-600 active:scale-[0.99] dark:border-slate-700 dark:text-slate-400 dark:hover:border-blue-500 dark:hover:text-blue-400"
        >
          <UserPlus className="h-4 w-4" />
          Thêm người chơi mới
        </button>
      </main>

      {/* Sticky Footer: Tổng phát sinh + Rollback ván + Chốt ván */}
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-slate-200/80 bg-white/95 px-4 pt-3 backdrop-blur-md safe-bottom dark:border-slate-800/80 dark:bg-[#141B2D]/95">
        <div className="mb-2.5 flex items-center justify-between px-1 text-sm">
          {statusBanner === 'committed' ? (
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              ✓ Đã chốt ván thành công!
            </span>
          ) : statusBanner === 'rolled-back' ? (
            <span className="font-bold text-amber-600 dark:text-amber-400">
              ↺ Đã hủy ván vừa chốt!
            </span>
          ) : (
            <>
              <span className="font-medium text-slate-500 dark:text-slate-400">
                Tổng phát sinh:
              </span>
              <span
                className={`tabular-nums text-base font-extrabold ${scoreColor(sumOthersPending)}`}
              >
                {formatSignedScore(sumOthersPending)}
              </span>
            </>
          )}
        </div>

        <div
          className={`grid gap-2.5 ${canRollback ? 'grid-cols-2' : 'grid-cols-1'}`}
        >
          {canRollback && (
            <button
              type="button"
              onClick={handleRollbackRound}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 text-sm font-bold text-amber-800 transition active:scale-[0.98] dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <RotateCcw className="h-4 w-4" />
              Rollback ván
            </button>
          )}

          <button
            type="button"
            onClick={handleCommitRound}
            disabled={!hasAnyPending}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-sm shadow-blue-600/25 transition active:scale-[0.98] disabled:opacity-40 dark:bg-blue-500"
          >
            <Check className="h-4 w-4 stroke-[2.5]" />
            Chốt Ván
          </button>
        </div>
      </div>

      {/* Delete confirmation popup when score != 0 */}
      <ConfirmDeleteModal
        open={pendingDelete !== null}
        playerName={pendingDelete?.name ?? ''}
        playerScore={
          pendingDelete
            ? getEffectiveScore(
                players,
                hostPlayer?.id ?? null,
                pendingDelete.id
              )
            : 0
        }
        isHostMode
        currentHostScore={hostScore}
        nextHostScore={
          pendingDelete
            ? previewHostScoreAfterRemoval(
                players,
                hostPlayer?.id ?? null,
                pendingDelete.id
              )
            : hostScore
        }
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            removePlayerMidGame(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
      />

      {/* Confirm Host Switch */}
      <ConfirmActionModal
        open={pendingHostSwap !== null}
        title={`Đổi Chủ bàn sang ${pendingHostSwap?.name ?? ''}?`}
        description="Điểm đợt hiện tại sẽ được lưu vào lịch sử và bảng điểm đặt lại về 0 cho Chủ bàn mới."
        confirmLabel="Xác nhận đổi"
        tone="amber"
        icon={<Crown className="h-5 w-5" />}
        onCancel={() => setPendingHostSwap(null)}
        onConfirm={() => {
          if (pendingHostSwap) {
            changeHostMidGame(pendingHostSwap.id);
          }
          setPendingHostSwap(null);
        }}
      />

      {/* Confirm Undo */}
      <ConfirmActionModal
        open={undoConfirmOpen}
        title="Hoàn tác thao tác gần nhất?"
        description={
          undoStack.length > 0 && undoStack[undoStack.length - 1].lastActionLabel
            ? `Khôi phục trạng thái trước thao tác: "${undoStack[undoStack.length - 1].lastActionLabel}".`
            : 'Khôi phục lại trạng thái bàn chơi ngay trước đó.'
        }
        confirmLabel="Hoàn tác"
        tone="amber"
        icon={<Undo2 className="h-5 w-5" />}
        onCancel={() => setUndoConfirmOpen(false)}
        onConfirm={() => {
          setUndoConfirmOpen(false);
          undo();
        }}
      />

      {/* Confirm End Game */}
      <ConfirmActionModal
        open={endConfirmOpen}
        title="Kết thúc trò chơi?"
        description="Toàn bộ điểm và lịch sử ván sẽ được lưu lại trước khi chuyển sang màn hình tổng kết."
        confirmLabel="Kết thúc"
        tone="danger"
        icon={<Power className="h-5 w-5" />}
        onCancel={() => setEndConfirmOpen(false)}
        onConfirm={() => {
          setEndConfirmOpen(false);
          endGameAndSaveHistory();
        }}
      />

      <RoundHistoryModal
        open={historyOpen}
        rounds={rounds}
        onClose={() => setHistoryOpen(false)}
      />

      <AddPlayerModal
        open={addOpen}
        showStake
        onClose={() => setAddOpen(false)}
        onAdd={addPlayerMidGame}
      />
    </div>
  );
}
