import type { Language } from "./language";

const LOCALE: Record<Language, string> = { ka: "ka-GE", en: "en-GB" };

/**
 * An amount of money for display: no trailing zeros, at most two decimals, grouped by the
 * language's rules (50, 1,250, 12.5). If the phone's engine does not know the locale it falls
 * back to the plain number rather than failing.
 */
export function formatAmount(amount: number, language: Language): string {
  try {
    return new Intl.NumberFormat(LOCALE[language], { maximumFractionDigits: 2 }).format(
      amount,
    );
  } catch {
    return String(amount);
  }
}
