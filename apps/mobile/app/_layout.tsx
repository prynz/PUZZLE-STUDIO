import {
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { color } from '@puzzle-studio/ui';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { StartupGate } from '@/features/startup/StartupGate';
import { keepDataOutOfBackups } from '@/services/backupExclusion';
import { useTestLink } from '@/services/testLink';
import { ImagesProvider } from '@/store/images';
import { JourneyProvider } from '@/store/journey';
import { ProgressProvider } from '@/store/progress';
import { PuzzlesProvider } from '@/store/puzzles';
import { MotionFromSettings, SettingsProvider } from '@/store/settings';
import { StickerBookProvider } from '@/store/stickers';

// Keep the native splash until fonts are ready (prevents a flash of fallback text).
SplashScreen.preventAutoHideAsync().catch(() => {
  // Already hidden (e.g. fast refresh) – safe to ignore.
});

export default function RootLayout() {
  // Fonts are bundled with the app (offline), no network request.
  const [fontsLoaded, fontError] = useFonts({
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });

  useTestLink();

  // Once per start (idempotent): no automatic cloud backup of photos and play data.
  useEffect(() => {
    keepDataOutOfBackups()
      .then((state) => (state === 'failed' || state === 'module-missing') && console.warn(`[backup] ${state}`))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  // On a font error we still render (system fallback); the system check reports it.
  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <SettingsProvider>
          <MotionFromSettings>
            <ImagesProvider>
              <PuzzlesProvider>
                <ProgressProvider>
                  <JourneyProvider>
                    <StickerBookProvider>
                      <StatusBar style="dark" />
                      <StartupGate>
                        <Stack
                          screenOptions={{
                            headerShown: false,
                            contentStyle: { backgroundColor: color.background.primary },
                            animation: 'fade',
                          }}
                        />
                      </StartupGate>
                    </StickerBookProvider>
                  </JourneyProvider>
                </ProgressProvider>
              </PuzzlesProvider>
            </ImagesProvider>
          </MotionFromSettings>
        </SettingsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
