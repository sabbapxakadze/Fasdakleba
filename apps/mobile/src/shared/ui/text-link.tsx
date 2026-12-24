import { Pressable, StyleSheet } from "react-native";

import { Text } from "./text";
import { minTapTarget } from "./theme";

/** A tappable text link (for example "Source"). At least 44 pt tall. */
export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      style={({ pressed }) => [styles.link, { opacity: pressed ? 0.7 : 1 }]}
    >
      <Text variant="subhead" tone="link" weight="semibold">
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: minTapTarget, justifyContent: "center", alignSelf: "flex-start" },
});
