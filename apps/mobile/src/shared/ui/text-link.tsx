import { StyleSheet } from "react-native";

import { PressableScale } from "./motion";

import { Text } from "./text";
import { minTapTarget } from "./theme";

/** A tappable text link (for example "Source"). At least 44 pt tall. */
export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale accessibilityRole="link" onPress={onPress} style={styles.link}>
      <Text variant="subhead" tone="link" weight="semibold">
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: minTapTarget, justifyContent: "center", alignSelf: "flex-start" },
});
