import { StyleSheet, View } from "react-native";

import { Text } from "./text";
import { radius, space, useTheme } from "./theme";

/** Marks fake development data so it is never mistaken for a real offer. Quiet on purpose. */
export function SampleTag({ children }: { children: string }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.tag, { backgroundColor: theme.color.bg.sample }]}>
      <Text variant="caption" tone="sample">
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: "flex-start",
    borderRadius: radius.chip,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
  },
});
