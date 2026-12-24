import { Pressable, StyleSheet } from "react-native";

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
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      // Press state: an instant change, no hover (there is no hover on a phone). Motion is 4.5.
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: solid ? c.accent : c.bg.fill, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text
        variant="headline"
        weight="semibold"
        tone={disabled ? "muted" : solid ? "onAccent" : "primary"}
      >
        {label}
      </Text>
    </Pressable>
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
