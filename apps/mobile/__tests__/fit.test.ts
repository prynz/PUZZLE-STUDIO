import { chooseGrid } from '@puzzle-studio/puzzle-engine';

import { fitsScreen } from '@/features/puzzle/game/fit';

const phone = { width: 390, height: 844 };
const smallPhone = { width: 360, height: 640 };
const tablet = { width: 820, height: 1180 };

describe('fitsScreen (whole board at once, cells ≥ 56 dp)', () => {
  it('lets small puzzles fit every screen', () => {
    for (const screen of [smallPhone, phone, tablet])
      expect(fitsScreen(chooseGrid(9, 4 / 3), 4 / 3, screen, 'toddler')).toBe(true);
  });

  it('drops sizes whose pieces would get too small on a small phone', () => {
    expect(fitsScreen(chooseGrid(20, 4 / 3), 4 / 3, smallPhone, 'toddler')).toBe(false);
    expect(fitsScreen(chooseGrid(12, 4 / 3), 4 / 3, smallPhone, 'toddler')).toBe(true);
    expect(fitsScreen(chooseGrid(20, 4 / 3), 4 / 3, tablet, 'toddler')).toBe(true);
  });

  it('checks both directions', () => {
    expect(fitsScreen({ rows: 2, cols: 12 }, 4 / 3, phone, 'kid')).toBe(false);
  });
});
