import type { Bonus, Completion } from '@puzzle-studio/game-progression';

export interface ProgressSnapshot {
  completions: Completion[];
  /** achievement id → unlocked at */
  unlocked: Record<string, number>;
  /** Pino points that do not come from a puzzle (a full sticker page). */
  bonuses: Bonus[];
}

export interface ProgressStore {
  load(): Promise<ProgressSnapshot>;
  /** Appends one completion and the given new unlocks atomically. */
  record(completion: Completion, newUnlocks: readonly string[]): Promise<void>;
  /** Stores a bonus (ignored when its id is already stored) and the given new unlocks. */
  addBonus(bonus: Bonus, newUnlocks: readonly string[]): Promise<void>;
  /** Forgets all Pino points and milestones (parents: "delete all data"). */
  clear(): Promise<void>;
}
