import type { StickerId } from '@puzzle-studio/sticker-book';
import { Section, Text, spacing } from '@puzzle-studio/ui';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';

import { stickerArt } from './art';
import { DragSticker, type DropOutcome } from './DragSticker';

export interface TrayItem {
  id: StickerId;
  turn: number;
  /** Size on the page while lifted. */
  liftSize: number;
}

export interface StickerTrayProps {
  items: readonly TrayItem[];
  size: number;
  empty: string;
  onLift: (id: StickerId) => void;
  onDrop: (id: StickerId, x: number, y: number) => DropOutcome;
  onTap: (id: StickerId) => void;
}

/** The child's stickers below the page – pulled up onto it like puzzle pieces. */
export function StickerTray({ items, size, empty, onLift, onDrop, onTap }: StickerTrayProps) {
  return (
    <Section tone="yellow">
      {items.length === 0 ? (
        <Text variant="body" testID="tray-empty">
          {empty}
        </Text>
      ) : (
        <View style={styles.row} accessibilityLabel={t('stickers.tray')}>
          {items.map((item) => {
            const art = stickerArt(item.id);
            if (!art) return null;
            return (
              <DragSticker
                key={item.id}
                testID={`tray-${item.id}`}
                art={art.art}
                label={t(art.nameKey)}
                size={size}
                turn={item.turn}
                liftSize={item.liftSize}
                onLift={() => onLift(item.id)}
                onDrop={(x, y) => onDrop(item.id, x, y)}
                onTap={() => onTap(item.id)}
              />
            );
          })}
        </View>
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
});
