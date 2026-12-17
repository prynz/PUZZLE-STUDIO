import type { ProgressSnapshot, ProgressStore } from './types';

/** In-memory store: tests and the web preview. */
export function createMemoryProgressStore(initial?: ProgressSnapshot): ProgressStore {
  const data: ProgressSnapshot = {
    completions: [...(initial?.completions ?? [])],
    unlocked: { ...(initial?.unlocked ?? {}) },
    bonuses: [...(initial?.bonuses ?? [])],
  };
  return {
    load: async () => ({
      completions: [...data.completions],
      unlocked: { ...data.unlocked },
      bonuses: [...data.bonuses],
    }),
    record: async (completion, newUnlocks) => {
      data.completions.push(completion);
      for (const id of newUnlocks) data.unlocked[id] ??= completion.completedAt;
    },
    addBonus: async (bonus, newUnlocks) => {
      if (!data.bonuses.some((b) => b.id === bonus.id)) data.bonuses.push(bonus);
      for (const id of newUnlocks) data.unlocked[id] ??= bonus.earnedAt;
    },
    clear: async () => {
      data.completions = [];
      data.bonuses = [];
      data.unlocked = {};
    },
  };
}
