import balloon from '@/assets/samples/balloon.jpg';
import butterfly from '@/assets/samples/butterfly.jpg';
import cow from '@/assets/samples/cow.jpg';
import fireTruck from '@/assets/samples/fire-truck.jpg';
import hedgehog from '@/assets/samples/hedgehog.jpg';
import ladybug from '@/assets/samples/ladybug.jpg';
import owl from '@/assets/samples/owl.jpg';
import reef from '@/assets/samples/reef.jpg';
import squirrel from '@/assets/samples/squirrel.jpg';
import whale from '@/assets/samples/whale.jpg';
import type { MessageKey } from '@/i18n';

/**
 * Bundled puzzle pictures (made for Puzzle Studio with the Artlist style kit "Puzzle Studio – Pino",
 * no third-party content; originals in the PO's Artlist folder "Puzzle-Bilder – ohne Pino").
 * 1200 × 900 (4:3), plain pictures without puzzle lines – the app cuts them itself.
 */
export const SAMPLES: readonly { id: string; module: number; labelKey: MessageKey }[] = [
  { id: 'cow', module: cow, labelKey: 'samples.cow' },
  { id: 'butterfly', module: butterfly, labelKey: 'samples.butterfly' },
  { id: 'ladybug', module: ladybug, labelKey: 'samples.ladybug' },
  { id: 'hedgehog', module: hedgehog, labelKey: 'samples.hedgehog' },
  { id: 'squirrel', module: squirrel, labelKey: 'samples.squirrel' },
  { id: 'fire-truck', module: fireTruck, labelKey: 'samples.fireTruck' },
  { id: 'balloon', module: balloon, labelKey: 'samples.balloon' },
  { id: 'whale', module: whale, labelKey: 'samples.whale' },
  { id: 'reef', module: reef, labelKey: 'samples.reef' },
  { id: 'owl', module: owl, labelKey: 'samples.owl' },
];
