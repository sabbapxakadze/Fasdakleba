import { StyleSheet } from "react-native";

import { PressableScale } from "./motion";
import { Text } from "./text";
import { minTapTarget, radius, space, useTheme } from "./theme";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

/**
 * A pill that turns a filter on or off. Selected is the soft accent fill with accent text (the
 * benefit chip's pair, so it does not compete with the solid segmented control above or below it);
 * not selected is the quiet grey fill. Use inside a group with
 * `accessibilityRole="radiogroup"` when only one can be selected. At least 44 pt tall.
 */
export function FilterChip({ label, selected, onPress }: Props) {
  const { theme } = useTheme();
  const c = theme.color;
  return (
    <PressableScale
      accessibilityRole="radio"
      aria-checked={selected}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: selected ? c.bg.accentSoft : c.bg.fill }]}
    >
      <Text
        variant="subhead"
        weight={selected ? "semibold" : "regular"}
        tone={selected ? "accent" : "muted"}
      >
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: minTapTarget,
    paddingHorizontal: space.lg,
    borderRadius: radius.control,
    alignItems: "center",
    justifyContent: "center",
  },
});
