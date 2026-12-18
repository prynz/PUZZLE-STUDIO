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

let voice: AudioPlayer | null = null;

/** Shared audio session: silent switch wins, mixes with other audio, no background, no recording. */
function ensureMode(): void {
  mode ??= setAudioModeAsync({
    playsInSilentMode: false,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
    allowsRecording: false,
  }).catch(() => undefined); // no audio session: stay silent, play goes on
}

/**
 * Plays one sound. Respects the phone's silent switch, mixes with other audio (never stops
 * the parents' music), never plays in the background and never records.
 * Sounds are decoration: if audio is unavailable the game simply stays silent.
 */
export function playSound(name: SoundName): void {
  try {
    ensureMode();
    const player = (players[name] ??= createAudioPlayer(SOURCES[name]));
    void player.seekTo(0).catch(() => undefined); // a fresh player is already at 0
    player.play();
  } catch {
    // audio module unavailable (e.g. muted web tab): sounds are optional decoration
  }
}

/**
 * Speaks a short bundled voice clip (a sticker's name). A new clip replaces the one still
 * talking, so quick taps never pile up.
 */
export function playVoice(source: number): void {
  try {
    ensureMode();
    if (voice) voice.replace(source);
    else voice = createAudioPlayer(source);
    void voice.seekTo(0).catch(() => undefined);
    voice.play();
  } catch {
    // audio module unavailable: the sticker simply stays quiet
  }
}
