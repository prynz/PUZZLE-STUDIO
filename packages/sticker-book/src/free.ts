/**
 * Free pages (concept 3 §11.4): every owned sticker can be stuck as often as wanted (stamp
 * principle – nothing is ever "used up"), moved again, layered and taken off. From "kid" on
 * stickers can also be made bigger/smaller and turned with two fingers.
 */
import type { AssistProfile } from '@puzzle-studio/puzzle-engine';

import type { StickerId } from './pages.ts';
import type { PagePoint } from './stick.ts';

export interface Stamp {
  /** Unique on its page; the order of the list is the layering (last = on top). */
  id: string;
  sticker: StickerId;
  x: number;
  y: number;
  /** Degrees, 0…359. */
  rot: number;
  scale: number;
}

/** Enough to fill a page, few enough to stay calm and fast. */
export const MAX_STAMPS = 30;
export const MIN_SCALE = 0.6;
export const MAX_SCALE = 2;
/** Side of a free sticker at scale 1, as a fraction of the page width. */
export const STAMP_SIZE = 0.18;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const normalizeDeg = (deg: number) => ((Math.round(deg) % 360) + 360) % 360;

/** Two-finger scaling and turning – from "kid" on (about age 4); toddlers only drag. */
export const canTransform = (profile: AssistProfile) => profile !== 'toddler';

/** A free page is full when it holds MAX_STAMPS stickers. */
export const canAddStamp = (stamps: readonly Stamp[]) => stamps.length < MAX_STAMPS;

/** Keeps a stamp's centre on the page and its scale in range. */
export function fitStamp(s: Stamp): Stamp {
  return {
    ...s,
    x: clamp(s.x, 0, 1),
    y: clamp(s.y, 0, 1),
    rot: normalizeDeg(s.rot),
    scale: clamp(s.scale, MIN_SCALE, MAX_SCALE),
  };
}

/** Next free id on a page (ids are short and stable: s1, s2, …). */
export function nextStampId(stamps: readonly Stamp[]): string {
  const used = stamps.map((s) => Number(s.id.slice(1))).filter((n) => Number.isInteger(n));
  return `s${Math.max(0, ...used) + 1}`;
}

/** Sticks a new stamp on top. Returns the same list when the page is full. */
export function addStamp(stamps: readonly Stamp[], sticker: StickerId, at: PagePoint): Stamp[] {
  if (!canAddStamp(stamps)) return [...stamps];
  return [...stamps, fitStamp({ id: nextStampId(stamps), sticker, x: at.x, y: at.y, rot: 0, scale: 1 })];
}

/** Moves (and on "kid"/"pro" turns or scales) a stamp; it comes to the top. */
export function updateStamp(
  stamps: readonly Stamp[],
  id: string,
  change: Partial<Omit<Stamp, 'id' | 'sticker'>>,
): Stamp[] {
  const s = stamps.find((x) => x.id === id);
  if (!s) return [...stamps];
  return [...stamps.filter((x) => x.id !== id), fitStamp({ ...s, ...change })];
}

/** Takes a stamp off the page (the sticker stays in the tray – stamp principle). */
export function removeStamp(stamps: readonly Stamp[], id: string): Stamp[] {
  return stamps.filter((s) => s.id !== id);
}
