import { useTranslation } from "react-i18next";
import { Text as NativeText, type TextProps } from "react-native";

import { pickLanguage } from "@/shared/i18n/language";

import { fontFamily, type FontWeight } from "./fonts/font-families";
import { typeScale, useTheme, type Theme } from "./theme";

export type TextTone = keyof Theme["color"]["text"];

type Props = TextProps & {
  variant?: keyof typeof typeScale;
  tone?: TextTone;
  weight?: FontWeight;
};

/**
 * The only way to draw text outside this folder (a lint rule enforces it). It picks the font for
 * the current language, the colour from the theme and the size from the type scale, so no screen
 * repeats those choices. Text grows with the phone's text-size setting (React Native default).
 */
export function Text({
  variant = "body",
  tone = "primary",
  weight = "regular",
  style,
  ...rest
}: Props) {
  const { theme } = useTheme();
  const { i18n } = useTranslation();
  const language = pickLanguage(i18n.language);
  return (
    <NativeText
      {...rest}
      style={[
        {
          fontFamily: fontFamily(language, weight),
          color: theme.color.text[tone],
          ...typeScale[variant],
        },
        style,
      ]}
    />
  );
}
