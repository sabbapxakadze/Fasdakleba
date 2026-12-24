import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "./icon";
import { Text } from "./text";
import { minTapTarget, space, useTheme } from "./theme";

type Props<T extends string> = {
  tabs: readonly { key: T; label: string; icon: LucideIcon }[];
  active: T;
  onChange: (key: T) => void;
};

/**
 * The bottom tab bar: an icon over a label, the active tab in the accent colour. It only draws
 * and reports taps; in slice 4.6 the navigation (expo-router) decides which screen shows. It
 * leaves room for the iPhone's home indicator at the bottom.
 */
export function TabBar<T extends string>({ tabs, active, onChange }: Props<T>) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          backgroundColor: theme.color.bg.bar,
          borderTopColor: theme.color.border.hairline,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      {tabs.map((tab) => {
        const selected = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) onChange(tab.key);
            }}
            style={({ pressed }) => [styles.tab, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Icon icon={tab.icon} tone={selected ? "accent" : "muted"} />
            <Text
              variant="caption"
              weight={selected ? "semibold" : "regular"}
              tone={selected ? "accent" : "muted"}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth },
  tab: {
    flex: 1,
    minHeight: minTapTarget,
    paddingTop: space.sm,
    paddingBottom: space.xs,
    alignItems: "center",
    gap: space.xs,
  },
});
