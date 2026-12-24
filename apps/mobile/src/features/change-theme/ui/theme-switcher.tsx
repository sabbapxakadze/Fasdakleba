import { useTranslation } from "react-i18next";

import { SegmentedControl, useTheme } from "@/shared/ui";

/** Automatic (follow the phone), Light or Dark. The choice is saved on the phone by the theme. */
export function ThemeSwitcher() {
  const { t } = useTranslation();
  const { preference, setPreference } = useTheme();
  return (
    <SegmentedControl
      accessibilityLabel={t("settings.theme")}
      options={[
        { value: "system", label: t("settings.themeSystem") },
        { value: "light", label: t("settings.themeLight") },
        { value: "dark", label: t("settings.themeDark") },
      ]}
      value={preference}
      onChange={setPreference}
    />
  );
}
