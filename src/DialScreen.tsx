import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArcDial } from './components/ArcDial';
import { MenuButton } from './components/MenuButton';
import { BRAND, FOOTER, INITIAL_INDEX, ITEMS } from './data';
import { fonts, useTheme } from './theme';

export function DialScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [isOpen, setIsOpen] = useState(true);
  const [selected, setSelected] = useState(INITIAL_INDEX);

  const progress = useSharedValue(INITIAL_INDEX);
  const open = useSharedValue(1);

  const toggle = (next: boolean) => {
    setIsOpen(next);
    open.value = withSpring(next ? 1 : 0, { damping: 24, stiffness: 140, overshootClamping: true });
  };

  const close = () => {
    setSelected(Math.min(ITEMS.length - 1, Math.max(0, Math.round(progress.value))));
    toggle(false);
  };

  const detail = useAnimatedStyle(() => ({
    opacity: 1 - open.value,
    transform: [{ translateX: open.value * 40 }],
  }));

  const item = ITEMS[selected];

  return (
    <View
      style={[styles.screen, { backgroundColor: colors.background }]}
      onLayout={(e) => setSize(e.nativeEvent.layout)}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <Animated.View
        accessibilityElementsHidden={isOpen}
        importantForAccessibility={isOpen ? 'no-hide-descendants' : 'auto'}
        style={[styles.detail, { pointerEvents: 'none' }, detail]}
      >
        {/* Android throws on fontSize 0 with letterSpacing, so wait for the first layout. */}
        {size.width > 0 && (
          <Text
            allowFontScaling={false}
            style={[styles.detailNumber, { color: colors.ink, fontSize: Math.min(size.width, 520) * 0.44 }]}
          >
            {String(selected + 1).padStart(2, '0')}
          </Text>
        )}
        <Text style={[styles.detailTitle, { color: colors.ink }]}>{item.title}</Text>
        <Text style={[styles.detailText, { color: colors.text }]}>{item.text}</Text>
      </Animated.View>

      <View
        style={[StyleSheet.absoluteFill, { pointerEvents: isOpen ? 'auto' : 'none' }]}
        accessibilityElementsHidden={!isOpen}
        importantForAccessibility={isOpen ? 'auto' : 'no-hide-descendants'}
      >
        {size.width > 0 && (
          <ArcDial
            items={ITEMS}
            width={size.width}
            height={size.height}
            progress={progress}
            open={open}
            colors={colors}
            onSelect={close}
          />
        )}
      </View>

      <View style={[styles.header, { top: insets.top + 8 }]}>
        <Text style={[styles.brand, { color: colors.ink }]}>{BRAND}</Text>
        <MenuButton
          open={open}
          isOpen={isOpen}
          color={colors.ink}
          onPress={() => (isOpen ? close() : toggle(true))}
        />
      </View>

      <View style={[styles.footer, { bottom: insets.bottom + 20 }]}>
        <View style={styles.credit}>
          <Text style={[styles.small, { color: colors.text }]}>{FOOTER.label}</Text>
          <View style={[styles.rule, { backgroundColor: colors.rest }]} />
          <Text style={[styles.small, { color: colors.ink }]}>{FOOTER.name}</Text>
        </View>
        <Text style={[styles.small, { color: colors.text }]}>{FOOTER.note}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  header: {
    position: 'absolute',
    left: 24,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    pointerEvents: 'box-none',
  },
  brand: { fontFamily: fonts.bold, fontSize: 21, letterSpacing: 3 },
  footer: { position: 'absolute', right: 24, alignItems: 'flex-end', gap: 2, pointerEvents: 'none' },
  credit: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rule: { width: 28, height: 1 },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, letterSpacing: 0.3 },
  detail: { ...StyleSheet.absoluteFill, justifyContent: 'center', paddingHorizontal: 24 },
  detailNumber: { fontFamily: fonts.number, letterSpacing: -10, marginLeft: -6, includeFontPadding: false },
  detailTitle: { fontFamily: fonts.bold, fontSize: 28, letterSpacing: 0.2 },
  detailText: { fontFamily: fonts.light, fontSize: 20, lineHeight: 28, maxWidth: 280, marginTop: 4 },
});
