import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { shadowStyle } from '../styles/helpers.ts';
import { color, pressScale, radius, shadow, spacing, spring, touch } from '../tokens.ts';
import { Text } from './Text.tsx';

export interface IconButtonProps {
  icon: ReactNode;
  /** Required: icon-only buttons must be announced. */
  accessibilityLabel: string;
  onPress: () => void;
  size?: number;
  testID?: string;
  /** Small count in the corner (e.g. hints left). */
  badge?: number;
  /** Shown faded: tapping still works (the screen explains why nothing happens yet). */
  resting?: boolean;
}

/** Round icon-only button (back, pause, parents' lock …). Min. 48 dp. */
export function IconButton({ icon, accessibilityLabel, onPress, size = 52, testID, badge, resting }: IconButtonProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const s = Math.max(size, touch.min);
  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        onPressIn={() => scale.set(withSpring(pressScale, spring.press))}
        onPressOut={() => scale.set(withSpring(1, spring.press))}
        style={[styles.btn, { width: s, height: s }, shadowStyle(shadow.card)]}
      >
        <View style={resting ? styles.resting : undefined}>{icon}</View>
        {badge !== undefined ? (
          <View style={[styles.badge, resting ? styles.resting : undefined]} accessible={false}>
            <Text variant="caption" tone="onPrimary">
              {badge}
            </Text>
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: radius.pill,
    backgroundColor: color.background.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resting: { opacity: 0.4 },
  badge: {
    position: 'absolute',
    top: -spacing.xxs,
    right: -spacing.xxs,
    minWidth: 22,
    height: 22,
    paddingHorizontal: spacing.xxs,
    borderRadius: radius.pill,
    backgroundColor: color.action.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
