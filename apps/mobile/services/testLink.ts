import * as Linking from 'expo-linking';
import { useEffect } from 'react';

import { hintTestMode } from '@/features/puzzle/game/hintBudget';

/** Reacts to the screenshot runs' app link (see hintTestMode) – nothing else is read from links. */
export function useTestLink() {
  const url = Linking.useLinkingURL();
  useEffect(() => {
    if (url && /[?&]e2e=hints\b/.test(url)) hintTestMode.unlimited = true;
  }, [url]);
}
