import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  CheckCircle2,
  History,
  Minus,
  Plus,
  Power,
  Trash2,
  Undo2,
  UserPlus,
} from 'lucide-react';
import { AddPlayerModal } from '../components/AddPlayerModal';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { RoundHistoryModal } from '../components/RoundHistoryModal';
import { StepSelector } from '../components/StepSelector';
import { formatSignedScore } from '../core/hostMode';
import { useGameStore } from '../store/useGameStore';
import type { Player } from '../types/game';

export function FreeModeScreen() {
  const {
    players,
    step,
    freeStepPresets,
    roundCount,
    rounds,
    sortByRank,
    undoStack,
    setScreen,
    setStep,
    addStepPreset,
    removeStepPreset,
    adjustPendingDelta,
    resetPendingDelta,
    commitCurrentRound,
    addPlayerMidGame,
    removePlayerMidGame,
    toggleSortByRank,
    undo,
    endGameAndSaveHistory,
  } = useGameStore();

  const [addOpen, setAddOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [endConfirmOpen, setEndConfirmOpen] = useState(false);
  const [undoConfirmOpen, setUndoConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Player | null>(null);

  const displayedPlayers = sortByRank
    ? [...players].sort((a, b) => b.score - a.score)
    : players;
  const hasAnyPending = players.some((p) => (p.pendingDelta || 0) !== 0);

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col">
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
              Tự do
            </h1>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Ván {roundCount + 1}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleSortByRank}
            aria-label="Sắp xếp theo thứ hạng"
            className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 transition active:scale-95 ${
              sortByRank
                ? 'bg-blue-600 text-white ring-blue-600 dark:bg-blue-500'
                : 'bg-white text-slate-700 ring-slate-200 dark:bg-[#141B2D] dark:text-slate-200 dark:ring-slate-700'
            }`}
          >
            <ArrowDownWideNarrow className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            aria-label="Lịch sử ván"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-700 shadow-xs ring-1 ring-slate-200 active:scale-95 dark:bg-[#141B2D] dark:text-slate-200 dark:ring-slate-700"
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
            aria-label="Hoàn tác"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-700 shadow-xs ring-1 ring-slate-200 active:scale-95 disabled:opacity-35 dark:bg-[#141B2D] dark:text-slate-200 dark:ring-slate-700"
          >
            <Undo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            aria-label="Thêm người chơi"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-700 shadow-xs ring-1 ring-slate-200 active:scale-95 dark:bg-[#141B2D] dark:text-slate-200 dark:ring-slate-700"
          >
            <UserPlus className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setEndConfirmOpen(true)}
            aria-label="Kết thúc trò chơi"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 active:scale-95 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/30"
          >
            <Power className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 pt-4 pb-44">
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {displayedPlayers.map((player, index) => {
              const pending = player.pendingDelta || 0;
              return (
                <motion.div
                  key={player.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-[#141B2D]"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-extrabold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {sortByRank
                        ? `#${index + 1}`
                        : player.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-slate-900 dark:text-white">
                        {player.name}
                      </p>
                      <div className="flex items-center gap-2">
                        <span
                          className={`tabular-nums text-lg font-extrabold leading-tight ${
                            player.score > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : player.score < 0
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {formatSignedScore(player.score)}
                        </span>
                        {pending !== 0 && (
                          <button
                            type="button"
                            onClick={() => resetPendingDelta(player.id)}
                            className={`rounded-lg px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                              pending > 0
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                            }`}
                          >
                            {formatSignedScore(pending)}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustPendingDelta(player.id, -step)}
                      aria-label={`Trừ ${step} cho ${player.name}`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 active:scale-90 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/30"
                    >
                      <Minus className="h-5 w-5 stroke-[2.5]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustPendingDelta(player.id, step)}
                      aria-label={`Cộng ${step} cho ${player.name}`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 active:scale-90 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30"
                    >
                      <Plus className="h-5 w-5 stroke-[2.5]" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        player.score !== 0 || pending !== 0
                          ? setPendingDelete(player)
                          : removePlayerMidGame(player.id)
                      }
                      aria-label={`Xóa ${player.name}`}
                      className="flex h-11 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-500 active:scale-90 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Dock — Custom multiple step buttons + Chốt ván */}
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-slate-200/80 bg-white/95 px-4 pt-3 backdrop-blur-md safe-bottom dark:border-slate-800/80 dark:bg-[#141B2D]/95">
        <div className="mb-3">
          <StepSelector
            presets={freeStepPresets}
            value={step}
            onChange={setStep}
            onAddPreset={(v) => addStepPreset('free', v)}
            onRemovePreset={(v) => removeStepPreset('free', v)}
          />
        </div>
        <button
          type="button"
          onClick={commitCurrentRound}
          disabled={!hasAnyPending}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-sm shadow-blue-600/25 active:scale-[0.98] disabled:opacity-40 dark:bg-blue-500"
        >
          <CheckCircle2 className="h-4 w-4" />
          Chốt Ván
        </button>
      </div>

      <ConfirmActionModal
        open={undoConfirmOpen}
        title="Hoàn tác thao tác gần nhất?"
        description={
          undoStack.length > 0 && undoStack[undoStack.length - 1].lastActionLabel
            ? `Khôi phục trạng thái trước thao tác: "${undoStack[undoStack.length - 1].lastActionLabel}".`
            : 'Khôi phục lại trạng thái trước đó.'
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

      <ConfirmActionModal
        open={endConfirmOpen}
        title="Kết thúc trò chơi?"
        description="Toàn bộ điểm và lịch sử ván sẽ được lưu lại trước khi chuyển sang tổng kết."
        confirmLabel="Kết thúc"
        tone="danger"
        icon={<Power className="h-5 w-5" />}
        onCancel={() => setEndConfirmOpen(false)}
        onConfirm={() => {
          setEndConfirmOpen(false);
          endGameAndSaveHistory();
        }}
      />

      <ConfirmDeleteModal
        open={pendingDelete !== null}
        playerName={pendingDelete?.name ?? ''}
        playerScore={pendingDelete?.score ?? 0}
        isHostMode={false}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) removePlayerMidGame(pendingDelete.id);
          setPendingDelete(null);
        }}
      />

      <RoundHistoryModal
        open={historyOpen}
        rounds={rounds}
        onClose={() => setHistoryOpen(false)}
      />

      <AddPlayerModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={addPlayerMidGame}
      />
    </div>
  );
}
