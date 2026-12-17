import type { Slot, WorldPage } from '@puzzle-studio/sticker-book';
import { Burst, radius, touch, useReduceMotion } from '@puzzle-studio/ui';
import { Image } from 'expo-image';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { t } from '@/i18n';

import { SCENES, stickerArt } from './art';

export interface WorldPageViewProps {
  page: WorldPage;
  width: number;
  stuck: ReadonlySet<string>;
  /** Silhouettes that gently pulse (the lifted sticker's own place). */
  pulsing: ReadonlySet<string>;
  /** Changes when the page should come alive (stickers dance for a moment). */
  aliveSeq: number;
  burst: { x: number; y: number; size: number; seq: number } | null;
  onSlotPress: (slot: Slot) => void;
}

/** Silhouette that pulses softly while its sticker is lifted (not with Reduced Motion). */
function Outline({ source, pulse }: { source: number; pulse: boolean }) {
  const reduceMotion = useReduceMotion();
  const s = useSharedValue(1);
  useEffect(() => {
    if (pulse && !reduceMotion)
      s.set(withRepeat(withSequence(withTiming(1.08, { duration: 420 }), withTiming(1, { duration: 420 })), -1));
    else {
      cancelAnimation(s);
      s.set(1);
    }
  }, [pulse, reduceMotion, s]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }], opacity: pulse ? 1 : 0.85 }));
  return (
    <Animated.View style={[styles.fill, style]}>
      <Image source={source} style={styles.fill} contentFit="contain" />
    </Animated.View>
  );
}

/** A stuck sticker – dances a little when the page comes alive. */
function Stuck({ source, aliveSeq, index }: { source: number; aliveSeq: number; index: number }) {
  const reduceMotion = useReduceMotion();
  const r = useSharedValue(0);
  const y = useSharedValue(0);
  useEffect(() => {
    if (aliveSeq === 0 || reduceMotion) return;
    const side = index % 2 ? 1 : -1;
    r.set(
      withRepeat(
        withSequence(withTiming(7 * side, { duration: 260 }), withTiming(-7 * side, { duration: 260 })),
        6,
        true,
      ),
    );
    y.set(withRepeat(withSequence(withTiming(-8, { duration: 200 }), withTiming(0, { duration: 200 })), 6));
  }, [aliveSeq, reduceMotion, index, r, y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { rotate: `${r.value}deg` }] }));
  return (
    <Animated.View style={[styles.fill, style]}>
      <Image source={source} style={styles.fill} contentFit="contain" />
    </Animated.View>
  );
}

/** A world page: the painted scene with dashed silhouettes and the stickers already stuck in. */
export function WorldPageView({ page, width, stuck, pulsing, aliveSeq, burst, onSlotPress }: WorldPageViewProps) {
  const height = width / page.aspect;
  const scene = SCENES[page.id];
  return (
    <View style={[styles.page, { width, height }]} testID={`page-${page.id}`}>
      {scene !== undefined ? <Image source={scene} style={styles.fill} contentFit="cover" /> : null}
      {page.slots.map((slot, i) => {
        const art = stickerArt(slot.sticker);
        if (!art) return null;
        const side = slot.size * width;
        const done = stuck.has(slot.id);
        const name = t(art.nameKey);
        return (
          <Pressable
            key={slot.id}
            testID={done ? `stuck-${slot.id}` : `slot-${slot.id}`}
            accessibilityRole="button"
            accessibilityLabel={done ? name : t('stickers.slotOpen', { name })}
            onPress={() => onSlotPress(slot)}
            hitSlop={Math.max(0, (touch.child - side) / 2)}
            style={[
              styles.slot,
              { width: side, height: side, left: slot.x * width - side / 2, top: slot.y * height - side / 2 },
            ]}
          >
            {done ? (
              <Stuck source={art.art} aliveSeq={aliveSeq} index={i} />
            ) : (
              <Outline source={art.outline} pulse={pulsing.has(slot.id)} />
            )}
          </Pressable>
        );
      })}
      {burst ? <Burst x={burst.x} y={burst.y} size={burst.size} seq={burst.seq} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { borderRadius: radius.lg, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  slot: { position: 'absolute' },
});
