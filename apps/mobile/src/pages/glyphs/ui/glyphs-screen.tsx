import { ScrollView, StyleSheet, Text } from "react-native";

import {
  formatDate,
  GEORGIAN_LETTERS,
  isLocaleSupported,
  type Language,
} from "@/shared/i18n";

// Developer check screen (not a product screen, so its labels are not translated). It exists to
// SEE two things on the real phone instead of assuming them: (1) the system font draws all 33
// Georgian letters, (2) Hermes formats dates with Georgian month names.
const SAMPLE_DATE = new Date(Date.UTC(2026, 11, 23));
const LANGUAGES: Language[] = ["ka", "en"];

export function GlyphsScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Georgian letters ({GEORGIAN_LETTERS.length})</Text>
      <Text style={styles.letters}>{GEORGIAN_LETTERS.join(" ")}</Text>
      <Text style={styles.heading}>Dates (23 December 2026)</Text>
      {LANGUAGES.map((language) => (
        <Text key={language}>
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
  letters: { fontSize: 32, lineHeight: 48 },
});
