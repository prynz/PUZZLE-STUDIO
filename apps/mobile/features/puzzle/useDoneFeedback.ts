import { useEffect, useRef } from 'react';

import { useFeedback } from '@/features/feedback/useFeedback';

/** The little fanfare waits until the last piece's click has faded. */
export const DONE_FEEDBACK_DELAY_MS = 450;

/** Plays the "finished" fanfare when the last piece snaps in (not when a finished puzzle is opened). */
export function useDoneFeedback(complete: boolean): void {
  const feedback = useFeedback();
  // latest callback without restarting (and cancelling) the pending fanfare when settings change
  const fx = useRef(feedback);
  useEffect(() => {
    fx.current = feedback;
  }, [feedback]);
  const was = useRef(complete);
  useEffect(() => {
    const finishedNow = complete && !was.current;
    was.current = complete;
    if (!finishedNow) return;
    const timer = setTimeout(() => fx.current('done'), DONE_FEEDBACK_DELAY_MS);
    return () => clearTimeout(timer);
  }, [complete]);
}
