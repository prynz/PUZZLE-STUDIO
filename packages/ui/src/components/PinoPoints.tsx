import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { starIcon } from '../illustrations/rewards.ts';
import { useReduceMotion } from '../motion/MotionProvider.tsx';
import { spacing } from '../tokens.ts';
import { ProgressBar } from './ProgressBar.tsx';
import { Text } from './Text.tsx';

/** Most Pino points for one puzzle. */
const MAX = 100;
const COUNT_MS = 900;
const STEP_MS = 30;

export interface PinoPointsProps {
  points: number;
  /** "small" for cards (icon + number), "large" for the celebration (counts up, bar to 100). */
  size?: 'small' | 'large';
  /** Text shown next to the number in the large view, e.g. "Pino-Punkte". */
  unit?: string;
  accessibilityLabel?: string;
  /** ms before counting starts (celebration). */
  delay?: number;
}

/** Counts from 0 to `to` in small steps; jumps straight there with Reduced Motion. */
function useCountUp(to: number, delay: number, animate: boolean) {
  const reduceMotion = useReduceMotion();
  const still = !animate || reduceMotion;
  const [shown, setShown] = useState(still ? to : 0);
  useEffect(() => {
    if (still) return;
    let value = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const steps = Math.max(1, Math.round(COUNT_MS / STEP_MS));
    const tick = () => {
      value = Math.min(to, value + Math.max(1, Math.ceil(to / steps)));
      setShown(value);
      if (value < to) timer = setTimeout(tick, STEP_MS);
    };
    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [to, delay, still]);
  return still ? to : shown;
}

/**
 * Pino points (0…100 per puzzle, docs/product/progression.md): a golden star with the number –
 * in the celebration the number counts up and a bar fills towards 100.
 */
export function PinoPoints({ points, size = 'small', unit, accessibilityLabel, delay = 0 }: PinoPointsProps) {
  const large = size === 'large';
  const shown = useCountUp(points, delay, large);
  const icon = large ? 34 : 18;
  return (
    <View
      style={large ? styles.large : styles.small}
      accessible={accessibilityLabel !== undefined}
      accessibilityLabel={accessibilityLabel}
    >
      <View style={styles.row}>
        <SvgXml xml={starIcon(true, icon)} width={icon} height={icon} />
        <Text variant={large ? 'title2' : 'label'} testID={large ? 'points-earned' : undefined}>
          {large ? `+${shown}` : shown}
        </Text>
        {large && unit ? <Text variant="label">{unit}</Text> : null}
      </View>
      {large ? (
        <View style={styles.bar}>
          <ProgressBar value={shown / MAX} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  small: { flexDirection: 'row' },
  large: { alignSelf: 'stretch', alignItems: 'center', gap: spacing.xs },
  bar: { alignSelf: 'stretch', paddingHorizontal: spacing.lg },
});
