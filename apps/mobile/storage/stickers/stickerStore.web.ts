import { createMemoryStickerStore } from './memoryStickerStore';
import type { StickerStore } from './types';

/** Web preview: like progress, the sticker book lives in memory for this session only. */
export function createPersistentStickerStore(): StickerStore {
  return createMemoryStickerStore();
}
