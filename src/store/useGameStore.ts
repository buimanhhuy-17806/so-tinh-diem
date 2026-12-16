import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  calculateHostPendingDelta,
  calculateHostScore,
  commitHostRound,
  hasAnyNonZeroScore,
  removePlayerFromHostMode,
} from '../core/hostMode';
import {
  MODE_META,
  type CompletedSession,
  type GameMode,
  type GameSnapshot,
  type HostRoundRollbackSnapshot,
  type Player,
  type RoundRecord,
  type Screen,
  type ThemeMode,
} from '../types/game';

const MAX_UNDO_HISTORY = 100;
const MAX_SESSION_HISTORY = 50;
const MAX_IN_GAME_ROUNDS = 10;

function trimSessionRounds(rounds: RoundRecord[]): RoundRecord[] {
  const roundIdsToKeep = new Set(
    rounds
      .filter((r) => r.type === 'round')
      .slice(-MAX_IN_GAME_ROUNDS)
      .map((r) => r.id)
  );
  return rounds.filter(
    (r) => r.type === 'host-change' || roundIdsToKeep.has(r.id)
  );
}

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function clonePlayers(players: Player[]): Player[] {
  return players.map((p) => ({ ...p }));
}

function cloneRounds(rounds: RoundRecord[]): RoundRecord[] {
  return rounds.map((r) => ({
    ...r,
    entries: r.entries.map((e) => ({ ...e })),
  }));
}

function sortUniquePositive(nums: number[]): number[] {
  return Array.from(new Set(nums.filter((n) => Number.isFinite(n) && n > 0))).sort(
    (a, b) => a - b
  );
}

interface GameStoreState {
  // User profile & preferences
  ownerName: string;
  screen: Screen;
  theme: ThemeMode;

  // Custom step presets per mode (persisted)
  monopolyStepPresets: number[];
  freeStepPresets: number[];

  // Active game session
  mode: GameMode;
  hasActiveSession: boolean;
  players: Player[];
  hostId: string | null;
  step: number;
  initialScore: number;
  initialBankBalance: number;
  bankBalance: number;
  roundCount: number;
  rounds: RoundRecord[];
  sortByRank: boolean;

  // Undo & Dedicated Host Rollback (hỗ trợ rollback nhiều ván liên tiếp)
  undoStack: GameSnapshot[];
  hostRoundRollbackStack: HostRoundRollbackSnapshot[];

  // Completed sessions history
  sessionHistory: CompletedSession[];
  lastCompletedSession: CompletedSession | null;

  // Actions — Profile & Navigation
  setOwnerName: (name: string) => void;
  setScreen: (screen: Screen) => void;
  toggleTheme: () => void;
  selectModeForSetup: (mode: GameMode) => void;
  archiveActiveSessionAndSetup: (nextMode: GameMode) => void;
  resumeSession: () => void;

  // Actions — Setup
  setInitialScore: (value: number) => void;
  setInitialBankBalance: (value: number) => void;
  addPlayer: (name: string, stake?: number) => void;
  renamePlayer: (playerId: string, newName: string) => void;
  setPlayerStake: (playerId: string, stake: number) => void;
  removePlayerInSetup: (playerId: string) => void;
  selectHostInSetup: (playerId: string) => void;
  startGame: () => void;

  // Actions — Custom step buttons (Monopoly & Free)
  setStep: (step: number) => void;
  addStepPreset: (mode: 'monopoly' | 'free', value: number) => void;
  removeStepPreset: (mode: 'monopoly' | 'free', value: number) => void;

  // Actions — Host Mode gameplay
  adjustPendingDelta: (playerId: string, delta: number) => void;
  setPendingDelta: (playerId: string, value: number) => void;
  resetPendingDelta: (playerId: string) => void;
  commitCurrentRound: () => void;
  rollbackLastHostRound: () => void;
  changeHostMidGame: (newHostId: string) => void;

  // Actions — Other modes gameplay
  adjustScore: (playerId: string, delta: number) => void;
  transferMonopoly: (
    fromId: string | 'bank',
    toId: string | 'bank',
    amount: number
  ) => void;
  toggleWerewolfAlive: (playerId: string) => void;
  setWerewolfRole: (playerId: string, role: string) => void;
  setWerewolfNote: (playerId: string, note: string) => void;

  // Actions — Shared mid-game
  addPlayerMidGame: (name: string, stake?: number) => void;
  removePlayerMidGame: (playerId: string) => void;
  toggleSortByRank: () => void;
  undo: () => void;

  // Actions — End game & History
  endGameAndSaveHistory: () => void;
  startNewGameSamePlayers: () => void;
  deleteCompletedSession: (sessionId: string) => void;
  clearAllHistory: () => void;
}

function makeSnapshot(
  state: Pick<
    GameStoreState,
    'players' | 'hostId' | 'roundCount' | 'bankBalance' | 'rounds'
  >,
  lastActionLabel?: string
): GameSnapshot {
  return {
    players: clonePlayers(state.players),
    hostId: state.hostId,
    roundCount: state.roundCount,
    bankBalance: state.bankBalance,
    rounds: cloneRounds(state.rounds),
    lastActionLabel,
  };
}

function pushUndo(stack: GameSnapshot[], snapshot: GameSnapshot): GameSnapshot[] {
  const next = [...stack, snapshot];
  if (next.length > MAX_UNDO_HISTORY) {
    return next.slice(next.length - MAX_UNDO_HISTORY);
  }
  return next;
}

export const useGameStore = create<GameStoreState>()(
  persist(
    (set, get) => ({
      ownerName: '',
      screen: 'home',
      theme: 'light',

      monopolyStepPresets: [50, 100, 200, 500],
      freeStepPresets: [1, 5, 10, 50],

      mode: 'host',
      hasActiveSession: false,
      players: [],
      hostId: null,
      step: 10,
      initialScore: 0,
      initialBankBalance: 20000,
      bankBalance: 20000,
      roundCount: 0,
      rounds: [],
      sortByRank: false,

      undoStack: [],
      hostRoundRollbackStack: [],

      sessionHistory: [],
      lastCompletedSession: null,

      setOwnerName: (name) => set({ ownerName: name.slice(0, 28) }),

      setScreen: (screen) => set({ screen }),

      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),

      selectModeForSetup: (mode) => {
        const state = get();
        const meta = MODE_META[mode];
        const owner = state.ownerName.trim();
        const defaultStep =
          mode === 'monopoly'
            ? (state.monopolyStepPresets[0] ?? 50)
            : (state.freeStepPresets[0] ?? 10);

        // Nếu đang chưa có người chơi nào, tự động đưa tên người tải app vào vị trí đầu tiên
        let nextPlayers: Player[];
        if (state.players.length > 0) {
          nextPlayers = state.players.map((p, idx) => ({
            ...p,
            name: idx === 0 && owner ? owner : p.name,
            score: mode === 'monopoly' ? meta.defaultInitialScore : 0,
            stake: p.stake > 0 ? p.stake : 10,
            pendingDelta: 0,
            alive: true,
            role: p.role ?? 'Dân làng',
            note: '',
          }));
        } else if (owner) {
          nextPlayers = [
            {
              id: createId(),
              name: owner,
              score: mode === 'monopoly' ? meta.defaultInitialScore : 0,
              stake: 10,
              pendingDelta: 0,
              alive: true,
              role: 'Dân làng',
              note: '',
            },
          ];
        } else {
          nextPlayers = [];
        }

        set({
          mode,
          screen: 'setup',
          initialScore: meta.defaultInitialScore,
          step: defaultStep,
          players: nextPlayers,
          hostId: nextPlayers[0]?.id ?? null,
        });
      },

      resumeSession: () => {
        if (get().hasActiveSession) {
          set({ screen: 'play' });
        }
      },

      archiveActiveSessionAndSetup: (nextMode) => {
        const state = get();
        if (state.hasActiveSession && state.players.length > 0) {
          const completed: CompletedSession = {
            id: createId(),
            mode: state.mode,
            endedAt: Date.now(),
            roundCount: state.roundCount,
            hostId: state.hostId,
            players: state.players.map((p) => ({
              id: p.id,
              name: p.name,
              score:
                state.mode === 'host' && p.id === state.hostId
                  ? calculateHostScore(state.players, state.hostId)
                  : p.score,
              isHost: state.mode === 'host' && p.id === state.hostId,
              role: p.role,
              alive: p.alive,
            })),
            rounds: cloneRounds(
              state.rounds.filter((r) => r.type === 'host-change')
            ),
          };
          set({
            hasActiveSession: false,
            lastCompletedSession: completed,
            sessionHistory: [completed, ...state.sessionHistory].slice(
              0,
              MAX_SESSION_HISTORY
            ),
            hostRoundRollbackStack: [],
            undoStack: [],
          });
        }
        get().selectModeForSetup(nextMode);
      },

      setInitialScore: (value) => {
        const safe = Number.isFinite(value) && value >= 0 ? value : 0;
        set((state) => ({
          initialScore: safe,
          players: state.players.map((p) => ({ ...p, score: safe })),
        }));
      },

      setInitialBankBalance: (value) => {
        const safe = Number.isFinite(value) && value >= 0 ? value : 0;
        set({ initialBankBalance: safe, bankBalance: safe });
      },

      addPlayer: (rawName, stake = 10) => {
        const name = rawName.trim();
        if (!name) return;
        const state = get();
        const safeStake = Number.isFinite(stake) && stake > 0 ? stake : 10;
        const newPlayer: Player = {
          id: createId(),
          name,
          score: state.mode === 'monopoly' ? state.initialScore : 0,
          stake: safeStake,
          pendingDelta: 0,
          alive: true,
          role: 'Dân làng',
          note: '',
        };
        const nextPlayers = [...state.players, newPlayer];
        set({
          players: nextPlayers,
          hostId: state.hostId ?? newPlayer.id,
        });
      },

      renamePlayer: (playerId, newName) => {
        const name = newName.trim();
        if (!name) return;
        set((state) => ({
          players: state.players.map((p) =>
            p.id === playerId ? { ...p, name } : p
          ),
        }));
      },

      setPlayerStake: (playerId, stake) => {
        if (!Number.isFinite(stake) || stake < 0) return;
        set((state) => ({
          players: state.players.map((p) =>
            p.id === playerId ? { ...p, stake } : p
          ),
        }));
      },

      removePlayerInSetup: (playerId) => {
        const state = get();
        const nextPlayers = state.players.filter((p) => p.id !== playerId);
        const nextHostId =
          state.hostId === playerId ? (nextPlayers[0]?.id ?? null) : state.hostId;
        set({ players: nextPlayers, hostId: nextHostId });
      },

      selectHostInSetup: (playerId) => {
        set({ hostId: playerId });
      },

      startGame: () => {
        const state = get();
        if (state.players.length === 0) return;
        const prepared = state.players.map((p) => ({
          ...p,
          score: state.mode === 'monopoly' ? state.initialScore : 0,
          stake: p.stake > 0 ? p.stake : 10,
          pendingDelta: 0,
          alive: true,
        }));
        const hostId = state.hostId ?? prepared[0]?.id ?? null;
        set({
          players: prepared,
          hostId,
          bankBalance: state.initialBankBalance,
          hasActiveSession: true,
          roundCount: 0,
          rounds: [],
          undoStack: [],
          hostRoundRollbackStack: [],
          screen: 'play',
        });
      },

      setStep: (step) => {
        if (!Number.isFinite(step) || step <= 0) return;
        set({ step });
      },

      addStepPreset: (targetMode, value) => {
        if (!Number.isFinite(value) || value <= 0) return;
        set((state) => {
          if (targetMode === 'monopoly') {
            return {
              monopolyStepPresets: sortUniquePositive([
                ...state.monopolyStepPresets,
                value,
              ]),
              step: value,
            };
          }
          return {
            freeStepPresets: sortUniquePositive([...state.freeStepPresets, value]),
            step: value,
          };
        });
      },

      removeStepPreset: (targetMode, value) => {
        set((state) => {
          if (targetMode === 'monopoly') {
            const next = state.monopolyStepPresets.filter((v) => v !== value);
            if (next.length === 0) return state;
            return {
              monopolyStepPresets: next,
              step: state.step === value ? next[0] : state.step,
            };
          }
          const next = state.freeStepPresets.filter((v) => v !== value);
          if (next.length === 0) return state;
          return {
            freeStepPresets: next,
            step: state.step === value ? next[0] : state.step,
          };
        });
      },

      adjustPendingDelta: (playerId, delta) => {
        if (delta === 0) return;
        const state = get();
        if (state.mode === 'host' && playerId === state.hostId) return;
        set({
          players: state.players.map((p) =>
            p.id === playerId
              ? { ...p, pendingDelta: (p.pendingDelta || 0) + delta }
              : p
          ),
        });
      },

      setPendingDelta: (playerId, value) => {
        const state = get();
        if (state.mode === 'host' && playerId === state.hostId) return;
        const safe = Number.isFinite(value) ? value : 0;
        set({
          players: state.players.map((p) =>
            p.id === playerId ? { ...p, pendingDelta: safe } : p
          ),
        });
      },

      resetPendingDelta: (playerId) => {
        set((state) => ({
          players: state.players.map((p) =>
            p.id === playerId ? { ...p, pendingDelta: 0 } : p
          ),
        }));
      },

      commitCurrentRound: () => {
        const state = get();
        const nextRoundNumber = state.roundCount + 1;
        const roundId = createId();

        if (state.mode === 'host') {
          const playersBeforeCommit = clonePlayers(state.players);
          const committedPlayers = commitHostRound(state.players, state.hostId);
          const hostDelta = calculateHostPendingDelta(state.players, state.hostId);
          const hostTotalAfter = calculateHostScore(committedPlayers, state.hostId);
          const hostPlayer = state.players.find((p) => p.id === state.hostId);

          const record: RoundRecord = {
            id: roundId,
            roundNumber: nextRoundNumber,
            type: 'round',
            timestamp: Date.now(),
            hostId: state.hostId,
            hostName: hostPlayer?.name,
            entries: committedPlayers.map((p) => {
              const before = playersBeforeCommit.find((b) => b.id === p.id);
              const isHost = p.id === state.hostId;
              return {
                playerId: p.id,
                name: p.name,
                delta: isHost ? hostDelta : (before?.pendingDelta ?? 0),
                totalAfter: isHost ? hostTotalAfter : p.score,
                isHost,
              };
            }),
          };

          const rollbackEntry: HostRoundRollbackSnapshot = {
            playersBeforeCommit,
            hostId: state.hostId,
            roundCountBeforeCommit: state.roundCount,
            roundsBeforeCommit: cloneRounds(state.rounds),
            committedRoundId: roundId,
          };

          set({
            players: committedPlayers,
            roundCount: nextRoundNumber,
            rounds: trimSessionRounds([...state.rounds, record]),
            hostRoundRollbackStack: [
              ...(state.hostRoundRollbackStack ?? []),
              rollbackEntry,
            ].slice(-MAX_IN_GAME_ROUNDS),
          });
          return;
        }

        // Chế độ Tự do / Cờ tỷ phú: chốt ván cộng dồn (nếu có pendingDelta thì cộng, hoặc chụp mốc điểm)
        const snapshot = makeSnapshot(state, `Chốt ván ${nextRoundNumber}`);
        const committedPlayers = state.players.map((p) => ({
          ...p,
          score: p.score + (p.pendingDelta || 0),
          pendingDelta: 0,
        }));

        const record: RoundRecord = {
          id: roundId,
          roundNumber: nextRoundNumber,
          type: 'round',
          timestamp: Date.now(),
          hostId: null,
          entries: committedPlayers.map((p) => {
            const before = state.players.find((b) => b.id === p.id);
            return {
              playerId: p.id,
              name: p.name,
              delta: before?.pendingDelta ?? 0,
              totalAfter: p.score,
            };
          }),
        };

        set({
          players: committedPlayers,
          roundCount: nextRoundNumber,
          rounds: trimSessionRounds([...state.rounds, record]),
          undoStack: pushUndo(state.undoStack, snapshot),
        });
      },

      rollbackLastHostRound: () => {
        const state = get();
        const stack = state.hostRoundRollbackStack ?? [];
        if (stack.length === 0) return;
        const rb = stack[stack.length - 1];

        set({
          players: rb.playersBeforeCommit.map((p) => ({
            ...p,
            pendingDelta: 0,
          })),
          hostId: rb.hostId,
          roundCount: rb.roundCountBeforeCommit,
          rounds: rb.roundsBeforeCommit
            ? cloneRounds(rb.roundsBeforeCommit)
            : state.rounds.filter((r) => r.id !== rb.committedRoundId),
          hostRoundRollbackStack: stack.slice(0, -1),
        });
      },

      changeHostMidGame: (newHostId) => {
        const state = get();
        if (state.hostId === newHostId) return;
        const targetExists = state.players.some((p) => p.id === newHostId);
        if (!targetExists) return;

        const hasScore = hasAnyNonZeroScore(state.players, state.hostId);
        const snapshot = makeSnapshot(state, 'Đổi Chủ bàn');

        if (!hasScore) {
          // Cả bàn đang 0 điểm -> đổi Chủ bàn ngay không cần reset hay lưu bản ghi rỗng
          set({
            hostId: newHostId,
            hostRoundRollbackStack: [],
            undoStack: pushUndo(state.undoStack, snapshot),
          });
          return;
        }

        // Lưu kết quả đợt Chủ bàn cũ vào lịch sử rồi reset điểm về 0
        const oldHost = state.players.find((p) => p.id === state.hostId);
        const newHost = state.players.find((p) => p.id === newHostId);
        const oldHostScore = calculateHostScore(state.players, state.hostId);

        const archiveRecord: RoundRecord = {
          id: createId(),
          roundNumber: state.roundCount,
          type: 'host-change',
          timestamp: Date.now(),
          hostId: state.hostId,
          hostName: oldHost?.name,
          note: `Đổi Chủ bàn: ${oldHost?.name ?? ''} → ${newHost?.name ?? ''}`,
          entries: state.players.map((p) => {
            const isHost = p.id === state.hostId;
            return {
              playerId: p.id,
              name: p.name,
              delta: 0,
              totalAfter: isHost ? oldHostScore : p.score,
              isHost,
            };
          }),
        };

        const resetPlayers = state.players.map((p) => ({
          ...p,
          score: 0,
          pendingDelta: 0,
        }));

        set({
          players: resetPlayers,
          hostId: newHostId,
          rounds: [...state.rounds, archiveRecord],
          hostRoundRollbackStack: [],
          undoStack: pushUndo(state.undoStack, snapshot),
        });
      },

      adjustScore: (playerId, delta) => {
        if (delta === 0) return;
        const state = get();
        if (state.mode === 'host' && playerId === state.hostId) return;

        const target = state.players.find((p) => p.id === playerId);
        if (!target) return;

        const snapshot = makeSnapshot(
          state,
          `${target.name} ${delta > 0 ? `+${delta}` : delta}`
        );
        const nextPlayers = state.players.map((p) =>
          p.id === playerId ? { ...p, score: p.score + delta } : p
        );

        // Trong Cờ tỷ phú, bấm + / - trực tiếp là giao dịch với Ngân hàng
        const nextBank =
          state.mode === 'monopoly' ? state.bankBalance - delta : state.bankBalance;

        set({
          players: nextPlayers,
          bankBalance: nextBank,
          undoStack: pushUndo(state.undoStack, snapshot),
        });
      },

      transferMonopoly: (fromId, toId, amount) => {
        if (amount <= 0 || fromId === toId) return;
        const state = get();
        const snapshot = makeSnapshot(state, 'Giao dịch Cờ tỷ phú');

        let nextBank = state.bankBalance;
        if (fromId === 'bank') nextBank -= amount;
        if (toId === 'bank') nextBank += amount;

        const nextPlayers = state.players.map((p) => {
          if (p.id === fromId) return { ...p, score: p.score - amount };
          if (p.id === toId) return { ...p, score: p.score + amount };
          return p;
        });

        set({
          players: nextPlayers,
          bankBalance: nextBank,
          undoStack: pushUndo(state.undoStack, snapshot),
        });
      },

      toggleWerewolfAlive: (playerId) => {
        const state = get();
        const target = state.players.find((p) => p.id === playerId);
        if (!target) return;
        const snapshot = makeSnapshot(state, `Trạng thái ${target.name}`);
        set({
          players: state.players.map((p) =>
            p.id === playerId ? { ...p, alive: !(p.alive ?? true) } : p
          ),
          undoStack: pushUndo(state.undoStack, snapshot),
        });
      },

      setWerewolfRole: (playerId, role) => {
        const state = get();
        const target = state.players.find((p) => p.id === playerId);
        if (!target) return;
        const snapshot = makeSnapshot(state, `Vai trò ${target.name}`);
        set({
          players: state.players.map((p) =>
            p.id === playerId ? { ...p, role } : p
          ),
          undoStack: pushUndo(state.undoStack, snapshot),
        });
      },

      setWerewolfNote: (playerId, note) => {
        set((state) => ({
          players: state.players.map((p) =>
            p.id === playerId ? { ...p, note } : p
          ),
        }));
      },

      addPlayerMidGame: (rawName, stake = 10) => {
        const name = rawName.trim();
        if (!name) return;
        const state = get();
        const safeStake = Number.isFinite(stake) && stake > 0 ? stake : 10;
        const snapshot = makeSnapshot(state, `Thêm ${name}`);
        const newPlayer: Player = {
          id: createId(),
          name,
          score: state.mode === 'monopoly' ? state.initialScore : 0,
          stake: safeStake,
          pendingDelta: 0,
          alive: true,
          role: 'Dân làng',
          note: '',
        };
        set({
          players: [...state.players, newPlayer],
          hostId: state.hostId ?? newPlayer.id,
          undoStack: pushUndo(state.undoStack, snapshot),
        });
      },

      removePlayerMidGame: (playerId) => {
        const state = get();
        const target = state.players.find((p) => p.id === playerId);
        if (!target) return;
        const snapshot = makeSnapshot(state, `Xóa ${target.name}`);

        if (state.mode === 'host') {
          const result = removePlayerFromHostMode(
            state.players,
            state.hostId,
            playerId
          );
          set({
            players: result.players,
            hostId: result.hostId,
            hostRoundRollbackStack: [],
            undoStack: pushUndo(state.undoStack, snapshot),
          });
        } else {
          set({
            players: state.players.filter((p) => p.id !== playerId),
            undoStack: pushUndo(state.undoStack, snapshot),
          });
        }
      },

      toggleSortByRank: () =>
        set((state) => ({ sortByRank: !state.sortByRank })),

      undo: () => {
        const state = get();
        if (state.undoStack.length === 0) return;
        const previous = state.undoStack[state.undoStack.length - 1];
        set({
          players: clonePlayers(previous.players),
          hostId: previous.hostId,
          roundCount: previous.roundCount,
          bankBalance: previous.bankBalance,
          rounds: cloneRounds(previous.rounds),
          hostRoundRollbackStack: [],
          undoStack: state.undoStack.slice(0, -1),
        });
      },

      endGameAndSaveHistory: () => {
        const state = get();
        const completed: CompletedSession = {
          id: createId(),
          mode: state.mode,
          endedAt: Date.now(),
          roundCount: state.roundCount,
          hostId: state.hostId,
          bankBalance:
            state.mode === 'monopoly' ? state.bankBalance : undefined,
          players: state.players.map((p) => ({
            id: p.id,
            name: p.name,
            score:
              state.mode === 'host' && p.id === state.hostId
                ? calculateHostScore(state.players, state.hostId)
                : p.score,
            isHost: state.mode === 'host' && p.id === state.hostId,
            role: p.role,
            alive: p.alive,
          })),
          rounds: cloneRounds(
            state.rounds.filter((r) => r.type === 'host-change')
          ),
        };

        const nextHistory = [completed, ...state.sessionHistory].slice(
          0,
          MAX_SESSION_HISTORY
        );

        set({
          hasActiveSession: false,
          lastCompletedSession: completed,
          sessionHistory: nextHistory,
          hostRoundRollbackStack: [],
          screen: 'summary',
        });
      },

      startNewGameSamePlayers: () => {
        const state = get();
        const initial = state.mode === 'monopoly' ? state.initialScore : 0;
        const resetPlayers = state.players.map((p) => ({
          ...p,
          score: initial,
          pendingDelta: 0,
          alive: true,
          note: '',
        }));
        set({
          players: resetPlayers,
          bankBalance: state.initialBankBalance,
          roundCount: 0,
          rounds: [],
          undoStack: [],
          hostRoundRollbackStack: [],
          hasActiveSession: true,
          screen: 'play',
        });
      },

      deleteCompletedSession: (sessionId) => {
        set((state) => ({
          sessionHistory: state.sessionHistory.filter((s) => s.id !== sessionId),
        }));
      },

      clearAllHistory: () => set({ sessionHistory: [] }),
    }),
    {
      name: 'so-tinh-diem-storage-v2',
      partialize: (state) => ({
        ownerName: state.ownerName,
        theme: state.theme,
        monopolyStepPresets: state.monopolyStepPresets,
        freeStepPresets: state.freeStepPresets,
        mode: state.mode,
        hasActiveSession: state.hasActiveSession,
        players: state.players,
        hostId: state.hostId,
        step: state.step,
        initialScore: state.initialScore,
        initialBankBalance: state.initialBankBalance,
        bankBalance: state.bankBalance,
        roundCount: state.roundCount,
        rounds: state.rounds,
        sortByRank: state.sortByRank,
        undoStack: state.undoStack,
        hostRoundRollbackStack: state.hostRoundRollbackStack,
        sessionHistory: state.sessionHistory,
      }),
    }
  )
);

export function selectHostScore(state: GameStoreState): number {
  return calculateHostScore(state.players, state.hostId);
}
