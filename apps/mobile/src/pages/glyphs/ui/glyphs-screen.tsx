import { ScrollView, StyleSheet, Text, View } from "react-native";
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

// Developer check screen (not a product screen, so its labels are not translated). It exists to
// SEE things on the real phone instead of assuming them: (1) the chosen fonts draw all 33
// Georgian letters, (2) Hermes formats dates with Georgian month names, (3) the icons render.
const SAMPLE_DATE = new Date(Date.UTC(2026, 11, 23));
const LANGUAGES: Language[] = ["ka", "en"];
const SAMPLES: Record<Language, string> = {
  ka: "აირჩიეთ თქვენი ბარათები. 5% ქეშბექი · TBC · 24 დეკემბრამდე",
  en: "Choose your cards. 5% cashback · TBC · until 24 December",
};
const ICONS = [Percent, CreditCard, Pill, ShoppingCart, Utensils, Fuel, Tag, WifiOff];

export function GlyphsScreen() {
  const { i18n } = useTranslation();
  const active = (i18n.language === "ka" ? "ka" : "en") satisfies Language;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Active font: {fontFamily(active, "regular")}</Text>

      {LANGUAGES.map((language) => (
        <View key={language} style={styles.block}>
          <Text style={styles.label}>{fontFamily(language, "regular")} / semibold</Text>
          <Text style={{ fontFamily: fontFamily(language, "semibold"), fontSize: 28 }}>
            {SAMPLES[language]}
          </Text>
          <Text style={{ fontFamily: fontFamily(language, "regular"), fontSize: 17 }}>
            {SAMPLES[language]}
          </Text>
          <Text style={{ fontFamily: fontFamily(language, "regular"), fontSize: 15 }}>
            {SAMPLES[language]}
          </Text>
          <Text style={{ fontFamily: fontFamily(language, "regular"), fontSize: 12 }}>
            {SAMPLES[language]}
          </Text>
        </View>
      ))}

      <Text style={styles.heading}>Georgian letters ({GEORGIAN_LETTERS.length})</Text>
      <Text
        style={{ fontFamily: fontFamily("ka", "regular"), fontSize: 32, lineHeight: 48 }}
      >
        {GEORGIAN_LETTERS.join(" ")}
      </Text>
      <Text
        style={{ fontFamily: fontFamily("ka", "semibold"), fontSize: 32, lineHeight: 48 }}
      >
        {GEORGIAN_LETTERS.join(" ")}
      </Text>

      <Text style={styles.heading}>Icons (Lucide, 24 pt, 1.75 stroke)</Text>
      <View style={styles.icons}>
        {ICONS.map((Icon, index) => (
          <Icon key={index} size={24} strokeWidth={1.75} color="#a61e3c" />
        ))}
      </View>
      <View style={styles.icons}>
        {ICONS.map((Icon, index) => (
          <Icon key={index} size={24} strokeWidth={1.75} color="#111113" />
        ))}
      </View>

      <Text style={styles.heading}>Dates (23 December 2026)</Text>
      {LANGUAGES.map((language) => (
        <Text key={language} style={{ fontFamily: fontFamily(language, "regular") }}>
          {language}: {formatDate(SAMPLE_DATE, language)} (engine knows locale:{" "}
          {String(isLocaleSupported(language))})
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  heading: { fontSize: 18, fontWeight: "600" },
  label: { fontSize: 12, color: "#5b5b63" },
  block: { gap: 4 },
  icons: { flexDirection: "row", gap: 14 },
});
