import { getLocales } from "expo-localization";
import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import { en } from "./locales/en";
import { ka } from "./locales/ka";
import { loadSavedLanguage, saveLanguage } from "./language-storage";
import { pickLanguage, type Language } from "./language";

// Translations are bundled (no network), so init can finish synchronously before the first render.
void i18next.use(initReactI18next).init({
  resources: { en: { translation: en }, ka: { translation: ka } },
  lng: pickLanguage(getLocales()[0]?.languageCode),
  fallbackLng: "en",
  initAsync: false,
  interpolation: { escapeValue: false }, // React Native does not render HTML, so no escaping needed
});

export { i18next };
export { formatDate, formatDateTime, isLocaleSupported } from "./format-date";
export { formatAmount } from "./format-number";
export { GEORGIAN_LETTERS } from "./georgian-alphabet";
export { localized } from "./localized";
export { pickLanguage, type Language } from "./language";

/** Called once at startup: applies the saved choice, if there is one, before the first screen. */
export async function applySavedLanguage(): Promise<void> {
  const saved = await loadSavedLanguage();
  if (saved && saved !== i18next.language) await i18next.changeLanguage(saved);
}

/** Called by the language switcher: changes the language now and remembers it. */
export async function setLanguage(language: Language): Promise<void> {
  await i18next.changeLanguage(language);
  await saveLanguage(language);
}
