import { getLocales } from "expo-localization";
import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import { en } from "./locales/en";
import { ka } from "./locales/ka";
import { pickLanguage } from "./language";

// Translations are bundled (no network), so init can finish synchronously before the first render.
void i18next.use(initReactI18next).init({
  resources: { en: { translation: en }, ka: { translation: ka } },
  lng: pickLanguage(getLocales()[0]?.languageCode),
  fallbackLng: "en",
  initAsync: false,
  interpolation: { escapeValue: false }, // React Native does not render HTML, so no escaping needed
});

export { i18next };
export { formatDate, isLocaleSupported } from "./format-date";
export { GEORGIAN_LETTERS } from "./georgian-alphabet";
export { pickLanguage, type Language } from "./language";
