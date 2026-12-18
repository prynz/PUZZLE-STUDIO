import { useCallback } from 'react';

import { playHaptic, type HapticName } from '@/services/haptics';
import { playSound, playVoice, type SoundName } from '@/services/sound';
import { useSettings } from '@/store/settings';

/** What just happened in play – each moment has a soft sound and maybe a gentle vibration. */
export type FeedbackEvent =
  | 'lift' // sticker or puzzle piece picked up
  | 'back' // let go where it does not belong – floats back
  | 'wrong' // sticker on another sticker's outline
  | 'stick' // sticker sticks in its outline
  | 'pop' // sticker stamped on the free page / puzzle piece put down
  | 'snap' // puzzle piece clicks into place
  | 'full' // sticker page full / puzzle finished
  | 'done';

const SOUND: Record<FeedbackEvent, SoundName> = {
  lift: 'lift',
  back: 'back',
  wrong: 'wrong',
  stick: 'stick',
  pop: 'pop',
  snap: 'snap',
  full: 'full',
  done: 'full',
};
const HAPTIC: Partial<Record<FeedbackEvent, HapticName>> = {
  lift: 'tick',
  stick: 'tap',
  snap: 'tap',
  full: 'success',
  done: 'success',
};

/** Plays the moment's sound and vibration – each only while the parents allow it. */
export function useFeedback(): (event: FeedbackEvent) => void {
  const { sounds, vibration } = useSettings().settings.parent;
  return useCallback(
    (event: FeedbackEvent) => {
      if (sounds) playSound(SOUND[event]);
      const haptic = HAPTIC[event];
      if (vibration && haptic) playHaptic(haptic);
    },
    [sounds, vibration],
  );
}

/** Speaks a short voice clip (a sticker's name) – part of "Töne", so the same parents' switch. */
export function useVoice(): (source: number) => void {
  const on = useSettings().settings.parent.sounds;
  return useCallback(
    (source: number) => {
      if (on) playVoice(source);
    },
    [on],
  );
}
