import { beforeEach, describe, expect, it } from 'vitest';
import { calculateHostScore } from '../core/hostMode';
import { useGameStore } from './useGameStore';

describe('useGameStore — Chủ bàn, Rollback ván, Đổi Chủ bàn, Xóa & Lịch sử', () => {
  beforeEach(() => {
    useGameStore.setState({
      ownerName: 'Minh',
      screen: 'play',
      mode: 'host',
      hasActiveSession: true,
      players: [
        { id: 'host', name: 'Minh', score: 0, stake: 10, pendingDelta: 0 },
        { id: 'an', name: 'An', score: 50, stake: 10, pendingDelta: 0 },
        { id: 'binh', name: 'Bình', score: -70, stake: 20, pendingDelta: 0 },
      ],
      hostId: 'host',
      roundCount: 2,
      rounds: [],
      undoStack: [],
      hostRoundRollbackStack: [],
      sessionHistory: [],
      lastCompletedSession: null,
    });
  });

  it('xóa An (+50) cập nhật Chủ bàn thành +70, sau đó Undo khôi phục An (+50) và Chủ bàn (+20)', () => {
    const store = useGameStore.getState();
    expect(calculateHostScore(store.players, store.hostId)).toBe(20);

    store.removePlayerMidGame('an');
    const afterDelete = useGameStore.getState();
    expect(afterDelete.players.map((p) => p.id)).toEqual(['host', 'binh']);
    expect(calculateHostScore(afterDelete.players, afterDelete.hostId)).toBe(70);

    afterDelete.undo();
    const afterUndo = useGameStore.getState();
    expect(afterUndo.players.map((p) => p.id)).toEqual(['host', 'an', 'binh']);
    expect(afterUndo.players.find((p) => p.id === 'an')?.score).toBe(50);
    expect(calculateHostScore(afterUndo.players, afterUndo.hostId)).toBe(20);
  });

  it('chốt ván cộng dồn theo mức riêng của từng người và Rollback khôi phục nguyên trạng điểm tạm ván đó', () => {
    const store = useGameStore.getState();
    // An mức 10 thắng (+10), Bình mức 20 thua (-20)
    store.adjustPendingDelta('an', 10);
    store.adjustPendingDelta('binh', -20);

    // Chốt ván
    useGameStore.getState().commitCurrentRound();
    let current = useGameStore.getState();
    expect(current.roundCount).toBe(3);
    expect(current.rounds.length).toBe(1);
    expect(current.players.find((p) => p.id === 'an')?.score).toBe(60);
    expect(current.players.find((p) => p.id === 'binh')?.score).toBe(-90);
    expect(calculateHostScore(current.players, current.hostId)).toBe(30);
    expect(current.hostRoundRollbackStack.length).toBe(1);

    // Chốt thêm ván nữa để test rollback nhiều ván liên tiếp
    current.adjustPendingDelta('an', 10);
    useGameStore.getState().commitCurrentRound();
    current = useGameStore.getState();
    expect(current.roundCount).toBe(4);
    expect(current.players.find((p) => p.id === 'an')?.score).toBe(70);
    expect(current.hostRoundRollbackStack.length).toBe(2);

    // Rollback ván 4 -> quay về ván 3 và xóa trắng điểm tạm về 0
    current.rollbackLastHostRound();
    current = useGameStore.getState();
    expect(current.roundCount).toBe(3);
    expect(current.players.find((p) => p.id === 'an')?.score).toBe(60);
    expect(current.players.find((p) => p.id === 'an')?.pendingDelta).toBe(0);

    // Rollback tiếp ván 3 -> quay về ván 2 và xóa trắng toàn bộ điểm tạm về 0
    current.rollbackLastHostRound();
    current = useGameStore.getState();
    expect(current.roundCount).toBe(2);
    expect(current.rounds.length).toBe(0);
    expect(current.players.find((p) => p.id === 'an')?.score).toBe(50);
    expect(current.players.find((p) => p.id === 'an')?.pendingDelta).toBe(0);
    expect(current.players.find((p) => p.id === 'binh')?.score).toBe(-70);
    expect(current.players.find((p) => p.id === 'binh')?.pendingDelta).toBe(0);
    expect(calculateHostScore(current.players, current.hostId)).toBe(20);
  });

  it('đổi Chủ bàn khi bàn đang có điểm sẽ lưu đợt cũ vào lịch sử và reset điểm tất cả về 0', () => {
    useGameStore.getState().changeHostMidGame('an');
    const current = useGameStore.getState();
    expect(current.hostId).toBe('an');
    expect(current.rounds.length).toBe(1);
    expect(current.rounds[0].type).toBe('host-change');
    expect(current.players.every((p) => p.score === 0 && p.pendingDelta === 0)).toBe(true);
    // Mức riêng của từng người vẫn giữ nguyên
    expect(current.players.find((p) => p.id === 'binh')?.stake).toBe(20);
  });

  it('kết thúc trò chơi lưu vào sessionHistory và chỉ giữ mốc đổi Chủ bàn, lịch sử trong trận tối đa 10 ván', () => {
    for (let i = 0; i < 12; i++) {
      useGameStore.getState().adjustPendingDelta('an', 10);
      useGameStore.getState().commitCurrentRound();
    }
    const midGame = useGameStore.getState();
    const roundEntries = midGame.rounds.filter((r) => r.type === 'round');
    expect(roundEntries.length).toBe(10);

    // Đổi Chủ bàn -> tạo 1 mốc host-change
    midGame.changeHostMidGame('an');
    useGameStore.getState().endGameAndSaveHistory();

    const current = useGameStore.getState();
    expect(current.screen).toBe('summary');
    expect(current.hasActiveSession).toBe(false);
    expect(current.sessionHistory.length).toBe(1);
    expect(current.sessionHistory[0].rounds.every((r) => r.type === 'host-change')).toBe(true);
    expect(current.sessionHistory[0].rounds.length).toBe(1);
  });
});
