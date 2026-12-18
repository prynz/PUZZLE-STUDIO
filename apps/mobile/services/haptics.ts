import {
  ImpactFeedbackStyle,
  NotificationFeedbackType,
  impactAsync,
  notificationAsync,
  selectionAsync,
} from 'expo-haptics';

/** Gentle vibrations only – no warning or error buzz for a child's "wrong" move. */
export type HapticName = 'tick' | 'tap' | 'success';

/**
 * Short system haptics (iOS Taptic Engine, Android vibrator; nothing on web).
 * Haptics are decoration: if the device has none, play simply goes on.
 */
export function playHaptic(name: HapticName): void {
  const run =
    name === 'tick'
      ? selectionAsync()
      : name === 'tap'
        ? impactAsync(ImpactFeedbackStyle.Light)
        : notificationAsync(NotificationFeedbackType.Success);
  run.catch(() => undefined); // no vibrator / haptics disabled by the system
}
