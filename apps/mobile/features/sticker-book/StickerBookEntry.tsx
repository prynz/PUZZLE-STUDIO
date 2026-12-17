import { WORLD_PAGES } from '@puzzle-studio/sticker-book';
import { ImageTile, PrimaryButton, Section, Text } from '@puzzle-studio/ui';
import { useRouter } from 'expo-router';

import { t } from '@/i18n';
import { useStickerBook } from '@/store/stickers';

import { SCENES } from './art';

const FARM = WORLD_PAGES[0]!;

/** Door to the sticker book on the album tab: the farm scene, how full it is and "open". */
export function StickerBookEntry() {
  const router = useRouter();
  const { stuck } = useStickerBook();
  const scene = SCENES[FARM.id];
  return (
    <Section
      tone="yellow"
      title={t('stickers.title')}
      aside={
        <Text variant="caption" tone="brand" testID="sticker-entry-count">
          {t('awards.albumCount', { n: stuck(FARM.id).size, total: FARM.slots.length })}
        </Text>
      }
    >
      {scene !== undefined ? (
        <ImageTile source={scene} aspect={FARM.aspect} accessibilityLabel={t('stickers.pageFarm')} />
      ) : null}
      <Text variant="body">{t('stickers.openHint')}</Text>
      <PrimaryButton testID="open-stickers" label={t('stickers.open')} onPress={() => router.push('/sticker-book')} />
    </Section>
  );
}
