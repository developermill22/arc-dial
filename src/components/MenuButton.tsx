import { Pressable, StyleSheet } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

type Props = {
  open: SharedValue<number>;
  isOpen: boolean;
  color: string;
  onPress: () => void;
};

/** Two hairlines: a cross while the menu is open, a menu icon while it is closed. */
export function MenuButton({ open, isOpen, color, onPress }: Props) {
  const top = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(open.value, [0, 1], [-4, 0]) },
      { rotate: `${open.value * 45}deg` },
    ],
  }));
  const bottom = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(open.value, [0, 1], [4, 0]) },
      { rotate: `${open.value * -45}deg` },
    ],
  }));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={isOpen ? 'Close menu' : 'Open menu'}
      style={styles.button}
    >
      <Animated.View style={[styles.line, { backgroundColor: color }, top]} />
      <Animated.View style={[styles.line, { backgroundColor: color }, bottom]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  line: { position: 'absolute', width: 27, height: 1.25 },
});
