import { useEventListener } from 'expo';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useCallback, useEffect, useRef } from 'react';
import { Appear } from '@puzzle-studio/ui';
import { StyleSheet, View } from 'react-native';

/** Longest a film may take before the app moves on anyway (films are 5 s). */
const MAX_MS = 12000;
/** A film that has not started after this long is blocked (e.g. power saving) – move on. */
const STALL_MS = 3500;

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
    // the view is mounted now: start again (a play() inside the setup runs before the view exists;
    // mobile browsers only load the film once play() is called, so waiting for "ready" never ends)
    if (!player.playing) player.play();
    const stall = setTimeout(() => {
      // still loading is fine (slow connection) – the MAX_MS limit covers that
      if (!player.playing && player.currentTime <= 0.05 && player.status !== 'loading') finish();
    }, STALL_MS);
    const timer = setTimeout(finish, MAX_MS);
    return () => {
      clearTimeout(stall);
      clearTimeout(timer);
    };
  }, [finish, player]);

  return (
    <View style={[styles.box, rect]} pointerEvents="none" testID="picture-animation">
      <Appear variant="fade" style={StyleSheet.absoluteFill}>
        <VideoView
          player={player}
          style={styles.film}
          contentFit="cover"
          nativeControls={false}
          // phones: play inside the page, not fullscreen (iOS Safari refuses autoplay otherwise)
          playsInline
          // Android: a SurfaceView ignores the fade-in and the clipping – draw into a texture
          surfaceType="textureView"
          allowsPictureInPicture={false}
          accessible={false}
        />
      </Appear>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', overflow: 'hidden' },
  // explicit size: on the web the <video> would otherwise keep its own pixel size
  film: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
});
