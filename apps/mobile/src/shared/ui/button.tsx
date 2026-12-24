import { StyleSheet } from "react-native";

import { PressableScale } from "./motion";

import { Text } from "./text";
import { minTapTarget, radius, space, useTheme } from "./theme";

type Props = {
  label: string;
  onPress: () => void;
  /** primary: the one main action on a screen. secondary: everything else. */
  kind?: "primary" | "secondary";
  disabled?: boolean;
};

export function Button({ label, onPress, kind = "primary", disabled = false }: Props) {
  const { theme } = useTheme();
  const c = theme.color;
  const solid = kind === "primary" && !disabled;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      // Press state: a 120 ms fade and tiny shrink (no hover on a phone).
      style={[styles.base, { backgroundColor: solid ? c.accent : c.bg.fill }]}
    >
      <Text
        variant="headline"
        weight="semibold"
        tone={disabled ? "muted" : solid ? "onAccent" : "primary"}
      >
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTapTarget,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.control,
    alignItems: "center",
    justifyContent: "center",
  },
});
