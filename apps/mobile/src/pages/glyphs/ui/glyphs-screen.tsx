import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import {
  formatDate,
  GEORGIAN_LETTERS,
  isLocaleSupported,
  type Language,
} from "@/shared/i18n";
import { fontFamily } from "@/shared/ui/fonts/font-families";
import {
  CreditCard,
  Fuel,
  Percent,
  Pill,
  ShoppingCart,
  Tag,
  Utensils,
  WifiOff,
} from "@/shared/ui/icons";
import { allColorPaths, colorAt, contrastRatio } from "@/shared/ui/theme/contrast";
import { CONTRAST_PAIRS } from "@/shared/ui/theme/contrast-pairs";
import { darkTheme, lightTheme } from "@/shared/ui/theme/themes";
import {
  minTapTarget,
  radius,
  space,
  typeScale,
  useTheme,
  type ThemePreference,
} from "@/shared/ui/theme";

// Developer check screen (not a product screen, so its labels are not translated). It exists to
// SEE things on the real phone instead of assuming them: (1) the chosen fonts draw all 33
// Georgian letters, (2) Hermes formats dates with Georgian month names, (3) the icons render,
// (4) the theme switches between light, dark and the phone's setting, and every colour pair
// meets its contrast minimum (the same list the tests check).
const SAMPLE_DATE = new Date(Date.UTC(2026, 11, 23));
const LANGUAGES: Language[] = ["ka", "en"];
const SAMPLES: Record<Language, string> = {
  ka: "აირჩიეთ თქვენი ბარათები. 5% ქეშბექი · TBC · 24 დეკემბრამდე",
  en: "Choose your cards. 5% cashback · TBC · until 24 December",
};
const ICONS = [Percent, CreditCard, Pill, ShoppingCart, Utensils, Fuel, Tag, WifiOff];
const CHOICES: ThemePreference[] = ["system", "light", "dark"];

export function GlyphsScreen() {
  const { i18n } = useTranslation();
  const { theme, name, preference, setPreference } = useTheme();
  const c = theme.color;
  const active = (i18n.language === "ka" ? "ka" : "en") satisfies Language;
  const body = { fontFamily: fontFamily(active, "regular"), color: c.text.primary };
  const heading = {
    fontFamily: fontFamily(active, "semibold"),
    fontSize: typeScale.headline.fontSize,
    color: c.text.primary,
  };

  return (
    <ScrollView
      style={{ backgroundColor: c.bg.page }}
      contentContainerStyle={styles.container}
    >
      <Text style={heading}>
        Theme: {name} (choice: {preference})
      </Text>
      <View style={styles.row}>
        {CHOICES.map((choice) => {
          const selected = choice === preference;
          return (
            <Pressable
              key={choice}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setPreference(choice)}
              style={[
                styles.choice,
                {
                  backgroundColor: selected ? c.accent : c.bg.fill,
                  borderColor: c.border.strong,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: fontFamily(active, "semibold"),
                  color: selected ? c.text.onAccent : c.text.primary,
                }}
              >
                {choice}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={heading}>Colours in this theme</Text>
      <View style={[styles.card, { backgroundColor: c.bg.surface }]}>
        {allColorPaths(theme).map((path) => (
          <View key={path} style={styles.swatchRow}>
            <View
              style={[
                styles.swatch,
                { backgroundColor: colorAt(theme, path), borderColor: c.border.strong },
              ]}
            />
            <Text style={[body, styles.swatchText]}>{path}</Text>
            <Text style={[body, { color: c.text.muted }]}>{colorAt(theme, path)}</Text>
          </View>
        ))}
      </View>

      <Text style={heading}>
        Contrast, calculated from the colours above (min / light / dark)
      </Text>
      <View style={[styles.card, { backgroundColor: c.bg.surface }]}>
        {CONTRAST_PAIRS.map((pair) => {
          const ratios = [lightTheme, darkTheme].map((t) =>
            contrastRatio(colorAt(t, pair.fg), colorAt(t, pair.bg)),
          );
          const ok = ratios.every((r) => r >= pair.min);
          return (
            <Text
              key={pair.name}
              style={[body, { fontSize: typeScale.caption.fontSize }]}
            >
              {ok ? "pass" : "FAIL"} · {pair.name}: {pair.min} / {ratios[0]!.toFixed(1)} /{" "}
              {ratios[1]!.toFixed(1)}
            </Text>
          );
        })}
      </View>

      <View style={[styles.banner, { backgroundColor: c.bg.dangerSoft }]}>
        <WifiOff size={20} color={c.danger} strokeWidth={1.75} />
        <Text style={[body, { color: c.text.danger, flex: 1 }]}>
          Error banner sample: icon, text and a soft red background.
        </Text>
      </View>

      {LANGUAGES.map((language) => (
        <View key={language} style={styles.block}>
          <Text style={{ color: c.text.muted, fontSize: typeScale.caption.fontSize }}>
            {fontFamily(language, "regular")} / semibold
          </Text>
          <Text
            style={{
              fontFamily: fontFamily(language, "semibold"),
              fontSize: 28,
              color: c.text.primary,
            }}
          >
            {SAMPLES[language]}
          </Text>
          {[17, 15, 12].map((size) => (
            <Text
              key={size}
              style={{
                fontFamily: fontFamily(language, "regular"),
                fontSize: size,
                color: c.text.primary,
              }}
            >
              {SAMPLES[language]}
            </Text>
          ))}
        </View>
      ))}

      <Text style={heading}>Georgian letters ({GEORGIAN_LETTERS.length})</Text>
      <Text
        style={{
          fontFamily: fontFamily("ka", "regular"),
          fontSize: 32,
          lineHeight: 48,
          color: c.text.primary,
        }}
      >
        {GEORGIAN_LETTERS.join(" ")}
      </Text>

      <Text style={heading}>Icons (Lucide, 24 pt, 1.75 stroke)</Text>
      <View style={styles.row}>
        {ICONS.map((Icon, index) => (
          <Icon key={index} size={24} strokeWidth={1.75} color={c.accent} />
        ))}
      </View>
      <View style={styles.row}>
        {ICONS.map((Icon, index) => (
          <Icon key={index} size={24} strokeWidth={1.75} color={c.text.primary} />
        ))}
      </View>

      <Text style={heading}>Dates (23 December 2026)</Text>
      {LANGUAGES.map((language) => (
        <Text
          key={language}
          style={{ fontFamily: fontFamily(language, "regular"), color: c.text.primary }}
        >
          {language}: {formatDate(SAMPLE_DATE, language)} (engine knows locale:{" "}
          {String(isLocaleSupported(language))})
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: space.lg, gap: space.md },
  row: { flexDirection: "row", gap: space.md, flexWrap: "wrap" },
  choice: {
    minHeight: minTapTarget,
    minWidth: minTapTarget,
    paddingHorizontal: space.lg,
    borderRadius: radius.control,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: { borderRadius: radius.card, padding: space.md, gap: space.xs },
  swatchRow: { flexDirection: "row", alignItems: "center", gap: space.sm },
  swatch: { width: 20, height: 20, borderRadius: 4, borderWidth: 1 },
  swatchText: { flex: 1 },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.control,
  },
  block: { gap: space.xs },
});
