import {
  FREE_PAGES,
  WORLD_PAGES,
  addStamp,
  canAddStamp,
  canTransform,
  pulsingSlots,
  removeStamp,
  STAMP_SIZE,
  trayTurn,
  turnOnce,
  updateStamp,
  type Slot,
  type Stamp,
  type StickerId,
} from '@puzzle-studio/sticker-book';
import { Icon, IconButton, Screen, SegmentedControl, Text, spacing } from '@puzzle-studio/ui';
import { useRouter } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { useFeedback, useVoice } from '@/features/feedback/useFeedback';
import { t } from '@/i18n';
import { useSettings } from '@/store/settings';
import { useStickerBook } from '@/store/stickers';

import { stickerArt } from './art';
import type { DropOutcome } from './DragSticker';
import { FreePageView } from './FreePageView';
import { PinoSays, type Say } from './PinoSays';
import { StickerTray } from './StickerTray';
import { dropOnWorldPage } from './dropOnWorldPage';
import { WorldPageView } from './WorldPageView';

type Tab = 'world' | 'free';
const WORLD = WORLD_PAGES[0]!; // stage K3: the farm page (packages/sticker-book)
const FREE = FREE_PAGES[0]!;
const TRAY_SIZE = 60;
/** Header, tabs, Pino and the tray (two rows) – the page gets the rest of a phone screen. */
const CHROME = 470;

/**
 * Sticker book (concept 3 §11, stage K3): the farm page with dashed silhouettes – stickers are
 * pulled in like puzzle pieces and the page comes alive when it is full – and a free page where
 * every sticker can be stuck as often as wanted.
 */
export function StickerBookScreen() {
  const router = useRouter();
  const { settings } = useSettings();
  const profile = settings.profile;
  const book = useStickerBook();
  const sound = useFeedback();
  const speak = useVoice();
  const win = useWindowDimensions();
  const [tab, setTab] = useState<Tab>('world');
  const [lifted, setLifted] = useState<StickerId | null>(null);
  const [turns, setTurns] = useState<Record<string, number>>({});
  const [say, setSay] = useState<Say | null>(null);
  const [aliveSeq, setAliveSeq] = useState(0);
  const [burst, setBurst] = useState<{ x: number; y: number; size: number; seq: number } | null>(null);
  const clearSay = useCallback(() => setSay(null), []);
  const pageRef = useRef<ComponentRef<typeof View>>(null);
  const rect = useRef<{ x: number; y: number; w: number; h: number } | null>(null);

  const width = Math.min(win.width - spacing.md * 2, Math.max(240, (win.height - CHROME) * WORLD.aspect));
  const stuck = book.stuck(WORLD.id);
  const stamps = book.stamps(FREE.id);
  const turnOf = (id: StickerId) => turns[id] ?? trayTurn(id, profile);
  const ownSlot = (id: StickerId) => WORLD.slots.find((s) => s.sticker === id && !stuck.has(s.id));
  const owned = book.owned.filter((id) => stickerArt(id));
  const items =
    tab === 'world'
      ? owned.flatMap((id) => {
          const slot = ownSlot(id);
          return slot ? [{ id, turn: turnOf(id), liftSize: slot.size * width }] : [];
        })
      : owned.map((id) => ({ id, turn: 0, liftSize: STAMP_SIZE * width }));

  const save = (next: readonly Stamp[]) =>
    void book.setStamps(FREE.id, next).catch(() => setSay({ key: 'stickers.saveFailed' }));

  const measure = () =>
    pageRef.current?.measureInWindow((x, y, w, h) => {
      rect.current = { x, y, w, h };
    });

  const onDrop = (id: StickerId, x: number, y: number): DropOutcome => {
    const outcome = drop(id, x, y);
    sound(outcome === 'placed' ? (tab === 'free' ? 'pop' : 'stick') : outcome);
    return outcome;
  };

  const drop = (id: StickerId, x: number, y: number): DropOutcome => {
    setLifted(null);
    const r = rect.current;
    if (!r) return 'back';
    const at = { x: (x - r.x) / r.w, y: (y - r.y) / r.h };
    if (tab === 'free') {
      if (at.x < 0 || at.x > 1 || at.y < 0 || at.y > 1) return 'back';
      if (!canAddStamp(stamps)) {
        setSay({ key: 'stickers.freeFull' });
        return 'back';
      }
      save(addStamp(stamps, id, at));
      return 'placed';
    }
    return dropOnWorldPage({
      page: WORLD,
      stuck,
      id,
      at,
      turn: turnOf(id),
      profile,
      width,
      book,
      setSay,
      setBurst,
      setAliveSeq,
      sound,
    });
  };

  const onSlotPress = (slot: Slot) => {
    const art = stickerArt(slot.sticker);
    if (!art) return;
    const name = t(art.nameKey);
    if (stuck.has(slot.id)) {
      setSay({ key: 'stickers.thisIs', params: { name } });
      speak(art.voice);
    } else if (owned.includes(slot.sticker)) setSay({ key: 'stickers.pullHere', params: { name } });
    else setSay({ key: 'stickers.notYet', params: { name } });
  };

  const left = WORLD.slots.length - stuck.size;
  const idle: Say =
    tab === 'free'
      ? { key: canTransform(profile) ? 'stickers.freeHintTwist' : 'stickers.freeHint' }
      : left === 0
        ? { key: 'stickers.full' }
        : { key: 'stickers.left', params: { n: left } };

  return (
    <Screen decor="meadow" contentStyle={styles.content}>
      <View style={styles.header}>
        <IconButton
          testID="stickers-back"
          accessibilityLabel={t('crop.back')}
          icon={<Icon name="back" />}
          onPress={() => router.back()}
        />
        <Text variant="title1" accessibilityRole="header">
          {t('stickers.title')}
        </Text>
      </View>
      <SegmentedControl
        segments={[
          { key: 'world', label: t('stickers.pageFarm') },
          { key: 'free', label: t('stickers.pageFree') },
        ]}
        value={tab}
        onChange={(k) => {
          setTab(k);
          setSay(null);
        }}
        testIDPrefix="stickers"
      />
      <PinoSays say={say} idle={idle} onDone={clearSay} />
      <View ref={pageRef} onLayout={measure} style={styles.page}>
        {tab === 'world' ? (
          <WorldPageView
            page={WORLD}
            width={width}
            stuck={stuck}
            pulsing={new Set(lifted ? pulsingSlots(WORLD, stuck, lifted, profile).map((s) => s.id) : [])}
            aliveSeq={aliveSeq}
            burst={burst}
            onSlotPress={onSlotPress}
          />
        ) : (
          <FreePageView
            width={width}
            aspect={FREE.aspect}
            stamps={stamps}
            transform={canTransform(profile)}
            onChange={(sid, change) => {
              if (!change) sound('back');
              save(change ? updateStamp(stamps, sid, change) : removeStamp(stamps, sid));
            }}
          />
        )}
      </View>
      <StickerTray
        items={items}
        size={TRAY_SIZE}
        empty={t(tab === 'world' && owned.length > 0 ? 'stickers.trayDone' : 'stickers.trayEmpty')}
        onLift={(id) => {
          sound('lift');
          measure();
          setLifted(id);
        }}
        onDrop={onDrop}
        onTap={(id) => {
          // pros turn a sticker by tapping it; everyone else hears what it is
          if (tab === 'world' && profile === 'pro') setTurns((m) => ({ ...m, [id]: turnOnce(turnOf(id)) }));
          else {
            const art = stickerArt(id);
            if (art) speak(art.voice);
          }
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  page: { alignSelf: 'center' },
});
