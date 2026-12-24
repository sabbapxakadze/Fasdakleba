import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";

import { EASE, NATIVE_DRIVER, duration, motionDuration, useReduceMotion } from "./motion";
import { Text } from "./text";
import { minTapTarget, radius, space, useTheme } from "./theme";

type Props<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Says what the control chooses, for screen readers (for example "Which offers to show"). */
  accessibilityLabel: string;
};

const PADDING = 2;

/**
 * Two to four choices, exactly one selected. The selected one is a solid accent block that
 * slides to the new choice (160 ms, transform only). Under Reduce Motion it jumps.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: Props<T>) {
  const { theme } = useTheme();
  const reduce = useReduceMotion();
  const c = theme.color;
  const [trackWidth, setTrackWidth] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);

  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const blockWidth = trackWidth > 0 ? (trackWidth - PADDING * 2) / options.length : 0;

  useEffect(() => {
    if (blockWidth === 0) return;
    const target = index * blockWidth;
    // The first placement is instant, so the control never slides in from the left on open.
    if (!placed.current) {
      placed.current = true;
      x.setValue(target);
      return;
    }
    const animation = Animated.timing(x, {
      toValue: target,
      duration: motionDuration(duration.state, reduce),
      easing: EASE,
      useNativeDriver: NATIVE_DRIVER,
    });
    animation.start();
    return () => animation.stop();
  }, [index, blockWidth, reduce, x]);

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      style={[styles.track, { backgroundColor: c.bg.fill }]}
    >
      <Animated.View
        pointerEvents="none"
        aria-hidden
        style={[
          styles.block,
          {
            width: blockWidth,
            backgroundColor: c.accent,
            transform: [{ translateX: x }],
          },
        ]}
      />
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) onChange(option.value);
            }}
            style={styles.segment}
          >
            <Text
              variant="subhead"
              weight={selected ? "semibold" : "regular"}
              tone={selected ? "onAccent" : "muted"}
              style={styles.label}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: "row", borderRadius: radius.control, padding: PADDING },
  block: {
    position: "absolute",
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
    borderRadius: radius.control - 2,
  },
  segment: {
    flex: 1,
    minHeight: minTapTarget,
    paddingHorizontal: space.sm,
    borderRadius: radius.control - 2,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { textAlign: "center" },
});
