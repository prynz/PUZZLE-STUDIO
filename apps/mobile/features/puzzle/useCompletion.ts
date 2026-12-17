import { pointsFor } from '@puzzle-studio/game-progression';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { StoredImage } from '@/storage/images/types';
import type { StoredPuzzle } from '@/storage/puzzles/types';
import { useJourney } from '@/store/journey';
import { useProgress, type CompletionResult } from '@/store/progress';

/**
 * Records a finished puzzle once per completion (not when an already finished puzzle is
 * merely opened) and returns the Pino points and newly unlocked milestones for the celebration.
 * A journey puzzle also finishes its station (Pino moves on).
 */
export function useCompletion(
  stored: StoredPuzzle,
  image: StoredImage,
  complete: boolean,
  play: { hints: number; misses: number },
) {
  const { complete: record } = useProgress();
  const { finishPuzzle } = useJourney();
  const [result, setResult] = useState<CompletionResult | null>(null);
  const handled = useRef(complete);
  useEffect(() => {
    if (!complete) {
      handled.current = false;
      return;
    }
    if (handled.current) return;
    handled.current = true;
    record({
      puzzleId: stored.id,
      pieces: stored.definition.rows * stored.definition.cols,
      shape: stored.definition.shape,
      sourceKind: image.sourceKind,
      completedAt: Date.now(),
      points: pointsFor({ pieces: stored.definition.rows * stored.definition.cols, ...play }),
    })
      .then(setResult)
      .catch(() => undefined); // the celebration still shows; progress is retried with the next puzzle
    finishPuzzle(stored.id).catch(() => undefined); // the station stays open and can simply be played again
  }, [complete, record, finishPuzzle, stored, image.sourceKind, play]);
  const clear = useCallback(() => setResult(null), []);
  return { result, clear };
}
