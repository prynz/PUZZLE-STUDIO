import { act, renderHook, waitFor } from '@testing-library/react-native';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import type { ReactNode } from 'react';

import { useSound } from '@/features/sound/useSound';
import { playSound } from '@/services/sound';
import { createMemorySettingsStore } from '@/storage/settingsStore';
import { SettingsProvider, useSettings } from '@/store/settings';

const created = createAudioPlayer as jest.Mock;

describe('sounds', () => {
  beforeEach(() => created.mockClear());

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

  it('plays only while the parents allow sounds', async () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <SettingsProvider store={createMemorySettingsStore()}>{children}</SettingsProvider>
    );
    const { result } = await renderHook(() => ({ play: useSound(), settings: useSettings() }), { wrapper });
    await waitFor(() => expect(result.current.settings.ready).toBe(true));
    result.current.play('stick');
    expect(created).toHaveBeenCalledTimes(1);
    await act(() => result.current.settings.setParentOption('sounds', false));
    result.current.play('full');
    expect(created).toHaveBeenCalledTimes(1);
  });
});
