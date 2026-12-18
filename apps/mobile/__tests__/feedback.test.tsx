import { act, renderHook, waitFor } from '@testing-library/react-native';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { impactAsync, notificationAsync, selectionAsync } from 'expo-haptics';
import type { ReactNode } from 'react';

import { useFeedback, useVoice } from '@/features/feedback/useFeedback';
import { DONE_FEEDBACK_DELAY_MS, useDoneFeedback } from '@/features/puzzle/useDoneFeedback';
import { playSound, playVoice } from '@/services/sound';
import { createMemorySettingsStore } from '@/storage/settingsStore';
import { SettingsProvider, useSettings } from '@/store/settings';

const created = createAudioPlayer as jest.Mock;
const wrapper = ({ children }: { children: ReactNode }) => (
  <SettingsProvider store={createMemorySettingsStore()}>{children}</SettingsProvider>
);

beforeEach(() => jest.clearAllMocks());

describe('sounds', () => {
  it('keeps one player per sound, respects the silent switch and never records', () => {
    playSound('pop');
    playSound('pop');
    expect(created).toHaveBeenCalledTimes(1);
    const player = created.mock.results[0]?.value as { play: jest.Mock };
    expect(player.play).toHaveBeenCalledTimes(2);
    expect(setAudioModeAsync).toHaveBeenCalledWith(
      expect.objectContaining({ playsInSilentMode: false, allowsRecording: false, shouldPlayInBackground: false }),
    );
  });

  it('stays silent when audio is unavailable', () => {
    created.mockImplementationOnce(() => {
      throw new Error('no audio');
    });
    expect(() => playSound('wrong')).not.toThrow();
  });
});

describe('voice', () => {
  // the voice player is created once and lives for the whole app
  let voice: { play: jest.Mock; replace: jest.Mock };

  it('reuses one player so a new name replaces the one still talking', () => {
    playVoice(11);
    playVoice(12);
    expect(created).toHaveBeenCalledTimes(1);
    voice = created.mock.results[0]?.value as typeof voice;
    expect(voice.replace).toHaveBeenCalledWith(12);
    expect(voice.play).toHaveBeenCalledTimes(2);
  });

  it('speaks only while the parents allow sounds', async () => {
    const hook = await renderHook(() => ({ say: useVoice(), settings: useSettings() }), { wrapper });
    await waitFor(() => expect(hook.result.current.settings.ready).toBe(true));
    hook.result.current.say(13);
    expect(voice.play).toHaveBeenCalledTimes(1);
    await act(() => hook.result.current.settings.setParentOption('sounds', false));
    hook.result.current.say(14);
    expect(voice.play).toHaveBeenCalledTimes(1);
  });
});

describe('useFeedback', () => {
  const setup = async () => {
    const hook = await renderHook(() => ({ fx: useFeedback(), settings: useSettings() }), { wrapper });
    await waitFor(() => expect(hook.result.current.settings.ready).toBe(true));
    return hook.result;
  };

  it('vibrates gently on lift, snap and done – never on a wrong move', async () => {
    const r = await setup();
    r.current.fx('lift');
    r.current.fx('snap');
    r.current.fx('done');
    r.current.fx('wrong');
    r.current.fx('back');
    expect(selectionAsync).toHaveBeenCalledTimes(1);
    expect(impactAsync).toHaveBeenCalledTimes(1);
    expect(notificationAsync).toHaveBeenCalledWith('success');
    expect(notificationAsync).toHaveBeenCalledTimes(1);
  });

  it('follows the parents: sounds and vibration switch off separately', async () => {
    const r = await setup();
    await act(() => r.current.settings.setParentOption('sounds', false));
    r.current.fx('full');
    expect(created).not.toHaveBeenCalledWith(expect.anything());
    expect(notificationAsync).toHaveBeenCalledTimes(1);
    await act(() => r.current.settings.setParentOption('vibration', false));
    r.current.fx('snap');
    expect(impactAsync).not.toHaveBeenCalled();
  });
});

describe('useDoneFeedback', () => {
  it('cheers when the last piece snaps in, not when a finished puzzle is opened', async () => {
    jest.useFakeTimers();
    const hook = await renderHook(({ done }: { done: boolean }) => useDoneFeedback(done), {
      wrapper,
      initialProps: { done: true },
    });
    await act(async () => {
      jest.advanceTimersByTime(DONE_FEEDBACK_DELAY_MS + 10);
    });
    expect(notificationAsync).not.toHaveBeenCalled();
    await hook.rerender({ done: false });
    await hook.rerender({ done: true });
    await act(async () => {
      jest.advanceTimersByTime(DONE_FEEDBACK_DELAY_MS + 10);
    });
    expect(notificationAsync).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});
