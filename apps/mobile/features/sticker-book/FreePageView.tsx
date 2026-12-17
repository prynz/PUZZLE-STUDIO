import { STAMP_SIZE, type Stamp } from '@puzzle-studio/sticker-book';
import { BACKGROUND_ART, radius } from '@puzzle-studio/ui';
import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useRotationGesture,
  useSimultaneousGestures,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { t } from '@/i18n';

import { stickerArt } from './art';

export interface FreePageViewProps {
  width: number;
  aspect: number;
  stamps: readonly Stamp[];
  /** Two-finger scaling and turning (from profile "kid"). */
  transform: boolean;
  /** A stamp was moved/turned/scaled – `null` when it was pulled off the page. */
  onChange: (id: string, change: Pick<Stamp, 'x' | 'y' | 'rot' | 'scale'> | null) => void;
}

const meadow = BACKGROUND_ART.skyMeadow;

interface StampProps {
  stamp: Stamp;
  width: number;
  height: number;
  transform: boolean;
  onChange: FreePageViewProps['onChange'];
}

/** One stamp on the free page: drag it, pinch and twist it (from "kid"), pull it off to remove. */
function StampView({ stamp, width, height, transform, onChange }: StampProps) {
  const art = stickerArt(stamp.sticker);
  const side = STAMP_SIZE * width;
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const pinch = useSharedValue(1);
  const twist = useSharedValue(0);

  // a new stored value replaces the gesture's preview
  useEffect(() => {
    tx.set(0);
    ty.set(0);
    pinch.set(1);
    twist.set(0);
  }, [stamp, tx, ty, pinch, twist]);

  const commit = () => {
    const x = stamp.x + tx.get() / width;
    const y = stamp.y + ty.get() / height;
    const off = x < -0.02 || x > 1.02 || y < -0.02 || y > 1.02;
    onChange(
      stamp.id,
      off ? null : { x, y, rot: stamp.rot + (twist.get() * 180) / Math.PI, scale: stamp.scale * pinch.get() },
    );
  };

  const pan = usePanGesture({
    runOnJS: true,
    onUpdate: (e) => {
      tx.set(e.translationX);
      ty.set(e.translationY);
    },
    onDeactivate: commit,
  });
  const pinchG = usePinchGesture({
    runOnJS: true,
    enabled: transform,
    onUpdate: (e) => pinch.set(e.scale),
    onDeactivate: commit,
  });
  const rotateG = useRotationGesture({
    runOnJS: true,
    enabled: transform,
    onUpdate: (e) => twist.set(e.rotation),
    onDeactivate: commit,
  });
  const gesture = useSimultaneousGestures(pan, pinchG, rotateG);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { scale: stamp.scale * pinch.value },
      { rotate: `${stamp.rot + (twist.value * 180) / Math.PI}deg` },
    ],
  }));

  if (!art) return null;
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        testID={`stamp-${stamp.id}`}
        accessible
        accessibilityLabel={t(art.nameKey)}
        style={[
          styles.stamp,
          { width: side, height: side, left: stamp.x * width - side / 2, top: stamp.y * height - side / 2 },
          style,
        ]}
      >
        {/* no native image drag on web – the finger belongs to the gesture */}
        <View pointerEvents="none" style={styles.fill}>
          <Image source={art.art} style={styles.fill} contentFit="contain" />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

/** The free page: a meadow where every sticker may be stuck as often as wanted. */
export function FreePageView({ width, aspect, stamps, transform, onChange }: FreePageViewProps) {
  const height = width / aspect;
  return (
    <View style={[styles.page, { width, height }]} testID="page-free">
      {meadow ? <Image source={meadow.source} style={styles.fill} contentFit="cover" contentPosition="bottom" /> : null}
      {stamps.map((s) => (
        <StampView key={s.id} stamp={s} width={width} height={height} transform={transform} onChange={onChange} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { borderRadius: radius.lg, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  stamp: { position: 'absolute' },
});
