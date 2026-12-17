import { useCallback } from 'react';

import { playSound, type SoundName } from '@/services/sound';
import { useSettings } from '@/store/settings';

/** Plays a soft sound unless the parents switched sounds off. */
export function useSound(): (name: SoundName) => void {
  const on = useSettings().settings.parent.sounds;
  return useCallback(
    (name: SoundName) => {
      if (on) playSound(name);
    },
    [on],
  );
}
