import { spring, useReduceMotion } from '@puzzle-studio/ui';
import { Image } from 'expo-image';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

/** What the page did with a dropped sticker. */
export type DropOutcome = 'placed' | 'back' | 'wrong';

export interface DragStickerProps {
  art: number;
  label: string;
  size: number;
  /** Degrees the sticker lies turned (profile "pro"). */
  turn: number;
  /** Size the sticker grows/shrinks to while lifted (its place on the page). */
  liftSize: number;
  onLift: () => void;
  /** Centre of the sticker in window coordinates when let go. */
  onDrop: (x: number, y: number) => DropOutcome;
  /** A tap (without dragging) – turns the sticker on "pro". */
  onTap?: () => void;
  testID?: string;
}

const LIFT_MS = 160;
const WOBBLE = 10;

/**
 * A sticker in the tray that is pulled onto the page like a puzzle piece: it lifts (grows to its
 * size on the page), follows the finger and either sticks, floats back or wobbles back when the
 * outline was the wrong one. With Reduced Motion it simply moves.
 */
export function DragSticker(p: DragStickerProps) {
  const reduceMotion = useReduceMotion();
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const scale = useSharedValue(1);
  const wobble = useSharedValue(0);
  const turn = useSharedValue(p.turn);
  const grab = useRef({ x: 0, y: 0 });

  useEffect(() => {
    turn.set(reduceMotion ? p.turn : withSpring(p.turn, spring.snap));
  }, [p.turn, reduceMotion, turn]);

  const home = (wrong: boolean) => {
    const back = { duration: reduceMotion ? 0 : 260, easing: Easing.out(Easing.cubic) };
    tx.set(withTiming(0, back));
    ty.set(withTiming(0, back));
    scale.set(withTiming(1, back));
    if (wrong && !reduceMotion)
      wobble.set(
        withSequence(
          withTiming(WOBBLE, { duration: 70 }),
          withTiming(-WOBBLE, { duration: 90 }),
          withTiming(WOBBLE / 2, { duration: 80 }),
          withTiming(0, { duration: 70 }),
        ),
      );
  };

  const pan = usePanGesture({
    runOnJS: true,
    minDistance: 6,
    onBegin: (e) => {
      grab.current = { x: e.x, y: e.y };
    },
    onActivate: () => {
      const target = p.liftSize / p.size;
      scale.set(reduceMotion ? target : withTiming(target, { duration: LIFT_MS }));
      p.onLift();
    },
    onUpdate: (e) => {
      tx.set(e.translationX);
      ty.set(e.translationY);
    },
    onDeactivate: (e) => {
      // the finger held the sticker at `grab` – its centre is that far away from the finger
      const x = e.absoluteX - (grab.current.x - p.size / 2);
      const y = e.absoluteY - (grab.current.y - p.size / 2);
      const outcome = p.onDrop(x, y);
      if (outcome === 'placed') {
        tx.set(0);
        ty.set(0);
        scale.set(1);
      } else home(outcome === 'wrong');
    },
  });
  const tap = useTapGesture({ runOnJS: true, onActivate: () => p.onTap?.() });
  const gesture = useExclusiveGestures(pan, tap);

  const style = useAnimatedStyle(() => ({
    zIndex: tx.value !== 0 || ty.value !== 0 ? 10 : 0,
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { scale: scale.value },
      { rotate: `${turn.value + wobble.value}deg` },
    ],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        testID={p.testID}
        accessible
        accessibilityRole="button"
        accessibilityLabel={p.label}
        style={[{ width: p.size, height: p.size }, styles.lift, style]}
      >
        {/* no native image drag on web – the finger belongs to the gesture */}
        <View pointerEvents="none" style={styles.fill}>
          <Image source={p.art} style={styles.fill} contentFit="contain" accessibilityIgnoresInvertColors />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  lift: { alignItems: 'center', justifyContent: 'center' },
  fill: { width: '100%', height: '100%' },
});
