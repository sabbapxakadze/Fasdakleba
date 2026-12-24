import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";

import { useTheme } from "./theme";

type IconTone = "accent" | "primary" | "muted" | "danger" | "onAccent";

/**
 * Draws one of the icons from icons.ts in a theme colour. An icon is decoration unless a `label`
 * is given: then screen readers read the label; without one they skip it. The accessibility
 * props sit on a View (not on the SVG), which React Native and the web preview both handle.
 */
export function Icon({
  icon: Glyph,
  tone = "primary",
  size = 24,
  label,
}: {
  icon: LucideIcon;
  tone?: IconTone;
  size?: number;
  label?: string;
}) {
  const { theme } = useTheme();
  const color =
    tone === "primary"
      ? theme.color.text.primary
      : tone === "muted"
        ? theme.color.text.muted
        : tone === "onAccent"
          ? theme.color.text.onAccent
          : theme.color[tone];
  return (
    <View
      accessible={label !== undefined}
      aria-label={label}
      aria-hidden={label === undefined}
      role={label === undefined ? undefined : "img"}
    >
      <Glyph size={size} strokeWidth={1.75} color={color} />
    </View>
  );
}
