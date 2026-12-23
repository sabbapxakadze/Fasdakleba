export type Language = "ka" | "en";

// Which language the app starts in: the user's saved choice wins; with no choice yet, a Georgian
// phone gets Georgian and everything else gets English. Pure functions so tests need no phone.
export function pickLanguage(phoneLanguageCode: string | null | undefined): Language {
  return phoneLanguageCode === "ka" ? "ka" : "en";
}

/** Storage can hold anything (old data, a typo). Only "ka" and "en" count; the rest is ignored. */
export function parseSavedLanguage(value: string | null | undefined): Language | null {
  return value === "ka" || value === "en" ? value : null;
}

export function resolveLanguage(
  saved: string | null | undefined,
  phoneLanguageCode: string | null | undefined,
): Language {
  return parseSavedLanguage(saved) ?? pickLanguage(phoneLanguageCode);
}
