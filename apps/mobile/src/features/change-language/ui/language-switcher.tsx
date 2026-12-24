import { useTranslation } from "react-i18next";

import { pickLanguage, setLanguage, type Language } from "@/shared/i18n";
import { SegmentedControl } from "@/shared/ui";

// Each language is named in its own language, so a user who cannot read the current one can
// still find theirs. These two names are the only fixed (untranslated) UI strings.
const CHOICES: { value: Language; label: string }[] = [
  { value: "ka", label: "ქართული" },
  { value: "en", label: "English" },
];

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  return (
    <SegmentedControl
      accessibilityLabel={t("settings.language")}
      options={CHOICES}
      value={pickLanguage(i18n.language)}
      onChange={(language) => void setLanguage(language)}
    />
  );
}
