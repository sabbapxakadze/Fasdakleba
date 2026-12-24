import { StyleSheet, View, type ViewProps } from "react-native";

import { useTheme } from "./theme";

/** The page behind everything on a screen: fills it and paints the theme's page colour. */
export function Screen({ style, ...rest }: ViewProps) {
  const { theme } = useTheme();
  return (
    <View
      {...rest}
      style={[styles.screen, { backgroundColor: theme.color.bg.page }, style]}
    />
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 } });
