/** Pino hints per game (PO 2026-12-17): so the help is not used instead of puzzling. */
export const HINTS_PER_GAME = 2;
/** Pause between two hints. */
export const HINT_PAUSE_MS = 120_000;

export interface HintBudget {
  /** Hints still left in this game. */
  left: number;
  /** Milliseconds until the next hint may be given (0 = now, if any are left). */
  waitMs: number;
  /** A hint can be given right now. */
  ready: boolean;
}

/**
 * Automated screenshot runs (Maestro) solve puzzles with hints only; they open the app link
 * `puzzlestudio://?e2e=hints` once, which lifts the limit until the app is closed.
 * Children never see such a link – it only changes how often Pino helps.
 */
export const hintTestMode = { unlimited: false };

/** Hints left and the waiting time, from hints used and the time of the last one. Pure – tested. */
export function hintBudget(used: number, lastAt: number | null, now: number): HintBudget {
  if (hintTestMode.unlimited) return { left: HINTS_PER_GAME, waitMs: 0, ready: true };
  const left = Math.max(0, HINTS_PER_GAME - used);
  const waitMs = left > 0 && lastAt !== null ? Math.max(0, lastAt + HINT_PAUSE_MS - now) : 0;
  return { left, waitMs, ready: left > 0 && waitMs === 0 };
}

/**
 * Hints used per puzzle in this app session – leaving the puzzle and coming back does not
 * refill them; "Nochmal puzzeln" (a new game) does.
 */
const used = new Map<string, { count: number; lastAt: number | null }>();

export const hintMemory = {
  get: (puzzleId: string) => used.get(puzzleId) ?? { count: 0, lastAt: null },
  set: (puzzleId: string, v: { count: number; lastAt: number | null }) => {
    used.set(puzzleId, v);
  },
  clear: (puzzleId: string) => {
    used.delete(puzzleId);
  },
};
