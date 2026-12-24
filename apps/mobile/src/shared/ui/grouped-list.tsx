import { Children, Fragment, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { PressableScale } from "./motion";

import { Text } from "./text";
import { minTapTarget, radius, space, useTheme } from "./theme";

/**
 * Rows grouped in one rounded block, with a hairline between rows (the iOS "grouped list").
 * `title` is a small heading above the block.
 */
export function GroupedList({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  const { theme } = useTheme();
  const rows = Children.toArray(children);
  return (
    <View style={styles.wrap}>
      {title ? (
        <Text
          variant="footnote"
          tone="muted"
          accessibilityRole="header"
          style={styles.title}
        >
          {title}
        </Text>
      ) : null}
      <View style={[styles.block, { backgroundColor: theme.color.bg.surface }]}>
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? (
              <View
                style={[
                  styles.hairline,
                  { backgroundColor: theme.color.border.hairline },
                ]}
              />
            ) : null}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

type RowProps = {
  children: ReactNode;
  /** Makes the whole row a button. Leave it out for a plain row. */
  onPress?: () => void;
  /** Reads "selected" to screen readers (for example a chosen card). */
  selected?: boolean;
  accessibilityLabel?: string;
};

export function ListRow({ children, onPress, selected, accessibilityLabel }: RowProps) {
  if (!onPress) return <View style={styles.row}>{children}</View>;
  return (
    <PressableScale
      scaleTo={1}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={styles.row}
    >
      {children}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  title: { paddingHorizontal: space.lg },
  block: { borderRadius: radius.card, overflow: "hidden" },
  hairline: { height: StyleSheet.hairlineWidth, marginLeft: space.lg },
  row: {
    minHeight: minTapTarget,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
  },
});
