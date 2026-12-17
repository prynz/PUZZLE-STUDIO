import { PAGE_POINTS } from '@puzzle-studio/game-progression';
import {
  isPageFull,
  ownedStickers,
  type Slot,
  type Stamp,
  type StickerId,
  type WorldPage,
} from '@puzzle-studio/sticker-book';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { createPersistentStickerStore } from '@/storage/stickers/stickerStore';
import type { StickerSnapshot, StickerStore } from '@/storage/stickers/types';
import { useJourney } from '@/store/journey';
import { useProgress } from '@/store/progress';

/** Bonus id of a full world page (each page gives its points once). */
export const pageBonusId = (pageId: string) => `page:${pageId}`;

export interface StickResult {
  /** The page just became full. */
  full: boolean;
  /** Pino points earned right now (0 when the page was full before). */
  points: number;
}

interface StickerContextValue {
  ready: boolean;
  /** Stickers the child owns (motifs of finished journey stations). */
  owned: StickerId[];
  stuck: (pageId: string) => ReadonlySet<string>;
  stamps: (pageId: string) => readonly Stamp[];
  stick: (page: WorldPage, slot: Slot) => Promise<StickResult>;
  setStamps: (pageId: string, stamps: readonly Stamp[]) => Promise<void>;
  clearAll: () => Promise<void>;
}

const EMPTY_SET: ReadonlySet<string> = new Set();
const EMPTY_STAMPS: readonly Stamp[] = [];
const StickerContext = createContext<StickerContextValue | null>(null);

/** Sticker book state (concept 3 §11). Lives inside the progress and journey providers. */
export function StickerBookProvider({ children, store }: { children: ReactNode; store?: StickerStore }) {
  const [backend] = useState(() => store ?? createPersistentStickerStore());
  const { done } = useJourney();
  const { awardBonus } = useProgress();
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<StickerSnapshot>({ stuck: {}, stamps: {} });

  useEffect(() => {
    let alive = true;
    backend
      .load()
      .then((snap) => alive && setData(snap))
      .catch(() => undefined) // without a stored sticker book the pages simply start empty
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [backend]);

  const owned = useMemo(() => ownedStickers(done), [done]);
  const stuckSets = useMemo(
    () => new Map(Object.entries(data.stuck).map(([k, v]) => [k, new Set(v) as ReadonlySet<string>])),
    [data.stuck],
  );
  const stuck = useCallback((pageId: string) => stuckSets.get(pageId) ?? EMPTY_SET, [stuckSets]);
  const stamps = useCallback((pageId: string) => data.stamps[pageId] ?? EMPTY_STAMPS, [data.stamps]);

  const stick = useCallback(
    async (page: WorldPage, slot: Slot): Promise<StickResult> => {
      const before = stuckSets.get(page.id) ?? EMPTY_SET;
      const next = new Set(before).add(slot.id);
      await backend.stick(page.id, slot.id, slot.sticker, { x: slot.x, y: slot.y }, Date.now());
      setData((d) => ({ ...d, stuck: { ...d.stuck, [page.id]: [...next] } }));
      const full = !isPageFull(page, before) && isPageFull(page, next);
      const bonus = full ? await awardBonus(pageBonusId(page.id), PAGE_POINTS) : null;
      return { full, points: bonus?.points ?? 0 };
    },
    [backend, stuckSets, awardBonus],
  );

  const setStamps = useCallback(
    async (pageId: string, list: readonly Stamp[]) => {
      setData((d) => ({ ...d, stamps: { ...d.stamps, [pageId]: [...list] } }));
      await backend.saveStamps(pageId, list, Date.now());
    },
    [backend],
  );

  const clearAll = useCallback(async () => {
    await backend.clear();
    setData({ stuck: {}, stamps: {} });
  }, [backend]);

  const value = useMemo(
    () => ({ ready, owned, stuck, stamps, stick, setStamps, clearAll }),
    [ready, owned, stuck, stamps, stick, setStamps, clearAll],
  );
  return <StickerContext.Provider value={value}>{children}</StickerContext.Provider>;
}

export function useStickerBook(): StickerContextValue {
  const ctx = useContext(StickerContext);
  if (!ctx) throw new Error('useStickerBook must be used inside <StickerBookProvider>');
  return ctx;
}
