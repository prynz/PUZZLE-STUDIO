import { HINT_PAUSE_MS, hintBudget, hintTestMode } from '@/features/puzzle/game/hintBudget';

describe('hintBudget (2 per game, 120 s apart)', () => {
  it('starts with two hints, ready', () => {
    expect(hintBudget(0, null, 0)).toEqual({ left: 2, waitMs: 0, ready: true });
  });

  it('waits 120 s after a hint, then the second one is ready', () => {
    expect(hintBudget(1, 1000, 1000 + 30_000)).toEqual({ left: 1, waitMs: HINT_PAUSE_MS - 30_000, ready: false });
    expect(hintBudget(1, 1000, 1000 + HINT_PAUSE_MS)).toEqual({ left: 1, waitMs: 0, ready: true });
  });

  it('has none left after two – no waiting shown then', () => {
    expect(hintBudget(2, 1000, 1000 + HINT_PAUSE_MS * 5)).toEqual({ left: 0, waitMs: 0, ready: false });
  });

  it('screenshot runs can lift the limit', () => {
    hintTestMode.unlimited = true;
    expect(hintBudget(7, 1000, 1001).ready).toBe(true);
    hintTestMode.unlimited = false;
  });
});
