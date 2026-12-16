import type { Player } from '../types/game';

/**
 * Chuẩn hóa -0 thành 0 để hiển thị và so sánh sạch sẽ.
 */
export function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

/**
 * Công thức bắt buộc Chế độ Chủ bàn:
 * Điểm Chủ bàn = -sum(Điểm các người chơi còn lại)
 */
export function calculateHostScore(players: Player[], hostId: string | null): number {
  if (!hostId) return 0;
  const sumOthers = players.reduce((acc, player) => {
    if (player.id === hostId) return acc;
    return acc + player.score;
  }, 0);
  return normalizeZero(-sumOthers);
}

/**
 * Tính điểm tạm của Chủ bàn trong ván hiện tại trước khi bấm Chốt ván:
 * Điểm tạm Chủ bàn = -sum(Điểm tạm các người chơi còn lại)
 */
export function calculateHostPendingDelta(
  players: Player[],
  hostId: string | null
): number {
  if (!hostId) return 0;
  const sumOthers = players.reduce((acc, player) => {
    if (player.id === hostId) return acc;
    return acc + (player.pendingDelta || 0);
  }, 0);
  return normalizeZero(-sumOthers);
}

/**
 * Lấy điểm tổng hiển thị của một người chơi bất kỳ trong Chế độ Chủ bàn.
 */
export function getEffectiveScore(
  players: Player[],
  hostId: string | null,
  playerId: string
): number {
  if (playerId === hostId) {
    return calculateHostScore(players, hostId);
  }
  const found = players.find((p) => p.id === playerId);
  return found ? normalizeZero(found.score) : 0;
}

/**
 * Kiểm tra xem bàn Chủ bàn có đang chứa điểm (tổng hoặc điểm tạm) khác 0 không.
 * Dùng để quyết định có bật popup xác nhận + lưu lịch sử khi đổi Chủ bàn hay không.
 */
export function hasAnyNonZeroScore(players: Player[], hostId: string | null): boolean {
  if (calculateHostScore(players, hostId) !== 0) return true;
  return players.some(
    (p) => p.score !== 0 || (p.pendingDelta ?? 0) !== 0
  );
}

/**
 * Kiểm tra xem xóa người chơi có bắt buộc bật popup xác nhận hay không.
 * Quy tắc: Người chơi có điểm tổng hoặc điểm tạm khác 0 luôn phải bật popup xác nhận.
 */
export function requiresDeleteConfirmation(
  players: Player[],
  hostId: string | null,
  playerId: string
): boolean {
  const effective = getEffectiveScore(players, hostId, playerId);
  if (effective !== 0) return true;
  const found = players.find((p) => p.id === playerId);
  return (found?.pendingDelta ?? 0) !== 0;
}

/**
 * Dự đoán điểm của Chủ bàn sau khi xóa một người chơi (dùng để hiển thị trong popup xác nhận).
 */
export function previewHostScoreAfterRemoval(
  players: Player[],
  hostId: string | null,
  playerIdToRemove: string
): number {
  const remaining = players.filter((p) => p.id !== playerIdToRemove);
  const nextHostId =
    hostId === playerIdToRemove ? (remaining[0]?.id ?? null) : hostId;
  return calculateHostScore(remaining, nextHostId);
}

/**
 * Xóa người chơi khỏi bàn và tự động cập nhật lại Chủ bàn nếu cần.
 */
export function removePlayerFromHostMode(
  players: Player[],
  hostId: string | null,
  playerIdToRemove: string
): { players: Player[]; hostId: string | null } {
  const remaining = players.filter((p) => p.id !== playerIdToRemove);
  const nextHostId =
    hostId === playerIdToRemove ? (remaining[0]?.id ?? null) : hostId;
  return {
    players: remaining,
    hostId: nextHostId,
  };
}

/**
 * Chốt ván hiện tại ở Chế độ Chủ bàn:
 * Cộng dồn pendingDelta vào score của từng người chơi và đưa pendingDelta về 0.
 */
export function commitHostRound(
  players: Player[],
  hostId: string | null
): Player[] {
  return players.map((p) => {
    if (p.id === hostId) {
      return { ...p, score: 0, pendingDelta: 0 };
    }
    return {
      ...p,
      score: normalizeZero(p.score + (p.pendingDelta || 0)),
      pendingDelta: 0,
    };
  });
}

/**
 * Format điểm số có dấu +/- rõ ràng cho giao diện.
 */
export function formatSignedScore(score: number): string {
  const normalized = normalizeZero(score);
  if (normalized > 0) return `+${normalized.toLocaleString('vi-VN')}`;
  if (normalized < 0) return normalized.toLocaleString('vi-VN');
  return '0';
}
