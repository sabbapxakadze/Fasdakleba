import { StyleSheet, View, type ViewProps } from "react-native";

import { radius, space, useTheme } from "./theme";

/** A card: the raised white (or dark grey) area that holds one thing, such as an offer. */
export function Surface({ style, ...rest }: ViewProps) {
  const { theme } = useTheme();
  return (
    <View
      {...rest}
      style={[
        styles.card,
        {
          backgroundColor: theme.color.bg.surface,
          borderColor: theme.color.border.hairline,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space.lg,
  },
});
