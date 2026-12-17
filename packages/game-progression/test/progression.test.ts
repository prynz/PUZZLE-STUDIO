import { describe, expect, it } from 'vitest';

import {
  ACHIEVEMENTS,
  REWARDS,
  newlyReached,
  nextMilestoneIndex,
  MAX_POINTS,
  PAGE_POINTS,
  bonusPoints,
  completionPoints,
  freeMisses,
  pointsFor,
  statsFrom,
  unlockedRewards,
  validChoice,
  type Completion,
} from '../src/index.ts';

const done = (puzzleId: string, pieces: number, over: Partial<Completion> = {}): Completion => ({
  puzzleId,
  pieces,
  shape: 'classic',
  sourceKind: 'sample',
  completedAt: 1,
  ...over,
});

describe('Pino points', () => {
  it('give 50 for finishing, up to 25 for little help and up to 25 for care – 100 at most', () => {
    expect(pointsFor({ pieces: 4, hints: 0, misses: 0 })).toBe(100);
    expect(pointsFor({ pieces: 4, hints: 1, misses: 0 })).toBe(90);
    expect(pointsFor({ pieces: 4, hints: 2, misses: 0 })).toBe(80);
    expect(pointsFor({ pieces: 4, hints: 0, misses: 1 })).toBe(100); // one free wrong try
    expect(pointsFor({ pieces: 4, hints: 0, misses: 3 })).toBe(90);
    expect(pointsFor({ pieces: 4, hints: 5, misses: 40 })).toBe(50); // finishing always counts most
  });

  it('allow more free wrong tries for bigger puzzles', () => {
    expect([4, 9, 12, 16, 20].map(freeMisses)).toEqual([1, 2, 3, 4, 5]);
    expect(pointsFor({ pieces: 20, hints: 0, misses: 5 })).toBe(MAX_POINTS);
  });

  it('convert older log rows (stars or nothing)', () => {
    expect(completionPoints(done('a', 4))).toBe(50);
    expect(completionPoints(done('a', 4, { stars: 2 }))).toBe(75);
    expect(completionPoints(done('a', 4, { stars: 3 }))).toBe(100);
    expect(completionPoints(done('a', 4, { points: 85, stars: 1 }))).toBe(85);
    expect(completionPoints(done('a', 4, { points: 140 }))).toBe(100); // never above 100
    expect(completionPoints(done('a', 4, { points: -3 }))).toBe(0);
  });
});

describe('statsFrom', () => {
  it('counts each puzzle once – replaying adds nothing, takes nothing', () => {
    const log = [done('a', 9), done('a', 9), done('b', 16), done('a', 9)];
    expect(statsFrom(log)).toMatchObject({ puzzles: 2, biggest: 16, points: 100, ownPhoto: false });
  });

  it('keeps the best points of a puzzle – "Nochmal puzzeln" can only add', () => {
    const log = [done('a', 4, { points: 60 }), done('a', 4, { points: 95 }), done('a', 4, { points: 70 })];
    expect(statsFrom(log).points).toBe(95);
  });

  it('uses the biggest completion of a puzzle and notices own photos and shapes', () => {
    const s = statsFrom([done('a', 9), done('a', 20), done('b', 4, { sourceKind: 'camera', shape: 'square' })]);
    expect(s).toMatchObject({ puzzles: 2, biggest: 20, points: 100, ownPhoto: true });
    expect([...s.shapes].sort()).toEqual(['classic', 'square']);
  });

  it('adds every bonus once (a full sticker page) on top of the puzzles', () => {
    const page = { id: 'page:garden', points: PAGE_POINTS, earnedAt: 1 };
    expect(statsFrom([done('a', 4, { points: 80 })], [page, page]).points).toBe(80 + PAGE_POINTS);
    expect(bonusPoints([page, { id: 'x', points: -5, earnedAt: 1 }, { id: 'y', points: 12.4, earnedAt: 1 }])).toBe(62);
    expect(bonusPoints([])).toBe(0);
  });

  it('is empty for an empty log', () => {
    expect(statsFrom([])).toMatchObject({ puzzles: 0, biggest: 0, points: 0, ownPhoto: false });
  });
});

describe('achievements', () => {
  it('have unique ids and unique rewards of every kind', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    expect(new Set(REWARDS.map((r) => r.id)).size).toBe(REWARDS.length);
    for (const kind of ['frame', 'sticker', 'background'] as const)
      expect(REWARDS.filter((r) => r.kind === kind).length).toBeGreaterThanOrEqual(3);
  });

  it('first puzzle unlocks the first milestone, then nothing new without progress', () => {
    const log = [done('a', 4)];
    expect(newlyReached(log, new Set()).map((a) => a.id)).toEqual(['first_puzzle']);
    expect(newlyReached(log, new Set(['first_puzzle']))).toEqual([]);
    const bonus = [{ id: 'big', points: 500, earnedAt: 1 }];
    expect(newlyReached(log, new Set(['first_puzzle']), bonus).map((a) => a.id)).toEqual(['pieces_100']);
  });

  it('a big own photo puzzle unlocks several at once, in display order', () => {
    const ids = newlyReached([done('a', 20, { sourceKind: 'library' })], new Set()).map((a) => a.id);
    expect(ids).toEqual(['first_puzzle', 'own_photo', 'pieces_25', 'pieces_64']); // 20 and 16 pieces
  });

  it('counting milestones: 3, 10 and 20 puzzles, 500 and 1000 points, both shapes', () => {
    const many = Array.from({ length: 20 }, (_, i) =>
      done(`p${i}`, 9, { shape: i % 2 ? 'square' : 'classic', points: 60 }),
    );
    const ids = newlyReached(many, new Set()).map((a) => a.id);
    for (const id of ['three_puzzles', 'ten_puzzles', 'both_shapes', 'pieces_100', 'stars_25', 'pieces_256'])
      expect(ids).toContain(id);
    expect(newlyReached(many.slice(0, 8), new Set()).map((a) => a.id)).not.toContain('pieces_100'); // 480 points
  });
});

describe('rewards', () => {
  const unlocked = new Set(['first_puzzle', 'pieces_64']);
  it('belong to unlocked achievements, filterable by kind', () => {
    expect(unlockedRewards(unlocked).map((r) => r.id)).toEqual(['frame_sun', 'background_meadow']);
    expect(unlockedRewards(unlocked, 'background').map((r) => r.id)).toEqual(['background_meadow']);
    expect(unlockedRewards(new Set())).toEqual([]);
  });

  it('a chosen reward must be unlocked and of the right kind', () => {
    expect(validChoice('background_meadow', unlocked, 'background')).toBe('background_meadow');
    expect(validChoice('background_sky', unlocked, 'background')).toBeNull();
    expect(validChoice('frame_sun', unlocked, 'background')).toBeNull();
    expect(validChoice(null, unlocked, 'frame')).toBeNull();
  });
});

describe('nextMilestoneIndex', () => {
  it('points at the first milestone not reached yet – also when later ones came first', () => {
    expect(nextMilestoneIndex(new Set())).toBe(0);
    expect(nextMilestoneIndex(new Set(['first_puzzle']))).toBe(1);
    expect(nextMilestoneIndex(new Set(['first_puzzle', 'own_photo']))).toBe(1);
  });

  it('reports a finished journey', () => {
    expect(nextMilestoneIndex(new Set(ACHIEVEMENTS.map((a) => a.id)))).toBe(ACHIEVEMENTS.length);
  });
});
