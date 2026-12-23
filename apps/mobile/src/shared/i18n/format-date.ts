import type { Language } from "./language";

// Dates and numbers are formatted per language (CLAUDE.md). Whether the phone's JavaScript engine
// (Hermes) really knows Georgian month names is checked on the glyph screen, not assumed.
const LOCALE: Record<Language, string> = { ka: "ka-GE", en: "en-GB" };

export function formatDate(date: Date, language: Language, timeZone = "UTC"): string {
  return new Intl.DateTimeFormat(LOCALE[language], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(date);
}

/** Date and time, in Tbilisi time unless told otherwise: "23 December, 14:30". */
export function formatDateTime(
  date: Date,
  language: Language,
  timeZone = "Asia/Tbilisi",
): string {
  return new Intl.DateTimeFormat(LOCALE[language], {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(date);
}

export function isLocaleSupported(language: Language): boolean {
  return Intl.DateTimeFormat.supportedLocalesOf(LOCALE[language]).length > 0;
}
