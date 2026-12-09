/**
 * Stars, achievements and rewards (docs/product/progression.md). Pure and deterministic.
 *
 * Tone (product-concept.md): few, friendly milestones – no time limits, no streaks, no loss.
 * Everything is derived from an append-only log of completed puzzles, so replaying a puzzle
 * ("Nochmal puzzeln") never takes anything away.
 */

export type SourceKind = 'camera' | 'library' | 'sample';
export type PieceShapeKind = 'classic' | 'square';

/** One finished puzzle (one row per completion). */
export interface Completion {
  puzzleId: string;
  pieces: number;
  shape: PieceShapeKind;
  sourceKind: SourceKind;
  completedAt: number;
  /** Stars earned for this completion (see starsFor). Missing in logs from before 2026-12-09. */
  stars?: 1 | 2 | 3;
}

export type RewardKind = 'frame' | 'sticker' | 'background';

export interface Reward {
  id: string;
  kind: RewardKind;
}

export interface Stats {
  /** Distinct finished puzzles. */
  puzzles: number;
  /** Largest finished puzzle (pieces). */
  biggest: number;
  stars: number;
  ownPhoto: boolean;
  shapes: ReadonlySet<PieceShapeKind>;
}

export interface Achievement {
  id: string;
  reward: Reward;
  /** True when reached – depends only on the stats. */
  reached: (s: Stats) => boolean;
}

/** How a puzzle was solved – counted during play (never time). */
export interface PlayResult {
  pieces: number;
  /** Hints the child asked for (Pino's offers only count when accepted). */
  hints: number;
  /** Pieces let go on a wrong place. */
  misses: number;
}

/** Hints allowed for star 2: one per four pieces (at least one). */
export const hintsAllowed = (pieces: number) => Math.max(1, Math.floor(pieces / 4));
/** Wrong drops allowed for star 3: half the pieces (at least two). */
export const missesAllowed = (pieces: number) => Math.max(2, Math.ceil(pieces / 2));

/**
 * Stars for one finished puzzle (age 2–5, docs/product/progression.md):
 * ★ for every finished puzzle – finishing is what counts;
 * ★ "selbst gelegt" – only a little help from Pino (at most one hint per four pieces);
 * ★ "ganz genau" – few wrong tries (at most half as many as there are pieces).
 * Never for speed, nothing is ever taken away, and "Nochmal puzzeln" can earn the missing stars.
 */
export function starsFor(r: PlayResult): 1 | 2 | 3 {
  const byHelp = r.hints <= hintsAllowed(r.pieces) ? 1 : 0;
  const byCare = r.misses <= missesAllowed(r.pieces) ? 1 : 0;
  return (1 + byHelp + byCare) as 1 | 2 | 3;
}

/** Stars of a logged completion – old entries (before 2026-12-09) count with the former size rule. */
export function completionStars(c: Completion): 1 | 2 | 3 {
  if (c.stars) return c.stars;
  if (c.pieces <= 16) return 1;
  if (c.pieces <= 64) return 2;
  return 3;
}

/**
 * Stats from the completion log. A puzzle counts once – with its biggest size and its best
 * stars (replaying can only add, never take away).
 */
export function statsFrom(log: readonly Completion[]): Stats {
  const best = new Map<string, { pieces: number; stars: number; c: Completion }>();
  for (const c of log) {
    const prev = best.get(c.puzzleId);
    const stars = completionStars(c);
    if (!prev) best.set(c.puzzleId, { pieces: c.pieces, stars, c });
    else
      best.set(c.puzzleId, { pieces: Math.max(prev.pieces, c.pieces), stars: Math.max(prev.stars, stars), c: prev.c });
  }
  const list = [...best.values()];
  return {
    puzzles: list.length,
    biggest: list.reduce((m, b) => Math.max(m, b.pieces), 0),
    stars: list.reduce((s, b) => s + b.stars, 0),
    ownPhoto: list.some((b) => b.c.sourceKind !== 'sample'),
    shapes: new Set(log.map((c) => c.shape)),
  };
}

/** The milestones in display order. Ids are stored – never rename them. */
export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: 'first_puzzle', reward: { id: 'frame_sun', kind: 'frame' }, reached: (s) => s.puzzles >= 1 },
  { id: 'three_puzzles', reward: { id: 'sticker_wave', kind: 'sticker' }, reached: (s) => s.puzzles >= 3 },
  { id: 'own_photo', reward: { id: 'frame_rainbow', kind: 'frame' }, reached: (s) => s.ownPhoto },
  { id: 'pieces_25', reward: { id: 'sticker_star', kind: 'sticker' }, reached: (s) => s.biggest >= 25 },
  { id: 'both_shapes', reward: { id: 'sticker_heart', kind: 'sticker' }, reached: (s) => s.shapes.size >= 2 },
  { id: 'pieces_64', reward: { id: 'background_meadow', kind: 'background' }, reached: (s) => s.biggest >= 64 },
  { id: 'ten_puzzles', reward: { id: 'background_sky', kind: 'background' }, reached: (s) => s.puzzles >= 10 },
  { id: 'pieces_100', reward: { id: 'frame_gold', kind: 'frame' }, reached: (s) => s.biggest >= 100 },
  { id: 'stars_25', reward: { id: 'background_dream', kind: 'background' }, reached: (s) => s.stars >= 25 },
  { id: 'pieces_256', reward: { id: 'sticker_trophy', kind: 'sticker' }, reached: (s) => s.biggest >= 256 },
];

export const REWARDS: readonly Reward[] = ACHIEVEMENTS.map((a) => a.reward);

/**
 * Achievements reached by the log that are not unlocked yet (in display order).
 * Unlocks are permanent: deleting puzzles never locks anything again.
 */
export function newlyReached(log: readonly Completion[], unlocked: ReadonlySet<string>): Achievement[] {
  const stats = statsFrom(log);
  return ACHIEVEMENTS.filter((a) => !unlocked.has(a.id) && a.reached(stats));
}

/** Rewards that belong to unlocked achievements, optionally of one kind. */
export function unlockedRewards(unlocked: ReadonlySet<string>, kind?: RewardKind): Reward[] {
  return ACHIEVEMENTS.filter((a) => unlocked.has(a.id) && (!kind || a.reward.kind === kind)).map((a) => a.reward);
}

/** A chosen reward is only valid while it is unlocked – otherwise fall back to "none". */
export function validChoice(choice: string | null, unlocked: ReadonlySet<string>, kind: RewardKind): string | null {
  if (!choice) return null;
  return unlockedRewards(unlocked, kind).some((r) => r.id === choice) ? choice : null;
}

/**
 * The next milestone on Pino's journey (start screen): the first one in display order that is
 * not unlocked yet. Returns ACHIEVEMENTS.length when the journey is complete.
 */
export function nextMilestoneIndex(unlocked: ReadonlySet<string>): number {
  const i = ACHIEVEMENTS.findIndex((a) => !unlocked.has(a.id));
  return i === -1 ? ACHIEVEMENTS.length : i;
}
