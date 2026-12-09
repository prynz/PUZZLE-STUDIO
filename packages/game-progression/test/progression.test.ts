import { describe, expect, it } from 'vitest';

import {
  ACHIEVEMENTS,
  REWARDS,
  newlyReached,
  nextMilestoneIndex,
  completionStars,
  hintsAllowed,
  missesAllowed,
  starsFor,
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

describe('stars', () => {
  it('give one star for every finished puzzle, plus one for little help and one for care', () => {
    expect(starsFor({ pieces: 4, hints: 0, misses: 0 })).toBe(3);
    expect(starsFor({ pieces: 4, hints: 1, misses: 2 })).toBe(3); // a little help is fine
    expect(starsFor({ pieces: 4, hints: 2, misses: 0 })).toBe(2); // much help
    expect(starsFor({ pieces: 4, hints: 0, misses: 3 })).toBe(2); // many wrong tries
    expect(starsFor({ pieces: 4, hints: 4, misses: 9 })).toBe(1); // finished is always a star
  });

  it('scale help and tries with the puzzle size', () => {
    expect([4, 9, 12, 16, 25].map(hintsAllowed)).toEqual([1, 2, 3, 4, 6]);
    expect([4, 9, 12, 16, 25].map(missesAllowed)).toEqual([2, 5, 6, 8, 13]);
    expect(starsFor({ pieces: 25, hints: 6, misses: 13 })).toBe(3);
  });

  it('keep old log entries (without stars) with the former size rule', () => {
    expect(completionStars(done('a', 4))).toBe(1);
    expect(completionStars(done('a', 36))).toBe(2);
    expect(completionStars(done('a', 4, { stars: 3 }))).toBe(3);
  });
});

describe('statsFrom', () => {
  it('counts each puzzle once – replaying adds nothing, takes nothing', () => {
    const log = [done('a', 9), done('a', 9), done('b', 36), done('a', 9)];
    expect(statsFrom(log)).toMatchObject({ puzzles: 2, biggest: 36, stars: 3, ownPhoto: false });
  });

  it('keeps the best stars of a puzzle – "Nochmal puzzeln" can earn the missing ones', () => {
    const log = [done('a', 4, { stars: 1 }), done('a', 4, { stars: 3 }), done('a', 4, { stars: 2 })];
    expect(statsFrom(log).stars).toBe(3);
  });

  it('uses the biggest completion of a puzzle and notices own photos and shapes', () => {
    const s = statsFrom([done('a', 9), done('a', 100), done('b', 4, { sourceKind: 'camera', shape: 'square' })]);
    expect(s).toMatchObject({ puzzles: 2, biggest: 100, stars: 4, ownPhoto: true });
    expect([...s.shapes].sort()).toEqual(['classic', 'square']);
  });

  it('is empty for an empty log', () => {
    expect(statsFrom([])).toMatchObject({ puzzles: 0, biggest: 0, stars: 0, ownPhoto: false });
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
  });

  it('a big own photo puzzle unlocks several at once, in display order', () => {
    const ids = newlyReached([done('a', 100, { sourceKind: 'library' })], new Set()).map((a) => a.id);
    expect(ids).toEqual(['first_puzzle', 'own_photo', 'pieces_25', 'pieces_64', 'pieces_100']);
  });

  it('counting milestones: 3 and 10 puzzles, 25 stars, both shapes, 256 pieces', () => {
    const many = Array.from({ length: 10 }, (_, i) => done(`p${i}`, 100, { shape: i % 2 ? 'square' : 'classic' }));
    const ids = newlyReached([...many, done('big', 256)], new Set()).map((a) => a.id);
    for (const id of ['three_puzzles', 'ten_puzzles', 'both_shapes', 'stars_25', 'pieces_256'])
      expect(ids).toContain(id);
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
