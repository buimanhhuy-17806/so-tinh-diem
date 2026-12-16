export type GameMode = 'host' | 'monopoly' | 'werewolf' | 'free';

export type Screen = 'home' | 'setup' | 'play' | 'summary' | 'history';

export type ThemeMode = 'light' | 'dark';

export interface Player {
  id: string;
  name: string;
  /** Tổng điểm tích lũy hiện tại */
  score: number;
  /** Mức điểm riêng của từng người chơi trong Chế độ Chủ bàn */
  stake: number;
  /** Điểm tạm của ván hiện tại trước khi bấm Chốt ván */
  pendingDelta: number;
  /** Dùng cho chế độ Ma sói */
  role?: string;
  alive?: boolean;
  note?: string;
}

export interface RoundRecordEntry {
  playerId: string;
  name: string;
  delta: number;
  totalAfter: number;
  isHost?: boolean;
}

export interface RoundRecord {
  id: string;
  roundNumber: number;
  type: 'round' | 'host-change';
  timestamp: number;
  hostId: string | null;
  hostName?: string;
  note?: string;
  entries: RoundRecordEntry[];
}

export interface CompletedSession {
  id: string;
  mode: GameMode;
  endedAt: number;
  roundCount: number;
  hostId: string | null;
  bankBalance?: number;
  players: Array<{
    id: string;
    name: string;
    score: number;
    isHost?: boolean;
    role?: string;
    alive?: boolean;
  }>;
  rounds: RoundRecord[];
}

export interface GameSnapshot {
  players: Player[];
  hostId: string | null;
  roundCount: number;
  bankBalance: number;
  rounds: RoundRecord[];
  lastActionLabel?: string;
}

/** Snapshot riêng cho cơ chế Rollback ván vừa chốt ở Chế độ Chủ bàn */
export interface HostRoundRollbackSnapshot {
  playersBeforeCommit: Player[];
  hostId: string | null;
  roundCountBeforeCommit: number;
  roundsBeforeCommit: RoundRecord[];
  committedRoundId: string;
}

export interface UpdateInfo {
  hasUpdate: boolean;
  latestVersion: string;
  apkUrl: string;
  releaseNotes?: string;
}

export const MODE_META: Record<
  GameMode,
  {
    title: string;
    subtitle: string;
    defaultInitialScore: number;
  }
> = {
  host: {
    title: 'Chủ bàn',
    subtitle: 'Đối chiếu 1-nhiều',
    defaultInitialScore: 0,
  },
  monopoly: {
    title: 'Cờ tỷ phú',
    subtitle: 'Tài sản & Ngân hàng',
    defaultInitialScore: 1500,
  },
  werewolf: {
    title: 'Ma sói',
    subtitle: 'Thông tin vai trò & Sống/chết',
    defaultInitialScore: 0,
  },
  free: {
    title: 'Tự do',
    subtitle: 'Bảng điểm linh hoạt',
    defaultInitialScore: 0,
  },
};

export const WEREWOLF_ROLES = [
  'Dân làng',
  'Ma sói',
  'Tiên tri',
  'Bảo vệ',
  'Phù thủy',
  'Thợ săn',
  'Thần tình yêu',
  'Già làng',
];
