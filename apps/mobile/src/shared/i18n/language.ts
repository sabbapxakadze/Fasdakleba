export type Language = "ka" | "en";

// The app follows the phone's language only (no manual switch in Phase 2). Georgian phone ->
// Georgian, everything else -> English. Pure function so it can be tested without a phone.
export function pickLanguage(phoneLanguageCode: string | null | undefined): Language {
  return phoneLanguageCode === "ka" ? "ka" : "en";
}
