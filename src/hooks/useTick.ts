import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

const TICK = require('../../assets/sounds/tick.wav');

function vibrate() {
  if (Platform.OS === 'web') return;
  // Segment_Tick is made for stepping through choices, but needs Android 14.
  const feedback =
    Platform.OS === 'android' && Platform.Version >= 34
      ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Segment_Tick)
      : Haptics.selectionAsync();
  feedback.catch(() => {});
}

/** Returns a function that plays one click: a short sound and a vibration. */
export function useTick() {
  // Two players take turns, so a fast spin does not cut off the previous click.
  const first = useAudioPlayer(TICK);
  const second = useAudioPlayer(TICK);
  const turn = useRef(0);

  useEffect(() => {
    // Stay quiet when the phone is silenced, and leave other apps' music playing.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  }, []);

  return () => {
    vibrate();
    const player = turn.current++ % 2 === 0 ? first : second;
    player.seekTo(0).catch(() => {});
    player.play();
  };
}
