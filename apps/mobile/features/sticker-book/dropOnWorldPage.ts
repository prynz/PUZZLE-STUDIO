import { dropSticker, type PagePoint, type StickerId, type WorldPage } from '@puzzle-studio/sticker-book';
import type { FeedbackEvent } from '@/features/feedback/useFeedback';
import type { PlayProfile } from '@/store/settings';
import type { useStickerBook } from '@/store/stickers';

import { t } from '@/i18n';

import { stickerArt } from './art';
import type { DropOutcome } from './DragSticker';
import type { Say } from './PinoSays';

export interface WorldDrop {
  page: WorldPage;
  stuck: ReadonlySet<string>;
  id: StickerId;
  at: PagePoint;
  turn: number;
  profile: PlayProfile;
  width: number;
  book: Pick<ReturnType<typeof useStickerBook>, 'stick'>;
  setSay: (s: Say) => void;
  setBurst: (b: { x: number; y: number; size: number; seq: number }) => void;
  setAliveSeq: (f: (n: number) => number) => void;
  sound: (event: FeedbackEvent) => void;
}

/** The page's little fanfare waits until the sticking chime has faded. */
export const FULL_SOUND_DELAY_MS = 450;

/**
 * A sticker let go over the farm page: it sticks (with a sparkle; a full page comes alive and
 * pays its bonus once), asks to be turned first ("pro"), or Pino names the outline it was on.
 */
export function dropOnWorldPage(d: WorldDrop): DropOutcome {
  const r = dropSticker(d.page, d.stuck, d.id, d.at, d.turn, d.profile);
  if (r.kind === 'miss') return 'back';
  const name = t(stickerArt(r.slot.sticker)?.nameKey ?? 'stickers.something');
  if (r.kind === 'wrong') {
    d.setSay({ key: 'stickers.wrong', params: { name } });
    return 'wrong';
  }
  if (r.kind === 'turn') {
    d.setSay({ key: 'stickers.turnFirst' });
    return 'back';
  }
  const height = d.width / d.page.aspect;
  d.setBurst({ x: r.slot.x * d.width, y: r.slot.y * height, size: r.slot.size * d.width, seq: Date.now() });
  d.setSay({ key: 'stickers.stuck', params: { name } });
  void d.book
    .stick(d.page, r.slot)
    .then((res) => {
      if (!res.full) return;
      d.setAliveSeq((n) => n + 1);
      setTimeout(() => d.sound('full'), FULL_SOUND_DELAY_MS);
      d.setSay({ key: 'stickers.fullNow', params: { points: res.points } });
    })
    .catch(() => d.setSay({ key: 'stickers.saveFailed' }));
  return 'placed';
}
