/** Grid sizing (docs/puzzle-engine/geometry.md §Grid-Berechnung). */

export const MIN_GRID = 2;
export const MAX_GRID = 16;

/**
 * Piece counts offered when creating a puzzle – small puzzles for 2–5-year-olds (concept 2,
 * docs/product/concept-v2-toddler.md). The actual count can differ slightly (aspect ratio).
 * PO 2026-12-17: the whole board must fit the screen at once – no playing in stages – so the
 * largest offer stays below the toddler "bites" size (25); the app also drops counts whose
 * pieces would get too small on the device. The engine itself still handles up to 16 × 16
 * (256-piece performance test).
 */
export const PIECE_PRESETS = [4, 6, 9, 12, 16, 20] as const;

export interface GridSize {
  rows: number;
  cols: number;
}

/** Weight of "piece count differs from the wish" vs. "pieces are not square". */
const COUNT_WEIGHT = 4;
/** Exact piece counts win while pieces are at most this far from square (1 : 1.45). */
const EXACT_MAX_ASPECT = Math.log(1.45);

/**
 * Best rows × cols for roughly `target` pieces on an image with aspect `w / h`.
 * The exact count wins if its pieces are at most 1 : 1.45 from square; otherwise every
 * candidate is scored by relative count deviation and by how far the piece aspect is
 * from square (log scale, so 2:1 and 1:2 weigh the same).
 */
export function chooseGrid(target: number, aspect: number): GridSize {
  if (!(target > 0) || !(aspect > 0)) throw new RangeError('target and aspect must be positive');
  // 1. Children pick "64 Teile" and should get 64 – if the pieces stay reasonably square.
  let exact: GridSize | null = null;
  let exactSkew = EXACT_MAX_ASPECT;
  for (let rows = MIN_GRID; rows <= MAX_GRID; rows++) {
    const cols = target / rows;
    if (!Number.isInteger(cols) || cols < MIN_GRID || cols > MAX_GRID) continue;
    const skew = Math.abs(Math.log((aspect * rows) / cols));
    if (skew <= exactSkew + 1e-12) {
      exactSkew = skew;
      exact = { rows, cols };
    }
  }
  if (exact) return exact;
  // 2. Otherwise the closest count with nicely shaped pieces.
  let best: GridSize = { rows: MIN_GRID, cols: MIN_GRID };
  let bestScore = Number.POSITIVE_INFINITY;
  for (let rows = MIN_GRID; rows <= MAX_GRID; rows++) {
    for (let cols = MIN_GRID; cols <= MAX_GRID; cols++) {
      const count = rows * cols;
      const pieceAspect = (aspect * rows) / cols;
      const score = (COUNT_WEIGHT * Math.abs(count - target)) / target + Math.abs(Math.log(pieceAspect));
      // strict "<" keeps the first (smallest rows, then cols) candidate on ties → deterministic
      if (score < bestScore - 1e-12) {
        bestScore = score;
        best = { rows, cols };
      }
    }
  }
  return best;
}

/** Validates a manual grid (2…16 per side). */
export function isValidGrid({ rows, cols }: GridSize): boolean {
  const ok = (n: number) => Number.isInteger(n) && n >= MIN_GRID && n <= MAX_GRID;
  return ok(rows) && ok(cols);
}
