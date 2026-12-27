import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import type { DialItem } from '../data';
import { useTick } from '../hooks/useTick';
import { fonts, type Theme } from '../theme';

/** Angle between neighbouring numbers, in degrees. */
const STEP = 25.5;
/** Size of a resting number relative to the centred one. */
const REST_SCALE = 0.64;
/** Steps the wheel turns while the menu opens or closes. */
const OPEN_TURN = 2;
const SPRING = { damping: 20, stiffness: 170, mass: 0.9 };

const pad = (n: number) => String(n).padStart(2, '0');

type Metrics = {
  radius: number;
  centerX: number;
  centerY: number;
  gap: number;
  fontSize: number;
  captionX: number;
};

type Props = {
  items: DialItem[];
  width: number;
  height: number;
  /** Position on the wheel. Whole numbers are items; fractions are between them. */
  progress: SharedValue<number>;
  /** 0 = closed, 1 = open. */
  open: SharedValue<number>;
  colors: Theme;
  /** Called when the number already in the centre is tapped. */
  onSelect: (index: number) => void;
};

export function ArcDial({ items, width, height, progress, open, colors, onSelect }: Props) {
  // Everything scales from one unit, so the proportions hold on every screen size.
  const m = useMemo<Metrics>(() => {
    const unit = Math.min(width, height * 0.62, 520);
    return {
      radius: unit * 0.563,
      centerX: unit * -0.265,
      centerY: height * 0.517,
      gap: unit * 0.062,
      fontSize: unit * 0.17,
      captionX: unit * 0.608,
    };
  }, [width, height]);

  const last = items.length - 1;
  const [active, setActive] = useState(Math.round(progress.value));
  const start = useSharedValue(0);
  const draggedAt = useSharedValue(0);
  const position = useDerivedValue(() => progress.value - (1 - open.value) * OPEN_TURN);

  const tick = useTick();

  const onStep = (index: number) => {
    setActive(index);
    tick();
  };

  useAnimatedReaction(
    () => Math.min(last, Math.max(0, Math.round(progress.value))),
    (index, previous) => {
      if (previous !== null && index !== previous) scheduleOnRN(onStep, index);
    }
  );

  // Distance the finger travels along the arc for one step.
  const travel = m.radius * ((STEP * Math.PI) / 180);

  const pan = usePanGesture({
    activeOffsetY: [-6, 6],
    onActivate: () => {
      start.value = progress.value;
    },
    onUpdate: (e) => {
      const next = start.value - e.translationY / travel;
      // Past either end the wheel follows at a third of the speed.
      progress.set(next < 0 ? next / 3 : next > last ? last + (next - last) / 3 : next);
    },
    onDeactivate: (e) => {
      draggedAt.value = Date.now();
      const flung = progress.value - (e.velocityY * 0.12) / travel;
      const target = Math.min(last, Math.max(0, Math.round(flung)));
      progress.set(withSpring(target, { ...SPRING, velocity: -e.velocityY / travel }));
    },
  });

  const goTo = (index: number) => {
    // On web, letting go of a drag over a number also fires a press. Ignore it.
    // eslint-disable-next-line react-hooks/purity -- only runs on press, never during render
    if (Date.now() - draggedAt.value < 80) return;
    if (index === active) onSelect(index);
    else progress.set(withSpring(index, SPRING));
  };

  const arcStyle = useAnimatedStyle(() => ({
    opacity: open.value,
    transform: [{ translateX: (open.value - 1) * m.radius * 0.5 }],
  }));

  const arcWidth = m.centerX + m.radius + 2;

  return (
    <GestureDetector gesture={pan}>
      <View style={StyleSheet.absoluteFill}>
        <Animated.View style={[StyleSheet.absoluteFill, arcStyle]}>
          <Svg
            width={arcWidth}
            height={m.radius * 2 + 4}
            style={{ position: 'absolute', left: 0, top: m.centerY - m.radius - 2 }}
          >
            <Circle
              cx={m.centerX}
              cy={m.radius + 2}
              r={m.radius}
              stroke={colors.line}
              strokeWidth={1}
              fill="none"
            />
          </Svg>

          {items.map((item, i) => (
            <Spoke
              key={item.title}
              index={i}
              label={item.title}
              selected={i === active}
              position={position}
              m={m}
              colors={colors}
              onPress={() => goTo(i)}
            />
          ))}
        </Animated.View>

        {items.map((item, i) => (
          <Caption
            key={item.title}
            index={i}
            item={item}
            hidden={i !== active}
            position={position}
            open={open}
            m={m}
            colors={colors}
          />
        ))}
      </View>
    </GestureDetector>
  );
}

type SpokeProps = {
  index: number;
  label: string;
  selected: boolean;
  position: SharedValue<number>;
  m: Metrics;
  colors: Theme;
  onPress: () => void;
};

/**
 * One number and its dot, laid out along a line from the wheel's centre.
 * Rotating the line carries both around the arc.
 */
function Spoke({ index, label, selected, position, m, colors, onPress }: SpokeProps) {
  const height = m.fontSize * 1.3;

  const spoke = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(index - position.value) * STEP}deg` }],
  }));
  const number = useAnimatedStyle(() => {
    const d = Math.min(1, Math.abs(index - position.value));
    return { transform: [{ scale: interpolate(d, [0, 1], [1, REST_SCALE]) }] };
  });
  const digits = useAnimatedStyle(() => {
    const d = Math.min(1, Math.abs(index - position.value));
    return { color: interpolateColor(d, [0, 0.8], [colors.ink, colors.rest]) };
  });
  const dot = useAnimatedStyle(() => {
    const d = Math.min(1, Math.abs(index - position.value));
    return { backgroundColor: interpolateColor(d, [0, 0.8], [colors.ink, colors.rest]) };
  });

  return (
    <Animated.View
      style={[
        styles.spoke,
        {
          left: m.centerX,
          top: m.centerY - height / 2,
          width: m.radius + m.gap + m.fontSize * 1.3,
          height,
        },
        spoke,
      ]}
    >
      <Animated.View style={[styles.dot, { left: m.radius - 2.5, top: height / 2 - 2.5 }, dot]} />
      <Animated.View style={[styles.number, { left: m.radius + m.gap, height }, number]}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${index + 1}, ${label}`}
          accessibilityState={{ selected }}
        >
          <Animated.Text
            allowFontScaling={false}
            style={[
              styles.digits,
              { fontSize: m.fontSize, lineHeight: height, letterSpacing: m.fontSize * -0.04 },
              digits,
            ]}
          >
            {pad(index + 1)}
          </Animated.Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

type CaptionProps = {
  index: number;
  item: DialItem;
  hidden: boolean;
  position: SharedValue<number>;
  open: SharedValue<number>;
  m: Metrics;
  colors: Theme;
};

function Caption({ index, item, hidden, position, open, m, colors }: CaptionProps) {
  const style = useAnimatedStyle(() => {
    const offset = index - position.value;
    return {
      opacity: Math.max(0, 1 - Math.abs(offset) * 2.6) * open.value,
      transform: [{ translateY: offset * 28 }],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
      style={[styles.caption, { left: m.captionX, top: m.centerY - 100 }, style]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.captionText, { color: colors.text }]}>
        <Text style={{ color: colors.ink, fontFamily: fonts.bold }}>{item.title}</Text>
        {'\n'}
        {item.text}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  spoke: { position: 'absolute', transformOrigin: 'left center', pointerEvents: 'box-none' },
  dot: { position: 'absolute', width: 5, height: 5, borderRadius: 2.5 },
  number: { position: 'absolute', transformOrigin: 'left center' },
  digits: { fontFamily: fonts.number, includeFontPadding: false },
  caption: { position: 'absolute', right: 20, height: 200, justifyContent: 'center' },
  captionText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 19, letterSpacing: 0.2 },
});
