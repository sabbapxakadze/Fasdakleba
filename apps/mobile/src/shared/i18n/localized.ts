/** English text when the phone is English and the source has it; otherwise Georgian. */
export function localized(ka: string, en: string | null, language: string): string {
  return language === "en" && en ? en : ka;
}
