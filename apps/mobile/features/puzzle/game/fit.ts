import { assistFor, type AssistProfile, type GridSize } from '@puzzle-studio/puzzle-engine';
import { touch } from '@puzzle-studio/ui';

import { playLayout } from './layout';

/** Screen height the play screen needs besides the play area (header and safe areas; no baskets up to 20 pieces). */
export const PLAY_CHROME = 150;

/**
 * True when a `grid` puzzle on a picture with aspect `w / h` fits the screen as a whole: the
 * full board is shown at once and every board cell stays at least a child touch target (56 dp)
 * in both directions. Pure – tested.
 */
export function fitsScreen(
  grid: GridSize,
  aspect: number,
  screen: { width: number; height: number },
  profile: AssistProfile,
): boolean {
  const pieces = grid.rows * grid.cols;
  const layout = playLayout(
    screen.width,
    Math.max(0, screen.height - PLAY_CHROME),
    profile,
    assistFor(profile, pieces),
  );
  const b = layout.board;
  const scale = Math.min(b.w / aspect, b.h);
  const boardW = scale * aspect;
  const boardH = scale;
  return boardW / grid.cols >= touch.child && boardH / grid.rows >= touch.child;
}
