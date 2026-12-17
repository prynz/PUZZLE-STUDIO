/**
 * Sticking a sticker into a world page works like placing a puzzle piece (concept 3 §11.3): the
 * snap radius comes from the same play-help profile as the puzzle (assistFor), a sticker that
 * found its silhouette stays for good, a wrong silhouette sends it back with a word.
 */
import { assistFor, type AssistProfile } from '@puzzle-studio/puzzle-engine';

import type { Slot, StickerId, WorldPage } from './pages.ts';

/** A point on a page, as a fraction of its width and height (0…1). */
export interface PagePoint {
  x: number;
  y: number;
}

export type DropResult =
  /** Right silhouette, close enough (and upright for "pro"): the sticker sticks. */
  | { kind: 'stick'; slot: Slot }
  /** Right silhouette, but the sticker still lies turned (only profile "pro"). */
  | { kind: 'turn'; slot: Slot }
  /** Over an open silhouette of another sticker – Pino names the outline. */
  | { kind: 'wrong'; slot: Slot }
  /** Nowhere near a free silhouette: back to the tray, nothing happens. */
  | { kind: 'miss' };

/** Distance between a point and a slot centre, in page widths (pages are not square). */
export function distanceToSlot(page: WorldPage, slot: Slot, p: PagePoint): number {
  const dx = p.x - slot.x;
  const dy = (p.y - slot.y) / page.aspect;
  return Math.hypot(dx, dy);
}

/** Snap radius in page widths: the puzzle's snap tolerance applied to the sticker's side. */
export function snapRadius(slot: Slot, profile: AssistProfile): number {
  return assistFor(profile, 0).snapTolerance * slot.size;
}

/** Open silhouettes on the page. */
export function openSlots(page: WorldPage, filled: ReadonlySet<string>): Slot[] {
  return page.slots.filter((s) => !filled.has(s.id));
}

/**
 * Silhouettes that gently pulse while a sticker is lifted: the open slots of this sticker. For
 * "pro" nothing pulses – finding the outline is the game there.
 */
export function pulsingSlots(
  page: WorldPage,
  filled: ReadonlySet<string>,
  sticker: StickerId,
  profile: AssistProfile,
): Slot[] {
  if (profile === 'pro') return [];
  return openSlots(page, filled).filter((s) => s.sticker === sticker);
}

/** Turns are whole quarter turns; 0 = upright. */
export const normalizeTurn = (deg: number) => (((Math.round(deg / 90) * 90) % 360) + 360) % 360;

/**
 * Where a sticker is let go. Its own open silhouette wins when it is within the snap radius;
 * otherwise the nearest open silhouette under the sticker's centre (within half its side) is a
 * wrong one. `turn` is the sticker's current rotation in degrees.
 */
export function dropSticker(
  page: WorldPage,
  filled: ReadonlySet<string>,
  sticker: StickerId,
  at: PagePoint,
  turn: number,
  profile: AssistProfile,
): DropResult {
  const open = openSlots(page, filled);
  const own = open
    .filter((s) => s.sticker === sticker && distanceToSlot(page, s, at) <= snapRadius(s, profile))
    .sort((a, b) => distanceToSlot(page, a, at) - distanceToSlot(page, b, at))[0];
  if (own) return normalizeTurn(turn) === 0 ? { kind: 'stick', slot: own } : { kind: 'turn', slot: own };

  const other = open
    .filter((s) => s.sticker !== sticker && distanceToSlot(page, s, at) <= s.size / 2)
    .sort((a, b) => distanceToSlot(page, a, at) - distanceToSlot(page, b, at))[0];
  return other ? { kind: 'wrong', slot: other } : { kind: 'miss' };
}

/** All silhouettes filled – the page comes alive and gives its bonus once. */
export function isPageFull(page: WorldPage, filled: ReadonlySet<string>): boolean {
  return page.slots.every((s) => filled.has(s.id));
}

/** Small deterministic hash so a sticker always lies the same way in the tray. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * How a sticker lies in the tray: upright for "toddler" and "kid"; for "pro" turned by a quarter,
 * half or three quarter turn (always the same per sticker) – the child turns it by tapping.
 */
export function trayTurn(sticker: StickerId, profile: AssistProfile): number {
  if (profile !== 'pro') return 0;
  return 90 * (1 + (hash(sticker) % 3));
}

/** One tap on a lifted or lying sticker turns it a quarter turn clockwise. */
export const turnOnce = (turn: number) => normalizeTurn(turn + 90);
