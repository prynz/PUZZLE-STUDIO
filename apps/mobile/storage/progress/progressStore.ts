import type { Completion, PieceShapeKind, SourceKind } from '@puzzle-studio/game-progression';

import { getDatabase } from '../database';
import type { ProgressStore } from './types';

interface CompletionRow {
  puzzle_id: string;
  pieces: number;
  shape: PieceShapeKind;
  source_kind: SourceKind;
  completed_at: number;
  stars: number | null;
  points: number | null;
}

/** Native: completion log, bonuses and achievement unlocks in SQLite (migrations 4–7). */
export function createPersistentProgressStore(): ProgressStore {
  return {
    async load() {
      const db = await getDatabase();
      const rows = await db.getAllAsync<CompletionRow>(
        'SELECT puzzle_id, pieces, shape, source_kind, completed_at, stars, points FROM completion ORDER BY id',
      );
      const unlocks = await db.getAllAsync<{ achievement_id: string; unlocked_at: number }>(
        'SELECT achievement_id, unlocked_at FROM achievement_unlock',
      );
      const completions: Completion[] = rows.map((r) => ({
        puzzleId: r.puzzle_id,
        pieces: r.pieces,
        shape: r.shape,
        sourceKind: r.source_kind,
        completedAt: r.completed_at,
        ...(r.stars === 1 || r.stars === 2 || r.stars === 3 ? { stars: r.stars } : {}),
        ...(typeof r.points === 'number' ? { points: r.points } : {}),
      }));
      const bonuses = await db.getAllAsync<{ id: string; points: number; earned_at: number }>(
        'SELECT id, points, earned_at FROM bonus_points',
      );
      return {
        completions,
        unlocked: Object.fromEntries(unlocks.map((u) => [u.achievement_id, u.unlocked_at])),
        bonuses: bonuses.map((b) => ({ id: b.id, points: b.points, earnedAt: b.earned_at })),
      };
    },

    async clear() {
      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM completion');
        await db.runAsync('DELETE FROM achievement_unlock');
        await db.runAsync('DELETE FROM bonus_points');
      });
    },

    async addBonus(b, newUnlocks) {
      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          'INSERT OR IGNORE INTO bonus_points (id, points, earned_at) VALUES (?, ?, ?)',
          b.id,
          b.points,
          b.earnedAt,
        );
        for (const id of newUnlocks)
          await db.runAsync(
            'INSERT OR IGNORE INTO achievement_unlock (achievement_id, unlocked_at) VALUES (?, ?)',
            id,
            b.earnedAt,
          );
      });
    },

    async record(c, newUnlocks) {
      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          'INSERT INTO completion (puzzle_id, pieces, shape, source_kind, completed_at, points) VALUES (?, ?, ?, ?, ?, ?)',
          c.puzzleId,
          c.pieces,
          c.shape,
          c.sourceKind,
          c.completedAt,
          c.points ?? null,
        );
        for (const id of newUnlocks)
          await db.runAsync(
            'INSERT OR IGNORE INTO achievement_unlock (achievement_id, unlocked_at) VALUES (?, ?)',
            id,
            c.completedAt,
          );
      });
    },
  };
}
