/**
 * Pages of the sticker book (concept 3 §11, docs/product/sticker-book.md). Pure data: ids are
 * stored – never rename them.
 *
 * Coordinates are page-relative: `x` and `y` are the centre of a slot as a fraction of the page
 * width and height (0…1); `size` is the sticker's side as a fraction of the page WIDTH, so a slot
 * stays square on every screen.
 */
import { WORLDS } from '@puzzle-studio/game-progression';

/** A sticker is the motif of a journey station – its id is the station's picture id. */
export type StickerId = string;

/** A dashed silhouette on a world page that exactly one sticker fits. */
export interface Slot {
  id: string;
  sticker: StickerId;
  x: number;
  y: number;
  size: number;
}

export interface WorldPage {
  id: string;
  /** Journey world whose stickers belong on this page. */
  world: string;
  /** Page width / height (= the scene picture). */
  aspect: number;
  slots: readonly Slot[];
}

/** A free page: any owned sticker, as often as wanted (stamp principle). */
export interface FreePage {
  id: string;
  aspect: number;
}

/** Page width / height of the bundled scenes (4:3 paintings). */
export const PAGE_ASPECT = 4 / 3;

/**
 * Stage K3: the farm page of the garden world. One slot per station of the world, placed where
 * the scene has room (the scene is painted without these figures).
 */
export const WORLD_PAGES: readonly WorldPage[] = [
  {
    id: 'garden',
    world: 'garden',
    aspect: PAGE_ASPECT,
    slots: [
      { id: 'garden-cow', sticker: 'cow', x: 0.42, y: 0.6, size: 0.26 },
      { id: 'garden-butterfly', sticker: 'butterfly', x: 0.64, y: 0.24, size: 0.13 },
      { id: 'garden-ladybug', sticker: 'ladybug', x: 0.66, y: 0.86, size: 0.11 },
      { id: 'garden-hedgehog', sticker: 'hedgehog', x: 0.8, y: 0.62, size: 0.15 },
      { id: 'garden-squirrel', sticker: 'squirrel', x: 0.88, y: 0.3, size: 0.15 },
      { id: 'garden-fire-truck', sticker: 'fire-truck', x: 0.16, y: 0.8, size: 0.24 },
    ],
  },
];

export const FREE_PAGES: readonly FreePage[] = [{ id: 'free-meadow', aspect: PAGE_ASPECT }];

export function worldPage(id: string): WorldPage | undefined {
  return WORLD_PAGES.find((p) => p.id === id);
}

/**
 * Stickers the child owns: the motif of every finished journey station, in journey order and
 * without duplicates (stage K3 – later sources in concept 3 §11.2).
 */
export function ownedStickers(doneStations: ReadonlySet<string>): StickerId[] {
  const out: StickerId[] = [];
  for (const world of WORLDS)
    for (const s of world.stations) if (doneStations.has(s.id) && !out.includes(s.picture)) out.push(s.picture);
  return out;
}
