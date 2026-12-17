import { WORLDS } from '@puzzle-studio/game-progression';
import { describe, expect, it } from 'vitest';

import {
  distanceToSlot,
  dropSticker,
  isPageFull,
  normalizeTurn,
  openSlots,
  ownedStickers,
  pulsingSlots,
  snapRadius,
  trayTurn,
  turnOnce,
  worldPage,
  WORLD_PAGES,
  type WorldPage,
} from '../src/index.ts';

const page = worldPage('garden') as WorldPage;
const slot = (id: string) => page.slots.find((s) => s.id === id)!;
const none = new Set<string>();

describe('pages', () => {
  it('has one slot per station of its world, unique ids, inside the page', () => {
    for (const p of WORLD_PAGES) {
      const world = WORLDS.find((w) => w.id === p.world)!;
      expect(p.slots.map((s) => s.sticker).sort()).toEqual(world.stations.map((s) => s.picture).sort());
      expect(new Set(p.slots.map((s) => s.id)).size).toBe(p.slots.length);
      for (const s of p.slots) {
        expect(s.x - s.size / 2).toBeGreaterThanOrEqual(0);
        expect(s.x + s.size / 2).toBeLessThanOrEqual(1);
        expect(s.y - (s.size / 2) * p.aspect).toBeGreaterThanOrEqual(0);
        expect(s.y + (s.size / 2) * p.aspect).toBeLessThanOrEqual(1);
      }
    }
  });

  it('silhouettes do not overlap, so every drop has one clear meaning', () => {
    for (const p of WORLD_PAGES)
      for (const a of p.slots)
        for (const b of p.slots)
          if (a !== b) expect(distanceToSlot(p, a, b)).toBeGreaterThanOrEqual((a.size + b.size) / 2);
  });

  it('owns the motifs of finished stations once, in journey order', () => {
    expect(ownedStickers(new Set())).toEqual([]);
    expect(ownedStickers(new Set(['garden-3', 'garden-1', 'nope']))).toEqual(['cow', 'ladybug']);
    expect(worldPage('nope')).toBeUndefined();
  });
});

describe('dropSticker', () => {
  const cow = slot('garden-cow');

  it('sticks on its own silhouette within the snap radius', () => {
    const r = dropSticker(page, none, 'cow', { x: cow.x + 0.05, y: cow.y }, 0, 'kid');
    expect(r).toEqual({ kind: 'stick', slot: cow });
  });

  it('is more forgiving for toddlers than for pros', () => {
    expect(snapRadius(cow, 'toddler')).toBeGreaterThan(snapRadius(cow, 'pro'));
    const at = { x: cow.x + snapRadius(cow, 'kid'), y: cow.y };
    expect(dropSticker(page, none, 'cow', at, 0, 'toddler').kind).toBe('stick');
    expect(dropSticker(page, none, 'cow', at, 0, 'pro').kind).not.toBe('stick');
  });

  it('wants the sticker upright before it sticks', () => {
    expect(dropSticker(page, none, 'cow', cow, 90, 'pro')).toEqual({ kind: 'turn', slot: cow });
    expect(dropSticker(page, none, 'cow', cow, 360, 'pro').kind).toBe('stick');
  });

  it('names a wrong silhouette under the sticker', () => {
    const hedgehog = slot('garden-hedgehog');
    expect(dropSticker(page, none, 'cow', hedgehog, 0, 'kid')).toEqual({ kind: 'wrong', slot: hedgehog });
  });

  it('misses on empty meadow and on filled silhouettes', () => {
    expect(dropSticker(page, none, 'cow', { x: 0.05, y: 0.05 }, 0, 'kid')).toEqual({ kind: 'miss' });
    expect(dropSticker(page, new Set([cow.id]), 'cow', cow, 0, 'kid')).toEqual({ kind: 'miss' });
    const hedgehog = slot('garden-hedgehog');
    expect(dropSticker(page, new Set([hedgehog.id]), 'cow', hedgehog, 0, 'kid')).toEqual({ kind: 'miss' });
  });

  it('picks the nearest silhouette when several fit (e.g. three hens)', () => {
    const hens: WorldPage = {
      id: 'test',
      world: 'test',
      aspect: 1,
      slots: [
        { id: 'a', sticker: 'hen', x: 0.3, y: 0.5, size: 0.4 },
        { id: 'b', sticker: 'hen', x: 0.5, y: 0.5, size: 0.4 },
        { id: 'c', sticker: 'cow', x: 0.7, y: 0.5, size: 0.4 },
        { id: 'd', sticker: 'cow', x: 0.62, y: 0.5, size: 0.4 },
      ],
    };
    expect(dropSticker(hens, none, 'hen', { x: 0.45, y: 0.5 }, 0, 'toddler')).toMatchObject({ slot: { id: 'b' } });
    expect(dropSticker(hens, none, 'hen', { x: 0.35, y: 0.5 }, 0, 'toddler')).toMatchObject({ slot: { id: 'a' } });
    expect(dropSticker(hens, none, 'ladybug', { x: 0.69, y: 0.5 }, 0, 'kid')).toMatchObject({
      kind: 'wrong',
      slot: { id: 'c' },
    });
    expect(dropSticker(hens, none, 'ladybug', { x: 0.6, y: 0.5 }, 0, 'kid')).toMatchObject({ slot: { id: 'd' } });
  });

  it('measures distance in page widths on a wide page', () => {
    expect(distanceToSlot(page, cow, { x: cow.x, y: cow.y + page.aspect * 0.1 })).toBeCloseTo(0.1);
  });
});

describe('page state', () => {
  it('pulses the open own silhouette except for pros', () => {
    expect(pulsingSlots(page, none, 'cow', 'toddler').map((s) => s.id)).toEqual(['garden-cow']);
    expect(pulsingSlots(page, new Set(['garden-cow']), 'cow', 'kid')).toEqual([]);
    expect(pulsingSlots(page, none, 'cow', 'pro')).toEqual([]);
  });

  it('is full once every silhouette is filled', () => {
    const all = new Set(page.slots.map((s) => s.id));
    expect(isPageFull(page, all)).toBe(true);
    all.delete('garden-cow');
    expect(isPageFull(page, all)).toBe(false);
    expect(openSlots(page, all).map((s) => s.id)).toEqual(['garden-cow']);
  });
});

describe('turning', () => {
  it('keeps toddler and kid stickers upright, turns pro stickers the same way every time', () => {
    expect(trayTurn('cow', 'toddler')).toBe(0);
    expect(trayTurn('cow', 'kid')).toBe(0);
    for (const s of page.slots) {
      const t = trayTurn(s.sticker, 'pro');
      expect([90, 180, 270]).toContain(t);
      expect(trayTurn(s.sticker, 'pro')).toBe(t);
    }
  });

  it('turns in quarter turns back to upright', () => {
    expect(turnOnce(0)).toBe(90);
    expect(turnOnce(270)).toBe(0);
    expect(normalizeTurn(-90)).toBe(270);
    expect(normalizeTurn(44)).toBe(0);
  });
});
