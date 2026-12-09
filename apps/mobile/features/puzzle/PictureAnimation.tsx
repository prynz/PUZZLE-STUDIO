import { useEventListener } from 'expo';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useCallback, useEffect, useRef } from 'react';
import { Appear } from '@puzzle-studio/ui';
import { StyleSheet, View } from 'react-native';

/** Longest a film may take before the app moves on anyway (films are 5 s). */
const MAX_MS = 12000;

export interface PictureAnimationProps {
  source: number;
  /** Where the finished picture lies on screen – the film covers it exactly. */
  rect: { left: number; top: number; width: number; height: number };
  /** The film has ended (or could not be played) – now the celebration may follow. */
  onDone: () => void;
}

/**
 * The finished picture comes alive: plays the bundled film once, without sound and without
 * controls, exactly over the board. Ends by itself; a broken film never blocks the child.
 */
export function PictureAnimation({ source, rect, onDone }: PictureAnimationProps) {
  const done = useRef(false);
  const notify = useRef(onDone);
  useEffect(() => {
    notify.current = onDone;
  }, [onDone]);
  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    notify.current();
  }, []);
  const player = useVideoPlayer(source, (p) => {
    p.loop = false;
    p.muted = true;
    p.play();
  });
  useEventListener(player, 'playToEnd', finish);
  useEventListener(player, 'statusChange', ({ status }) => {
    // start as soon as the film is loaded (on the web a play() before that is ignored)
    if (status === 'readyToPlay' && !player.playing && !done.current) player.play();
    if (status === 'error') finish();
  });
  useEffect(() => {
    const timer = setTimeout(finish, MAX_MS);
    return () => clearTimeout(timer);
  }, [finish]);

  return (
    <View style={[styles.box, rect]} pointerEvents="none" testID="picture-animation">
      <Appear variant="fade" style={StyleSheet.absoluteFill}>
        <VideoView player={player} style={styles.film} contentFit="cover" nativeControls={false} accessible={false} />
      </Appear>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', overflow: 'hidden' },
  // explicit size: on the web the <video> would otherwise keep its own pixel size
  film: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
});
