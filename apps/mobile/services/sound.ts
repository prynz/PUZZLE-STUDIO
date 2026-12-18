import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import back from '@/assets/sounds/back.wav';
import full from '@/assets/sounds/full.wav';
import lift from '@/assets/sounds/lift.wav';
import pop from '@/assets/sounds/pop.wav';
import snap from '@/assets/sounds/snap.wav';
import stick from '@/assets/sounds/stick.wav';
import wrong from '@/assets/sounds/wrong.wav';

/** Short, soft UI sounds, synthesised by scripts/sounds/make-sounds.py (bundled, offline). */
export type SoundName = 'lift' | 'back' | 'stick' | 'wrong' | 'full' | 'pop' | 'snap';

const SOURCES: Record<SoundName, number> = { lift, back, stick, wrong, full, pop, snap };
const players: Partial<Record<SoundName, AudioPlayer>> = {};
let mode: Promise<void> | null = null;

/**
 * Plays one sound. Respects the phone's silent switch, mixes with other audio (never stops
 * the parents' music), never plays in the background and never records.
 * Sounds are decoration: if audio is unavailable the game simply stays silent.
 */
export function playSound(name: SoundName): void {
  try {
    mode ??= setAudioModeAsync({
      playsInSilentMode: false,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
      allowsRecording: false,
    }).catch(() => undefined); // no audio session: stay silent, play goes on
    const player = (players[name] ??= createAudioPlayer(SOURCES[name]));
    void player.seekTo(0).catch(() => undefined); // a fresh player is already at 0
    player.play();
  } catch {
    // audio module unavailable (e.g. muted web tab): sounds are optional decoration
  }
}
