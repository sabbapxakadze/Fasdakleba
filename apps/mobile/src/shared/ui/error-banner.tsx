import { StyleSheet, View } from "react-native";

import { Button } from "./button";
import { Icon } from "./icon";
import { CircleAlert } from "./icons";
import { Enter } from "./motion";
import { Text } from "./text";
import { radius, space, useTheme } from "./theme";

type Props = {
  message: string;
  /** Both together, or neither: a retry button needs its own (translated) label. */
  retry?: { label: string; onPress: () => void };
};

/** A plain error message. It always has an icon AND text, never colour alone. */
export function ErrorBanner({ message, retry }: Props) {
  const { theme } = useTheme();
  return (
    <Enter style={[styles.banner, { backgroundColor: theme.color.bg.dangerSoft }]}>
      <View accessibilityRole="alert" style={styles.inner}>
        <View style={styles.row}>
          <Icon icon={CircleAlert} tone="danger" size={20} />
          <Text variant="subhead" tone="danger" style={styles.message}>
            {message}
          </Text>
        </View>
        {retry ? (
          <Button kind="secondary" label={retry.label} onPress={retry.onPress} />
        ) : null}
      </View>
    </Enter>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: radius.control, padding: space.md, gap: space.md },
  inner: { gap: space.md },
  row: { flexDirection: "row", alignItems: "flex-start", gap: space.sm },
  message: { flex: 1 },
});
