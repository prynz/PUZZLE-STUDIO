import { PAGE_POINTS } from '@puzzle-studio/game-progression';
import { addStamp, worldPage, type WorldPage } from '@puzzle-studio/sticker-book';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { createMemoryStickerStore } from '@/storage/stickers/memoryStickerStore';
import { useProgress } from '@/store/progress';
import { useStickerBook } from '@/store/stickers';
import { AppProviders, type TestData } from '@/testing/AppProviders';

const page = worldPage('garden') as WorldPage;
const all = ['garden-1', 'garden-2', 'garden-3', 'garden-4', 'garden-5', 'garden-6'];

async function setup(data: TestData) {
  const wrapper = ({ children }: { children: ReactNode }) => <AppProviders data={data}>{children}</AppProviders>;
  return await renderHook(() => ({ book: useStickerBook(), progress: useProgress() }), { wrapper });
}

describe('sticker book store', () => {
  it('owns the motifs of finished stations', async () => {
    const { result } = await setup({ journey: { 'journey.done': ['garden-1', 'garden-3'] } });
    await waitFor(() => expect(result.current.book.ready).toBe(true));
    expect(result.current.book.owned).toEqual(['cow', 'ladybug']);
  });

  it('gives the page bonus exactly once, when the last silhouette is filled', async () => {
    const { result } = await setup({ journey: { 'journey.done': all } });
    await waitFor(() => expect(result.current.progress.ready && result.current.book.ready).toBe(true));
    const [last, ...rest] = [...page.slots].reverse();
    for (const slot of rest) {
      const r = await act(() => result.current.book.stick(page, slot));
      expect(r).toEqual({ full: false, points: 0 });
    }
    const r = await act(() => result.current.book.stick(page, last!));
    expect(r).toEqual({ full: true, points: PAGE_POINTS });
    expect(result.current.progress.stats.points).toBe(PAGE_POINTS);
    expect(result.current.book.stuck('garden').size).toBe(page.slots.length);
    // sticking again (e.g. a second device tap) never pays twice
    await act(() => result.current.book.stick(page, last!));
    expect(result.current.progress.stats.points).toBe(PAGE_POINTS);
  });

  it('keeps free stamps and forgets everything on clear', async () => {
    const { result } = await setup({ stickers: { stuck: { garden: ['garden-cow'] }, stamps: {} } });
    await waitFor(() => expect(result.current.book.ready).toBe(true));
    expect([...result.current.book.stuck('garden')]).toEqual(['garden-cow']);
    await act(() => result.current.book.setStamps('free-meadow', addStamp([], 'cow', { x: 0.5, y: 0.5 })));
    expect(result.current.book.stamps('free-meadow')).toHaveLength(1);
    await act(() => result.current.book.clearAll());
    expect(result.current.book.stuck('garden').size).toBe(0);
    expect(result.current.book.stamps('free-meadow')).toHaveLength(0);
  });

  it('memory store ignores a slot stuck twice', async () => {
    const store = createMemoryStickerStore();
    await store.stick('garden', 'garden-cow', 'cow', { x: 0, y: 0 }, 1);
    await store.stick('garden', 'garden-cow', 'cow', { x: 0, y: 0 }, 2);
    expect((await store.load()).stuck).toEqual({ garden: ['garden-cow'] });
  });
});
