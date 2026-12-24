import type { LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { Icon } from "./icon";
import { radius, useTheme } from "./theme";

/** A rounded tile with one icon, for example the merchant's category. Decoration: the name is
 *  always written next to it, so screen readers skip it. */
export function IconTile({ icon, size = 40 }: { icon: LucideIcon; size?: number }) {
  const { theme } = useTheme();
  return (
    <View
      aria-hidden
      style={[
        styles.tile,
        { width: size, height: size, backgroundColor: theme.color.bg.fill },
      ]}
    >
      <Icon icon={icon} tone="muted" size={Math.round(size * 0.55)} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: radius.control, alignItems: "center", justifyContent: "center" },
});
