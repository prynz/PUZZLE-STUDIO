import {
  Appear,
  Mascot,
  PrimaryButton,
  RewardBadge,
  SecondaryButton,
  Sheet,
  PinoPoints,
  Sparkles,
  Text,
  dialogStyles,
  spacing,
} from '@puzzle-studio/ui';
import { StyleSheet, View } from 'react-native';

import { t, type MessageKey } from '@/i18n';
import type { CompletionResult } from '@/store/progress';

export interface CelebrationProps {
  visible: boolean;
  total: number;
  result: CompletionResult | null;
  onAgain: () => void;
  onAtelier: () => void;
  /** Journey puzzle: "Weiter" back to Pino's journey instead of the atelier, plus the new sticker. */
  onNext?: () => void;
}

const POINTS_DELAY = 250;
/** After the points have counted up. */
const AFTER_POINTS = POINTS_DELAY + 1100;

/**
 * Finished puzzle: Pino celebrates with twinkling stars, the earned Pino points count up
 * (0…100), then new milestones – calm, no timer, no score pressure. Static with Reduced Motion.
 */
export function Celebration({ visible, total, result, onAgain, onAtelier, onNext }: CelebrationProps) {
  return (
    <Sheet
      visible={visible}
      title={t('play.doneTitle')}
      hero={
        <Sparkles>
          <Mascot emotion="success" size={96} animated accessibilityLabel={null} />
        </Sparkles>
      }
      onRequestClose={onNext ?? onAtelier}
      testID="puzzle-done"
    >
      <Text variant="bodyLarge" align="center">
        {t('play.doneBody', { total })}
      </Text>
      {result ? (
        <PinoPoints
          points={result.points}
          size="large"
          unit={t('points.unit')}
          delay={POINTS_DELAY}
          accessibilityLabel={t('play.donePoints', { points: result.points })}
        />
      ) : null}
      {result?.unlocked.map((a, i) => (
        <Appear key={a.id} variant="pop" delay={AFTER_POINTS + i * 160} style={styles.unlock}>
          <View style={styles.row} testID={`unlocked-${a.id}`}>
            <RewardBadge id={a.reward.id} size={48} />
            <Text variant="label" style={styles.unlockText}>
              {t('play.doneNew', { name: t(`ach.${a.id}` as MessageKey) })}
            </Text>
          </View>
        </Appear>
      ))}
      {onNext ? (
        <Appear variant="pop" delay={AFTER_POINTS}>
          <Text variant="label" tone="brand" align="center" testID="done-sticker">
            {t('play.doneSticker')}
          </Text>
        </Appear>
      ) : null}
      <View style={dialogStyles.actions}>
        {onNext ? (
          <PrimaryButton testID="done-next" label={t('play.doneNext')} onPress={onNext} />
        ) : (
          <PrimaryButton testID="done-atelier" label={t('play.doneAtelier')} onPress={onAtelier} />
        )}
        <SecondaryButton testID="done-again" label={t('play.doneAgain')} onPress={onAgain} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  unlock: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  unlockText: { flex: 1 },
});
