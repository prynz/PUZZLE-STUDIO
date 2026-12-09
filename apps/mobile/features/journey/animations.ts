import butterfly from '@/assets/animations/butterfly.mp4';
import cow from '@/assets/animations/cow.mp4';

/**
 * Short animated versions of the journey pictures (Artlist, 5 s, no sound, 960 px H.264).
 * They start exactly with the still picture, so the finished puzzle "comes alive" seamlessly.
 * More pictures follow step by step (PO, 2026-12-09).
 */
const ANIMATIONS: Readonly<Record<string, number>> = {
  cow,
  butterfly,
};

/**
 * The animation for a finished puzzle – only for journey pictures, which are always the whole,
 * uncropped picture (an own or cropped picture would not match the film).
 */
export function animationForImage(imageId: string, journeyImages: Readonly<Record<string, string>>): number | null {
  for (const [picture, id] of Object.entries(journeyImages)) {
    if (id === imageId) return ANIMATIONS[picture] ?? null;
  }
  return null;
}
