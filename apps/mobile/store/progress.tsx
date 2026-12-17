import {
  completionPoints,
  newlyReached,
  statsFrom,
  type Achievement,
  type Completion,
  type Stats,
} from '@puzzle-studio/game-progression';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { createPersistentProgressStore } from '@/storage/progress/progressStore';
import type { ProgressStore } from '@/storage/progress/types';

export interface CompletionResult {
  /** Pino points of this game (0…100). */
  points: number;
  unlocked: Achievement[];
}

interface ProgressContextValue {
  ready: boolean;
  stats: Stats;
  unlocked: ReadonlySet<string>;
  /** Best Pino points per finished puzzle (replaying can only add). */
  pointsByPuzzle: ReadonlyMap<string, number>;
  /** Records a finished puzzle and returns the points + achievements unlocked right now. */
  complete: (c: Completion) => Promise<CompletionResult>;
  clearAll: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children, store }: { children: ReactNode; store?: ProgressStore }) {
  const [backend] = useState(() => store ?? createPersistentProgressStore());
  const [ready, setReady] = useState(false);
  const [log, setLog] = useState<Completion[]>([]);
  const [unlocked, setUnlocked] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    let alive = true;
    backend
      .load()
      .then((snap) => {
        if (!alive) return;
        setLog(snap.completions);
        setUnlocked(new Set(Object.keys(snap.unlocked)));
      })
      .catch(() => undefined) // without stored progress the app still works; nothing is lost on disk
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [backend]);

  const complete = useCallback(
    async (c: Completion) => {
      const nextLog = [...log, c];
      const reached = newlyReached(nextLog, unlocked);
      await backend.record(
        c,
        reached.map((a) => a.id),
      );
      setLog(nextLog);
      setUnlocked((prev) => new Set([...prev, ...reached.map((a) => a.id)]));
      return { points: completionPoints(c), unlocked: reached };
    },
    [backend, log, unlocked],
  );

  const clearAll = useCallback(async () => {
    await backend.clear();
    setLog([]);
    setUnlocked(new Set());
  }, [backend]);

  const stats = useMemo(() => statsFrom(log), [log]);
  const pointsByPuzzle = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of log) m.set(c.puzzleId, Math.max(m.get(c.puzzleId) ?? 0, completionPoints(c)));
    return m;
  }, [log]);
  const value = useMemo(
    () => ({ ready, stats, unlocked, pointsByPuzzle, complete, clearAll }),
    [ready, stats, unlocked, pointsByPuzzle, complete, clearAll],
  );
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>');
  return ctx;
}
