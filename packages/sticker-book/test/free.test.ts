import { describe, expect, it } from 'vitest';

import {
  addStamp,
  canTransform,
  fitStamp,
  MAX_SCALE,
  MAX_STAMPS,
  MIN_SCALE,
  nextStampId,
  removeStamp,
  updateStamp,
  type Stamp,
} from '../src/index.ts';

describe('free page', () => {
  it('uses a sticker as often as wanted (stamp principle)', () => {
    let s: Stamp[] = [];
    s = addStamp(s, 'cow', { x: 0.2, y: 0.3 });
    s = addStamp(s, 'cow', { x: 0.6, y: 0.4 });
    expect(s.map((x) => [x.id, x.sticker])).toEqual([
      ['s1', 'cow'],
      ['s2', 'cow'],
    ]);
  });

  it('keeps stamps on the page and scales in range', () => {
    const f = fitStamp({ id: 's1', sticker: 'cow', x: -1, y: 2, rot: -30, scale: 9 });
    expect(f).toEqual({ id: 's1', sticker: 'cow', x: 0, y: 1, rot: 330, scale: MAX_SCALE });
    expect(fitStamp({ ...f, scale: 0 }).scale).toBe(MIN_SCALE);
  });

  it('stops at MAX_STAMPS', () => {
    let s: Stamp[] = [];
    for (let i = 0; i < MAX_STAMPS + 3; i++) s = addStamp(s, 'cow', { x: 0.5, y: 0.5 });
    expect(s).toHaveLength(MAX_STAMPS);
  });

  it('moves a stamp to the top and ignores unknown ids', () => {
    let s = addStamp(addStamp([], 'cow', { x: 0.1, y: 0.1 }), 'ladybug', { x: 0.2, y: 0.2 });
    s = updateStamp(s, 's1', { x: 0.9, rot: 90, scale: 1.5 });
    expect(s.map((x) => x.id)).toEqual(['s2', 's1']);
    expect(s[1]).toMatchObject({ x: 0.9, y: 0.1, rot: 90, scale: 1.5 });
    expect(updateStamp(s, 'nope', { x: 0 })).toEqual(s);
    expect(removeStamp(s, 's2').map((x) => x.id)).toEqual(['s1']);
  });

  it('gives fresh ids after removals and skips foreign ids', () => {
    expect(nextStampId([])).toBe('s1');
    expect(nextStampId([{ id: 's4', sticker: 'cow', x: 0, y: 0, rot: 0, scale: 1 }])).toBe('s5');
    expect(nextStampId([{ id: 'x', sticker: 'cow', x: 0, y: 0, rot: 0, scale: 1 }])).toBe('s1');
  });

  it('lets kids and pros scale and turn, toddlers only drag', () => {
    expect(canTransform('toddler')).toBe(false);
    expect(canTransform('kid')).toBe(true);
    expect(canTransform('pro')).toBe(true);
  });
});
