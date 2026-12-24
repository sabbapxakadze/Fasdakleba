import { StyleSheet, View } from "react-native";

import { Text } from "./text";
import { radius, space, useTheme } from "./theme";

/** The one highlighted thing on an offer, for example "5% cashback". */
export function BenefitChip({ children }: { children: string }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.chip, { backgroundColor: theme.color.bg.accentSoft }]}>
      <Text variant="subhead" weight="semibold" tone="accent">
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: "flex-start",
    borderRadius: radius.chip,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
  },
});
