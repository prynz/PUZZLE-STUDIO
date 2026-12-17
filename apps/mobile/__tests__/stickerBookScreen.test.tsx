import { worldPage, type WorldPage } from '@puzzle-studio/sticker-book';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { AwardsScreen } from '@/features/awards/AwardsScreen';
import { dropOnWorldPage } from '@/features/sticker-book/dropOnWorldPage';
import { StickerBookScreen } from '@/features/sticker-book/StickerBookScreen';
import { AppProviders, type TestData } from '@/testing/AppProviders';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn(), back: jest.fn(), dismissTo: jest.fn() }),
}));

const page = worldPage('garden') as WorldPage;
const slot = (id: string) => page.slots.find((s) => s.id === id)!;
const done = (ids: string[]): TestData => ({ journey: { 'journey.done': ids } });

describe('StickerBookScreen', () => {
  it('shows the farm with silhouettes and the stickers of finished stations', async () => {
    await render(
      <AppProviders data={done(['garden-1', 'garden-4'])}>
        <StickerBookScreen />
      </AppProviders>,
    );
    await waitFor(() => expect(screen.getByTestId('tray-cow')).toBeTruthy());
    expect(screen.getByTestId('tray-hedgehog')).toBeTruthy();
    expect(screen.queryByTestId('tray-butterfly')).toBeNull();
    expect(screen.getByTestId('slot-garden-cow')).toBeTruthy();
    expect(screen.getByTestId('sticker-pino-text')).toHaveTextContent('Noch 6 Sticker, dann ist der Bauernhof voll!');

    await fireEvent.press(screen.getByTestId('slot-garden-butterfly'));
    expect(screen.getByTestId('sticker-pino-text')).toHaveTextContent(/Hier kommt der Schmetterling hin/);
    await fireEvent.press(screen.getByTestId('slot-garden-cow'));
    expect(screen.getByTestId('sticker-pino-text')).toHaveTextContent('Zieh die Kuh aus deinen Stickern hierher!');
  });

  it('shows stuck stickers, an empty tray hint and the free page with all stickers', async () => {
    await render(
      <AppProviders data={{ ...done(['garden-1']), stickers: { stuck: { garden: ['garden-cow'] }, stamps: {} } }}>
        <StickerBookScreen />
      </AppProviders>,
    );
    await waitFor(() => expect(screen.getByTestId('stuck-garden-cow')).toBeTruthy());
    expect(screen.getByTestId('tray-empty')).toHaveTextContent('Alle deine Sticker kleben schon!');
    await fireEvent.press(screen.getByTestId('stuck-garden-cow'));
    expect(screen.getByTestId('sticker-pino-text')).toHaveTextContent('Das ist die Kuh!');

    await fireEvent.press(screen.getByTestId('stickers-free'));
    expect(screen.getByTestId('page-free')).toBeTruthy();
    expect(screen.getByTestId('tray-cow')).toBeTruthy(); // stamp principle: never used up
  });

  it('asks to play the journey when there are no stickers yet', async () => {
    await render(
      <AppProviders>
        <StickerBookScreen />
      </AppProviders>,
    );
    await waitFor(() => expect(screen.getByTestId('tray-empty')).toHaveTextContent(/spiel Pinos Reise/));
  });

  it('is reachable from the album', async () => {
    await render(
      <AppProviders data={{ stickers: { stuck: { garden: ['garden-cow', 'garden-ladybug'] }, stamps: {} } }}>
        <AwardsScreen />
      </AppProviders>,
    );
    await waitFor(() => expect(screen.getByTestId('sticker-entry-count')).toHaveTextContent('2 von 6'));
    await fireEvent.press(screen.getByTestId('open-stickers'));
    expect(mockPush).toHaveBeenCalledWith('/sticker-book');
  });
});

describe('dropOnWorldPage', () => {
  const base = () => ({
    page,
    stuck: new Set<string>(),
    turn: 0,
    profile: 'kid' as const,
    width: 400,
    book: { stick: jest.fn(async () => ({ full: false, points: 0 })) },
    setSay: jest.fn(),
    setBurst: jest.fn(),
    setAliveSeq: jest.fn(),
    sound: jest.fn(),
  });

  it('sticks on the own outline and sparkles there', () => {
    const d = base();
    const cow = slot('garden-cow');
    expect(dropOnWorldPage({ ...d, id: 'cow', at: cow })).toBe('placed');
    expect(d.book.stick).toHaveBeenCalledWith(page, cow);
    expect(d.setBurst).toHaveBeenCalledWith(expect.objectContaining({ x: cow.x * 400 }));
    expect(d.setSay).toHaveBeenCalledWith({ key: 'stickers.stuck', params: { name: 'die Kuh' } });
  });

  it('names a wrong outline, asks to turn first and ignores empty meadow', () => {
    const d = base();
    expect(dropOnWorldPage({ ...d, id: 'cow', at: slot('garden-hedgehog') })).toBe('wrong');
    expect(d.setSay).toHaveBeenCalledWith({ key: 'stickers.wrong', params: { name: 'der Igel' } });
    expect(dropOnWorldPage({ ...d, id: 'cow', at: slot('garden-cow'), turn: 90, profile: 'pro' })).toBe('back');
    expect(d.setSay).toHaveBeenLastCalledWith({ key: 'stickers.turnFirst' });
    expect(dropOnWorldPage({ ...d, id: 'cow', at: { x: 0.02, y: 0.02 } })).toBe('back');
    expect(d.book.stick).not.toHaveBeenCalled();
  });

  it('lets the full page come alive with its points', async () => {
    const d = { ...base(), book: { stick: jest.fn(async () => ({ full: true, points: 50 })) } };
    dropOnWorldPage({ ...d, id: 'cow', at: slot('garden-cow') });
    await waitFor(() => expect(d.setSay).toHaveBeenLastCalledWith({ key: 'stickers.fullNow', params: { points: 50 } }));
    expect(d.setAliveSeq).toHaveBeenCalled();
    await waitFor(() => expect(d.sound).toHaveBeenCalledWith('full'));
  });
});
