import type { Language } from "@/shared/i18n/language";

// Two weights only (ADR 0006: regular for text, semibold for titles and the benefit).
export type FontWeight = "regular" | "semibold";

// The family names registered with the phone. They must match the keys in use-app-fonts.ts.
// English uses Inter (the FlowDesc font). Inter has none of the 33 Georgian letters, so Georgian
// uses Noto Sans Georgian, which also has Latin letters for names such as "TBC" inside a
// Georgian sentence (a test in tests/fonts.test.ts checks both facts from the font files).
const FAMILIES = {
  en: { regular: "Inter_400Regular", semibold: "Inter_600SemiBold" },
  ka: {
    regular: "NotoSansGeorgian_400Regular",
    semibold: "NotoSansGeorgian_600SemiBold",
  },
} as const satisfies Record<Language, Record<FontWeight, string>>;

/**
 * The font family for a language and weight. In React Native a custom font is chosen by its
 * family NAME (one name per weight), so use this instead of `fontWeight`, which does not
 * select a custom font's weight reliably.
 */
export function fontFamily(language: Language, weight: FontWeight): string {
  return FAMILIES[language][weight];
}

export const ALL_FONT_FAMILIES = [
  ...Object.values(FAMILIES.en),
  ...Object.values(FAMILIES.ka),
] as const;
