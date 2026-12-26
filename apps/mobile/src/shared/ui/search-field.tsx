import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import { pickLanguage } from "@/shared/i18n/language";
import { useTranslation } from "react-i18next";

import { fontFamily } from "./fonts/font-families";
import { Icon } from "./icon";
import * as icons from "./icons";
import { PressableScale } from "./motion";
import { minTapTarget, radius, space, typeScale, useTheme } from "./theme";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  /** Says what the field is for, for screen readers (for example "Search offers"). */
  accessibilityLabel: string;
  /** Names the clear button for screen readers. */
  clearLabel: string;
  /** The longest text the field accepts. */
  maxLength: number;
};

/**
 * A one-line search field: a magnifier, the text, and a clear button once something is typed.
 * It draws no result of its own; the screen decides when to ask. The font follows the app
 * language so Georgian letters use a font that has them, the height is at least the 44 pt tap
 * target, and the accent ring shows while the field has focus.
 */
export function SearchField({
  value,
  onChangeText,
  placeholder,
  accessibilityLabel,
  clearLabel,
  maxLength,
}: Props) {
  const { theme } = useTheme();
  const { i18n } = useTranslation();
  const language = pickLanguage(i18n.language);
  const [focused, setFocused] = useState(false);
  const c = theme.color;

  return (
    <View
      style={[
        styles.box,
        {
          backgroundColor: c.bg.fill,
          borderColor: focused ? c.accent : "transparent",
        },
      ]}
    >
      <Icon icon={icons.Search} tone="muted" size={20} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.text.muted}
        accessibilityLabel={accessibilityLabel}
        maxLength={maxLength}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          { color: c.text.primary, fontFamily: fontFamily(language, "regular") },
        ]}
      />
      {value.length > 0 ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
          onPress={() => onChangeText("")}
          hitSlop={space.sm}
          style={styles.clear}
        >
          <Icon icon={icons.X} tone="muted" size={18} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    minHeight: minTapTarget,
    paddingLeft: space.md,
    borderRadius: radius.control,
    borderWidth: 2,
  },
  input: {
    flex: 1,
    minHeight: minTapTarget,
    ...typeScale.body,
    // Removes the browser's own focus outline in the web preview: the box draws the ring.
    outlineStyle: "none",
  } as object,
  clear: {
    width: minTapTarget,
    height: minTapTarget,
    alignItems: "center",
    justifyContent: "center",
  },
});
