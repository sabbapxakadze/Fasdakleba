import { useTranslation } from "react-i18next";
import { Button, StyleSheet, Text, View } from "react-native";

import { pickLanguage, setLanguage, type Language } from "@/shared/i18n";

// Each language is named in its own language, so a user who cannot read the current one can
// still find theirs. These two names are the only fixed (untranslated) UI strings.
const CHOICES: { language: Language; name: string }[] = [
  { language: "ka", name: "ქართული" },
  { language: "en", name: "English" },
];

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const current = pickLanguage(i18n.language);

  return (
    <View style={styles.container}>
      <Text>{t("home.language")}</Text>
      <View style={styles.row}>
        {CHOICES.map(({ language, name }) => (
          <Button
            key={language}
            title={language === current ? `${name} ✓` : name}
            disabled={language === current}
            onPress={() => void setLanguage(language)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: 4 },
  row: { flexDirection: "row", gap: 16 },
});
