import { Modal, StyleSheet, View } from "react-native";

import { Button } from "./button";
import { Enter } from "./motion";
import { Surface } from "./surface";
import { Text } from "./text";
import { scrimOpacity, space, useTheme } from "./theme";

type Action = { label: string; onPress: () => void };

type Props = {
  visible: boolean;
  title: string;
  message: string;
  /** The answer we hope for (solid button). */
  primary: Action;
  /** The other answer (quiet button). Also what the Android back button does. Omit for a plain
   *  notice with one button. */
  secondary?: Action;
};

/**
 * A small centred question with two answers. It dims the page behind it and fades in (220 ms,
 * off under Reduce Motion). It is a real modal: screen readers stay inside it. Both buttons are
 * full width, 44 pt tall, so a thumb cannot miss.
 */
export function Dialog({ visible, title, message, primary, secondary }: Props) {
  const { theme } = useTheme();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={(secondary ?? primary).onPress}
    >
      <View style={styles.centre} accessibilityViewIsModal aria-modal>
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: theme.color.bg.scrim, opacity: scrimOpacity },
          ]}
        />
        <Enter style={styles.box}>
          <Surface style={styles.card}>
            <Text variant="headline" weight="semibold" accessibilityRole="header">
              {title}
            </Text>
            <Text tone="muted">{message}</Text>
            <View style={styles.buttons}>
              <Button label={primary.label} onPress={primary.onPress} />
              {secondary ? (
                <Button
                  kind="secondary"
                  label={secondary.label}
                  onPress={secondary.onPress}
                />
              ) : null}
            </View>
          </Surface>
        </Enter>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  centre: { flex: 1, alignItems: "center", justifyContent: "center", padding: space.lg },
  box: { width: "100%", maxWidth: 420 },
  card: { gap: space.md },
  buttons: { gap: space.sm, paddingTop: space.xs },
});
