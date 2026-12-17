/**
 * Pino points, achievements and rewards (docs/product/progression.md). Pure and deterministic.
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
  /** Pino points for this completion, 0…100 (see pointsFor). Since 2026-12-17. */
  points?: number;
  /** Stars of the short-lived star rule (2026-12-09 … 12-16) – only read to convert old rows. */
  stars?: 1 | 2 | 3;
}

/**
 * Pino points that do not come from a puzzle, e.g. a full sticker-book page. Each id counts once
 * (docs/product/progression.md).
 */
export interface Bonus {
  id: string;
  points: number;
  earnedAt: number;
}

/** A full sticker-book page (concept 3 §9/§11). */
export const PAGE_POINTS = 50;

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
  /**
   * Pino points: the best result of every puzzle added up (replaying only adds the improvement),
   * plus every bonus once.
   */
  points: number;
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

/** Most points for one puzzle. */
export const MAX_POINTS = 100;
/** For finishing – the biggest share: finishing is what counts (age 2–5). */
export const FINISH_POINTS = 50;
/** "Selbst gelegt" by hints used (at most 2 per game, see the play rules): 0 → 25, 1 → 15, 2 → 5. */
const HELP_POINTS = 25;
const HELP_STEP = 10;
/** "Ganz genau": full 25 up to a few free wrong tries, then 5 less for each further one. */
const CARE_POINTS = 25;
const CARE_STEP = 5;
/** Wrong tries that cost nothing: one per four pieces, at least one. */
export const freeMisses = (pieces: number) => Math.max(1, Math.floor(pieces / 4));

/**
 * Pino points for one finished puzzle, 0…100 (docs/product/progression.md): 50 for finishing,
 * up to 25 for doing it alone (few hints) and up to 25 for care (few wrong tries). Never for
 * speed; nothing is ever taken away – the best result of a puzzle counts.
 */
export function pointsFor(r: PlayResult): number {
  const help = Math.max(0, HELP_POINTS - r.hints * HELP_STEP);
  const extra = Math.max(0, r.misses - freeMisses(r.pieces));
  const care = Math.max(0, CARE_POINTS - extra * CARE_STEP);
  return Math.min(MAX_POINTS, FINISH_POINTS + help + care);
}

/** Points of a logged completion – older rows are converted (stars 1/2/3 → 50/75/100, none → 50). */
export function completionPoints(c: Completion): number {
  if (typeof c.points === 'number') return Math.max(0, Math.min(MAX_POINTS, Math.round(c.points)));
  if (c.stars) return FINISH_POINTS + (c.stars - 1) * 25;
  return FINISH_POINTS;
}

/**
 * Stats from the completion log and the bonuses. A puzzle counts once – with its biggest size and
 * its best points (replaying can only add, never take away); a bonus id counts once.
 */
export function statsFrom(log: readonly Completion[], bonuses: readonly Bonus[] = []): Stats {
  const best = new Map<string, { pieces: number; points: number; c: Completion }>();
  for (const c of log) {
    const prev = best.get(c.puzzleId);
    const points = completionPoints(c);
    if (!prev) best.set(c.puzzleId, { pieces: c.pieces, points, c });
    else
      best.set(c.puzzleId, {
        pieces: Math.max(prev.pieces, c.pieces),
        points: Math.max(prev.points, points),
        c: prev.c,
      });
  }
  const list = [...best.values()];
  return {
    puzzles: list.length,
    biggest: list.reduce((m, b) => Math.max(m, b.pieces), 0),
    points: list.reduce((s, b) => s + b.points, 0) + bonusPoints(bonuses),
    ownPhoto: list.some((b) => b.c.sourceKind !== 'sample'),
    shapes: new Set(log.map((c) => c.shape)),
  };
}

/** Bonus points, each id once (a stored duplicate never counts twice). */
export function bonusPoints(bonuses: readonly Bonus[]): number {
  const byId = new Map<string, number>();
  for (const b of bonuses) byId.set(b.id, Math.max(byId.get(b.id) ?? 0, Math.max(0, Math.round(b.points))));
  return [...byId.values()].reduce((s, p) => s + p, 0);
}

/**
 * The milestones in display order. Ids are stored – never rename them. Since 2026-12-17 puzzles
 * have at most 25 pieces (the whole board must fit the screen), so the former size milestones
 * keep their ids and rewards but ask for something reachable (labels in i18n `ach.*`).
 */
export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: 'first_puzzle', reward: { id: 'frame_sun', kind: 'frame' }, reached: (s) => s.puzzles >= 1 },
  { id: 'three_puzzles', reward: { id: 'sticker_wave', kind: 'sticker' }, reached: (s) => s.puzzles >= 3 },
  { id: 'own_photo', reward: { id: 'frame_rainbow', kind: 'frame' }, reached: (s) => s.ownPhoto },
  { id: 'pieces_25', reward: { id: 'sticker_star', kind: 'sticker' }, reached: (s) => s.biggest >= 20 },
  { id: 'both_shapes', reward: { id: 'sticker_heart', kind: 'sticker' }, reached: (s) => s.shapes.size >= 2 },
  { id: 'pieces_64', reward: { id: 'background_meadow', kind: 'background' }, reached: (s) => s.biggest >= 16 },
  { id: 'ten_puzzles', reward: { id: 'background_sky', kind: 'background' }, reached: (s) => s.puzzles >= 10 },
  { id: 'pieces_100', reward: { id: 'frame_gold', kind: 'frame' }, reached: (s) => s.points >= 500 },
  { id: 'stars_25', reward: { id: 'background_dream', kind: 'background' }, reached: (s) => s.points >= 1000 },
  { id: 'pieces_256', reward: { id: 'sticker_trophy', kind: 'sticker' }, reached: (s) => s.puzzles >= 20 },
];

export const REWARDS: readonly Reward[] = ACHIEVEMENTS.map((a) => a.reward);

/**
 * Achievements reached by the log that are not unlocked yet (in display order).
 * Unlocks are permanent: deleting puzzles never locks anything again.
 */
export function newlyReached(
  log: readonly Completion[],
  unlocked: ReadonlySet<string>,
  bonuses: readonly Bonus[] = [],
): Achievement[] {
  const stats = statsFrom(log, bonuses);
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
