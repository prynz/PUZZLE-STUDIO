import { getDatabase } from '../database';
import type { StickerSnapshot, StickerStore } from './types';

interface PlacementRow {
  page_id: string;
  slot_id: string | null;
  stamp_id: string | null;
  sticker_id: string;
  x: number;
  y: number;
  rot: number;
  scale: number;
}

/** Native: sticker placements in SQLite (migration 7, docs/architecture/data-model.md). */
export function createPersistentStickerStore(): StickerStore {
  return {
    async load() {
      const db = await getDatabase();
      const rows = await db.getAllAsync<PlacementRow>(
        'SELECT page_id, slot_id, stamp_id, sticker_id, x, y, rot, scale FROM sticker_placement ORDER BY id',
      );
      const snap: StickerSnapshot = { stuck: {}, stamps: {} };
      for (const r of rows) {
        if (r.slot_id !== null) (snap.stuck[r.page_id] ??= []).push(r.slot_id);
        else if (r.stamp_id !== null)
          (snap.stamps[r.page_id] ??= []).push({
            id: r.stamp_id,
            sticker: r.sticker_id,
            x: r.x,
            y: r.y,
            rot: r.rot,
            scale: r.scale,
          });
      }
      return snap;
    },

    async stick(pageId, slotId, sticker, at, placedAt) {
      const db = await getDatabase();
      await db.runAsync(
        'INSERT OR IGNORE INTO sticker_placement (page_id, slot_id, sticker_id, x, y, placed_at) VALUES (?, ?, ?, ?, ?, ?)',
        pageId,
        slotId,
        sticker,
        at.x,
        at.y,
        placedAt,
      );
    },

    async saveStamps(pageId, stamps, placedAt) {
      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM sticker_placement WHERE page_id = ? AND slot_id IS NULL', pageId);
        for (const s of stamps)
          await db.runAsync(
            'INSERT INTO sticker_placement (page_id, stamp_id, sticker_id, x, y, rot, scale, placed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            pageId,
            s.id,
            s.sticker,
            s.x,
            s.y,
            s.rot,
            s.scale,
            placedAt,
          );
      });
    },

    async clear() {
      const db = await getDatabase();
      await db.runAsync('DELETE FROM sticker_placement');
    },
  };
}
