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

/** True when the crop keeps the whole, upright picture (then the film matches the puzzle). */
export function isWholePicture(crop: { x: number; y: number; w: number; h: number }, rotation: number): boolean {
  const near = (a: number, b: number) => Math.abs(a - b) < 0.01;
  return rotation === 0 && near(crop.x, 0) && near(crop.y, 0) && near(crop.w, 1) && near(crop.h, 1);
}

/**
 * The film for a finished puzzle: journey pictures (always whole) and the app's own pictures
 * chosen whole in the atelier. Photos and cropped pictures get none – the film would not match.
 */
export function animationForImage(
  imageId: string,
  journeyImages: Readonly<Record<string, string>>,
  pictureImages: Readonly<Record<string, string>> = {},
): number | null {
  const fromAtelier = pictureImages[imageId];
  if (fromAtelier) return ANIMATIONS[fromAtelier] ?? null;
  for (const [picture, id] of Object.entries(journeyImages)) {
    if (id === imageId) return ANIMATIONS[picture] ?? null;
  }
  return null;
}
