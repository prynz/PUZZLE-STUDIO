import type { StickerSnapshot, StickerStore } from './types';

const copy = (s: StickerSnapshot): StickerSnapshot => ({
  stuck: Object.fromEntries(Object.entries(s.stuck).map(([k, v]) => [k, [...v]])),
  stamps: Object.fromEntries(Object.entries(s.stamps).map(([k, v]) => [k, v.map((x) => ({ ...x }))])),
});

/** In-memory store: tests and the web preview (like progress). */
export function createMemoryStickerStore(initial?: StickerSnapshot): StickerStore {
  let data: StickerSnapshot = copy(initial ?? { stuck: {}, stamps: {} });
  return {
    load: async () => copy(data),
    stick: async (pageId, slotId) => {
      const list = data.stuck[pageId] ?? [];
      if (!list.includes(slotId)) data.stuck[pageId] = [...list, slotId];
    },
    saveStamps: async (pageId, stamps) => {
      data.stamps[pageId] = stamps.map((s) => ({ ...s }));
    },
    clear: async () => {
      data = { stuck: {}, stamps: {} };
    },
  };
}
