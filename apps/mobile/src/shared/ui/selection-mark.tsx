import { StyleSheet, View } from "react-native";

import { Icon } from "./icon";
import { Check } from "./icons";
import { useTheme } from "./theme";

const SIZE = 24;

/** The round select mark of a row. The row itself says "selected" to screen readers (ListRow's
 *  `selected`), so this is only the picture. */
export function SelectionMark({ selected }: { selected: boolean }) {
  const { theme } = useTheme();
  return (
    <View
      aria-hidden
      style={[
        styles.mark,
        selected
          ? { backgroundColor: theme.color.accent, borderColor: theme.color.accent }
          : { borderColor: theme.color.border.strong },
      ]}
    >
      {selected ? <Icon icon={Check} tone="onAccent" size={16} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
