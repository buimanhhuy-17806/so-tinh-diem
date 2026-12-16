import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowLeftRight,
  History,
  Landmark,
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
import { useGameStore } from '../store/useGameStore';
import type { Player } from '../types/game';

export function MonopolyScreen() {
  const {
    players,
    step,
    monopolyStepPresets,
    rounds,
    undoStack,
    setScreen,
    setStep,
    addStepPreset,
    removeStepPreset,
    adjustScore,
    transferMonopoly,
    addPlayerMidGame,
    removePlayerMidGame,
    undo,
    endGameAndSaveHistory,
  } = useGameStore();

  const [addOpen, setAddOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [endConfirmOpen, setEndConfirmOpen] = useState(false);
  const [undoConfirmOpen, setUndoConfirmOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [fromId, setFromId] = useState<string>('bank');
  const [toId, setToId] = useState<string>(players[0]?.id ?? 'bank');
  const [transferAmount, setTransferAmount] = useState<number>(step);
  const [pendingDelete, setPendingDelete] = useState<Player | null>(null);

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (transferAmount > 0 && fromId !== toId) {
      transferMonopoly(fromId, toId, transferAmount);
      setTransferOpen(false);
    }
  };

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
          <h1 className="text-base font-bold text-slate-900 dark:text-white">
            Cờ tỷ phú
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            aria-label="Lịch sử"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-700 shadow-xs ring-1 ring-slate-200 active:scale-95 dark:bg-[#141B2D] dark:text-slate-200 dark:ring-slate-700"
          >
            <History className="h-4 w-4" />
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
        {/* Unlimited Bank Card */}
        <div className="mb-4 flex items-center justify-between rounded-3xl border border-emerald-300/80 bg-emerald-50/80 px-4 py-3.5 dark:border-emerald-500/40 dark:bg-emerald-500/10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white dark:bg-emerald-500">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                Ngân hàng
              </span>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Vô hạn (∞)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setFromId('bank');
              setToId(players[0]?.id ?? 'bank');
              setTransferAmount(step);
              setTransferOpen(true);
            }}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-xs active:scale-95 dark:bg-emerald-500"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Chuyển
          </button>
        </div>

        {/* Players */}
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {players.map((player) => (
              <motion.div
                key={player.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-[#141B2D]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-bold text-slate-900 dark:text-white">
                    {player.name}
                  </p>
                  <p
                    className={`tabular-nums text-xl font-extrabold ${
                      player.score < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {player.score.toLocaleString('vi-VN')}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustScore(player.id, -step)}
                    aria-label={`Trừ ${step} cho ${player.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 active:scale-90 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/30"
                  >
                    <Minus className="h-5 w-5 stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustScore(player.id, step)}
                    aria-label={`Cộng ${step} cho ${player.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 active:scale-90 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30"
                  >
                    <Plus className="h-5 w-5 stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      player.score !== 0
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
            ))}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Dock — Custom multiple step buttons */}
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-slate-200/80 bg-white/95 px-4 pt-3 backdrop-blur-md safe-bottom dark:border-slate-800/80 dark:bg-[#141B2D]/95">
        <div className="mb-3">
          <StepSelector
            presets={monopolyStepPresets}
            value={step}
            onChange={setStep}
            onAddPreset={(v) => addStepPreset('monopoly', v)}
            onRemovePreset={(v) => removeStepPreset('monopoly', v)}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setFromId(players[0]?.id ?? 'bank');
            setToId(players[1]?.id ?? 'bank');
            setTransferAmount(step);
            setTransferOpen(true);
          }}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-bold text-white shadow-sm shadow-emerald-600/25 active:scale-[0.98] dark:bg-emerald-500"
        >
          <ArrowLeftRight className="h-4 w-4" />
          Chuyển tiền
        </button>
      </div>

      {/* Transfer Modal */}
      <AnimatePresence>
        {transferOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTransferOpen(false)}
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
            />
            <motion.form
              onSubmit={handleTransferSubmit}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-5 dark:bg-[#141B2D] dark:ring-1 dark:ring-slate-700"
            >
              <div className="mb-4 flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <Landmark className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Giao dịch nhanh
                </h3>
              </div>

              <div className="mb-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-400">
                    Từ
                  </label>
                  <select
                    value={fromId}
                    onChange={(e) => setFromId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="bank">Ngân hàng</option>
                    {players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-400">
                    Đến
                  </label>
                  <select
                    value={toId}
                    onChange={(e) => setToId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="bank">Ngân hàng</option>
                    {players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="mb-1 block text-xs font-bold text-slate-400">
                  Số tiền
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={transferAmount === 0 ? '' : String(transferAmount)}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^0-9]/g, '');
                    setTransferAmount(digits === '' ? 0 : Number(digits));
                  }}
                  placeholder="0"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-lg font-extrabold tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="mb-5 flex flex-wrap gap-1.5">
                {monopolyStepPresets.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setTransferAmount(v)}
                    className={`h-9 min-w-[52px] rounded-xl px-3 text-xs font-bold tabular-nums ${
                      transferAmount === v
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {v.toLocaleString('vi-VN')}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTransferOpen(false)}
                  className="h-12 rounded-2xl border border-slate-200 font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={transferAmount <= 0 || fromId === toId}
                  className="h-12 rounded-2xl bg-emerald-600 font-semibold text-white disabled:opacity-40 dark:bg-emerald-500"
                >
                  Chuyển
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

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
        description="Kết quả tài sản sẽ được lưu vào lịch sử trước khi chuyển sang tổng kết."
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
