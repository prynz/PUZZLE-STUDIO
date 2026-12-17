import { Mascot, SpeechBubble, Text, spacing } from '@puzzle-studio/ui';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { t, type MessageKey } from '@/i18n';

export interface Say {
  key: MessageKey;
  params?: Record<string, string | number>;
}

export interface PinoSaysProps {
  /** Something Pino says right now (wrong outline, page full …) – fades back to `idle`. */
  say: Say | null;
  /** What Pino says otherwise (how many stickers are missing …). */
  idle: Say;
  onDone: () => void;
}

const SHOW_MS = 3200;

/** Pino above the sticker page – names outlines, cheers and tells what is still missing. */
export function PinoSays({ say, idle, onDone }: PinoSaysProps) {
  useEffect(() => {
    if (!say) return;
    const id = setTimeout(onDone, say.key === 'stickers.fullNow' ? SHOW_MS * 2 : SHOW_MS);
    return () => clearTimeout(id);
  }, [say, onDone]);
  const shown = say ?? idle;
  const emotion = shown.key === 'stickers.fullNow' ? 'success' : say ? 'thinking' : 'happy';
  return (
    <View style={styles.row} pointerEvents="none" testID="sticker-pino">
      <Mascot emotion={emotion} size={60} accessibilityLabel={null} />
      <SpeechBubble>
        <Text variant="label" accessibilityLiveRegion="polite" testID="sticker-pino-text">
          {t(shown.key, shown.params)}
        </Text>
      </SpeechBubble>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
