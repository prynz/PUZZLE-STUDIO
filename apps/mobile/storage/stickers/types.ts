import type { Stamp } from '@puzzle-studio/sticker-book';

export interface StickerSnapshot {
  /** World page id → slot ids that hold their sticker (stuck for good). */
  stuck: Record<string, string[]>;
  /** Free page id → stamps in layer order (last = on top). */
  stamps: Record<string, Stamp[]>;
}

export interface StickerStore {
  load(): Promise<StickerSnapshot>;
  /** A sticker found its silhouette on a world page. */
  stick(pageId: string, slotId: string, sticker: string, at: { x: number; y: number }, placedAt: number): Promise<void>;
  /** Replaces all stamps of a free page (the page is small – at most MAX_STAMPS rows). */
  saveStamps(pageId: string, stamps: readonly Stamp[], placedAt: number): Promise<void>;
  /** Forgets the whole sticker book (parents: "delete all data"). */
  clear(): Promise<void>;
}
