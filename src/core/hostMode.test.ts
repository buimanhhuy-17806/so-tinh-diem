import { describe, expect, it } from 'vitest';
import type { Player } from '../types/game';
import {
  calculateHostPendingDelta,
  calculateHostScore,
  commitHostRound,
  formatSignedScore,
  hasAnyNonZeroScore,
  previewHostScoreAfterRemoval,
  removePlayerFromHostMode,
  requiresDeleteConfirmation,
} from './hostMode';

describe('hostMode core business rules', () => {
  const samplePlayers: Player[] = [
    { id: 'host', name: 'Minh', score: 0, stake: 10, pendingDelta: 0 },
    { id: 'an', name: 'An', score: 50, stake: 10, pendingDelta: 0 },
    { id: 'binh', name: 'Bình', score: -70, stake: 20, pendingDelta: 0 },
  ];

  it('tính điểm Chủ bàn bằng tổng đối ứng các người chơi còn lại', () => {
    expect(calculateHostScore(samplePlayers, 'host')).toBe(20);
  });

  it('tính điểm tạm Chủ bàn trong ván theo mức riêng của từng người chơi', () => {
    const midRound: Player[] = [
      { id: 'host', name: 'Minh', score: 0, stake: 10, pendingDelta: 0 },
      { id: 'an', name: 'An', score: 50, stake: 10, pendingDelta: 10 },
      { id: 'binh', name: 'Bình', score: -70, stake: 20, pendingDelta: -20 },
    ];
    // An tạm +10, Bình tạm -20 => Chủ bàn tạm +10
    expect(calculateHostPendingDelta(midRound, 'host')).toBe(10);

    const committed = commitHostRound(midRound, 'host');
    expect(committed.find((p) => p.id === 'an')?.score).toBe(60);
    expect(committed.find((p) => p.id === 'binh')?.score).toBe(-90);
    expect(calculateHostScore(committed, 'host')).toBe(30);
    expect(committed.every((p) => p.pendingDelta === 0)).toBe(true);
  });

  it('yêu cầu popup xác nhận khi xóa người chơi có điểm khác 0, không yêu cầu khi bằng 0', () => {
    const players: Player[] = [
      { id: 'host', name: 'Minh', score: 0, stake: 10, pendingDelta: 0 },
      { id: 'an', name: 'An', score: 50, stake: 10, pendingDelta: 0 },
      { id: 'chi', name: 'Chi', score: 0, stake: 10, pendingDelta: 0 },
    ];
    expect(requiresDeleteConfirmation(players, 'host', 'an')).toBe(true);
    expect(requiresDeleteConfirmation(players, 'host', 'chi')).toBe(false);
    expect(requiresDeleteConfirmation(players, 'host', 'host')).toBe(true);
  });

  it('xóa An (+50) cập nhật điểm Chủ bàn từ +20 thành +70 (đúng ví dụ đặc tả)', () => {
    expect(previewHostScoreAfterRemoval(samplePlayers, 'host', 'an')).toBe(70);

    const after = removePlayerFromHostMode(samplePlayers, 'host', 'an');
    expect(after.players.map((p) => p.id)).toEqual(['host', 'binh']);
    expect(calculateHostScore(after.players, after.hostId)).toBe(70);
  });

  it('kiểm tra có điểm khác 0 khi quyết định xác nhận đổi Chủ bàn', () => {
    const zeroPlayers: Player[] = [
      { id: 'host', name: 'Minh', score: 0, stake: 10, pendingDelta: 0 },
      { id: 'an', name: 'An', score: 0, stake: 10, pendingDelta: 0 },
    ];
    expect(hasAnyNonZeroScore(zeroPlayers, 'host')).toBe(false);
    expect(hasAnyNonZeroScore(samplePlayers, 'host')).toBe(true);
  });

  it('định dạng điểm có dấu +/- rõ ràng', () => {
    expect(formatSignedScore(50)).toBe('+50');
    expect(formatSignedScore(-70)).toBe('-70');
    expect(formatSignedScore(0)).toBe('0');
    expect(formatSignedScore(-0)).toBe('0');
  });
});
