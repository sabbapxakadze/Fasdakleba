import { Pressable, StyleSheet, View } from "react-native";

import { Text } from "./text";
import { minTapTarget, radius, space, useTheme } from "./theme";

type Props<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Says what the control chooses, for screen readers (for example "Which offers to show"). */
  accessibilityLabel: string;
};

/** Two to four choices, exactly one selected. The selected one is a solid accent block. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: Props<T>) {
  const { theme } = useTheme();
  const c = theme.color;
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, { backgroundColor: c.bg.fill }]}
    >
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
            style={[styles.segment, selected ? { backgroundColor: c.accent } : null]}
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
  track: { flexDirection: "row", borderRadius: radius.control, padding: 2 },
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
