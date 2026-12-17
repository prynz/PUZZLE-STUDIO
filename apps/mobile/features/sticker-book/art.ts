import type { StickerId } from '@puzzle-studio/sticker-book';

import butterfly from '@/assets/stickers/butterfly.png';
import butterflyOutline from '@/assets/stickers/butterfly-outline.png';
import cow from '@/assets/stickers/cow.png';
import cowOutline from '@/assets/stickers/cow-outline.png';
import farm from '@/assets/stickers/farm.jpg';
import fireTruck from '@/assets/stickers/fire-truck.png';
import fireTruckOutline from '@/assets/stickers/fire-truck-outline.png';
import hedgehog from '@/assets/stickers/hedgehog.png';
import hedgehogOutline from '@/assets/stickers/hedgehog-outline.png';
import ladybug from '@/assets/stickers/ladybug.png';
import ladybugOutline from '@/assets/stickers/ladybug-outline.png';
import squirrel from '@/assets/stickers/squirrel.png';
import squirrelOutline from '@/assets/stickers/squirrel-outline.png';
import type { MessageKey } from '@/i18n';

export interface StickerArt {
  /** Cut-out sticker (square canvas, transparent around the white sticker edge). */
  art: number;
  /** Dashed silhouette on the same canvas – generated from the sticker (scripts/stickers). */
  outline: number;
  /** "die Kuh" – for Pino's sentences. */
  nameKey: MessageKey;
}

/** Sticker art (Artlist, 2026-12-17; originals in docs/design/sticker-art/). */
const ART: Record<string, StickerArt> = {
  cow: { art: cow, outline: cowOutline, nameKey: 'stickers.the.cow' },
  butterfly: { art: butterfly, outline: butterflyOutline, nameKey: 'stickers.the.butterfly' },
  ladybug: { art: ladybug, outline: ladybugOutline, nameKey: 'stickers.the.ladybug' },
  hedgehog: { art: hedgehog, outline: hedgehogOutline, nameKey: 'stickers.the.hedgehog' },
  squirrel: { art: squirrel, outline: squirrelOutline, nameKey: 'stickers.the.squirrel' },
  'fire-truck': { art: fireTruck, outline: fireTruckOutline, nameKey: 'stickers.the.fireTruck' },
};

export const stickerArt = (id: StickerId): StickerArt | undefined => ART[id];

/** Painted scenes of the world pages. */
export const SCENES: Record<string, number> = { garden: farm };
