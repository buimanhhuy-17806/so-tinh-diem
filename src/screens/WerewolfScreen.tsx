import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Heart,
  Power,
  Skull,
  Sparkles,
  Trash2,
  Undo2,
  UserPlus,
  X,
} from 'lucide-react';
import { AddPlayerModal } from '../components/AddPlayerModal';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { useGameStore } from '../store/useGameStore';
import { WEREWOLF_ROLES, type Player } from '../types/game';

export function WerewolfScreen() {
  const {
    players,
    undoStack,
    setScreen,
    toggleWerewolfAlive,
    setWerewolfRole,
    setWerewolfNote,
    addPlayerMidGame,
    removePlayerMidGame,
    undo,
    endGameAndSaveHistory,
  } = useGameStore();

  const [addOpen, setAddOpen] = useState(false);
  const [endConfirmOpen, setEndConfirmOpen] = useState(false);
  const [undoConfirmOpen, setUndoConfirmOpen] = useState(false);
  const [rolePickerPlayer, setRolePickerPlayer] = useState<Player | null>(null);
  const [customRoleInput, setCustomRoleInput] = useState('');

  const aliveCount = players.filter((p) => p.alive !== false).length;

  const openRolePicker = (player: Player) => {
    setRolePickerPlayer(player);
    setCustomRoleInput('');
  };

  const applyRole = (role: string) => {
    const trimmed = role.trim();
    if (!trimmed || !rolePickerPlayer) return;
    setWerewolfRole(rolePickerPlayer.id, trimmed);
    setRolePickerPlayer(null);
    setCustomRoleInput('');
  };

  const isWolfRole = (role?: string) =>
    (role ?? '').toLowerCase().includes('sói');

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
              Ma sói
            </h1>
            <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
              Còn sống: {aliveCount}/{players.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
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

      <main className="flex-1 px-4 pt-4 pb-12">
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {players.map((player) => {
              const alive = player.alive !== false;
              const currentRole = player.role || 'Dân làng';
              const wolf = isWolfRole(currentRole);

              return (
                <motion.div
                  key={player.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className={`rounded-2xl border p-3.5 transition ${
                    alive
                      ? 'border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-[#141B2D]'
                      : 'border-slate-200/60 bg-slate-100/80 opacity-65 dark:border-slate-800/60 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleWerewolfAlive(player.id)}
                        aria-label={
                          alive ? 'Đánh dấu đã loại' : 'Khôi phục còn sống'
                        }
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition active:scale-90 ${
                          alive
                            ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                            : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {alive ? (
                          <Heart className="h-4 w-4 fill-current" />
                        ) : (
                          <Skull className="h-4 w-4" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <p
                          className={`truncate text-base font-bold ${
                            alive
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-500 line-through dark:text-slate-400'
                          }`}
                        >
                          {player.name}
                        </p>

                        {/* Modern Role Chip button opening custom Role Picker Sheet */}
                        <button
                          type="button"
                          onClick={() => openRolePicker(player)}
                          className={`mt-1 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition active:scale-95 ${
                            wolf
                              ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30'
                              : 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30'
                          }`}
                        >
                          <span>{currentRole}</span>
                          <ChevronDown className="h-3.5 w-3.5 opacity-75" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removePlayerMidGame(player.id)}
                      aria-label={`Xóa ${player.name}`}
                      className="flex h-10 w-9 items-center justify-center rounded-xl text-slate-400 hover:text-rose-500 active:scale-90"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={player.note ?? ''}
                    onChange={(e) => setWerewolfNote(player.id, e.target.value)}
                    placeholder="Ghi chú nhanh..."
                    className="h-9 w-full rounded-xl bg-slate-50 px-3 text-xs font-medium text-slate-700 outline-none focus:ring-1 focus:ring-indigo-400 dark:bg-slate-900/70 dark:text-slate-200"
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </main>

      {/* Custom Role Picker Bottom Sheet (Presets + Custom Input) */}
      <AnimatePresence>
        {rolePickerPlayer && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRolePickerPlayer(null)}
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-5 dark:bg-[#141B2D] dark:ring-1 dark:ring-slate-700"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-indigo-500" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Vai trò của {rolePickerPlayer.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRolePickerPlayer(null)}
                  aria-label="Đóng"
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Preset Role Chips */}
              <div className="mb-4 flex flex-wrap gap-2">
                {WEREWOLF_ROLES.map((role) => {
                  const selected =
                    (rolePickerPlayer.role || 'Dân làng') === role;
                  const wolf = isWolfRole(role);
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => applyRole(role)}
                      className={`flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition active:scale-95 ${
                        selected
                          ? wolf
                            ? 'bg-rose-600 text-white shadow-xs dark:bg-rose-500'
                            : 'bg-indigo-600 text-white shadow-xs dark:bg-indigo-500'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      {role}
                    </button>
                  );
                })}
              </div>

              {/* Custom Role Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  applyRole(customRoleInput);
                }}
                className="flex gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800"
              >
                <input
                  type="text"
                  value={customRoleInput}
                  onChange={(e) => setCustomRoleInput(e.target.value)}
                  placeholder="Hoặc tự nhập vai trò khác..."
                  maxLength={28}
                  className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-indigo-400 dark:focus:bg-slate-900"
                />
                <button
                  type="submit"
                  disabled={!customRoleInput.trim()}
                  className="h-11 shrink-0 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white shadow-xs transition active:scale-95 disabled:opacity-40 dark:bg-indigo-500"
                >
                  Chọn
                </button>
              </form>
            </motion.div>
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
        title="Kết thúc ván Ma sói?"
        description="Thông tin ván chơi sẽ được lưu vào lịch sử."
        confirmLabel="Kết thúc"
        tone="danger"
        icon={<Power className="h-5 w-5" />}
        onCancel={() => setEndConfirmOpen(false)}
        onConfirm={() => {
          setEndConfirmOpen(false);
          endGameAndSaveHistory();
        }}
      />

      <AddPlayerModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={addPlayerMidGame}
      />
    </div>
  );
}
