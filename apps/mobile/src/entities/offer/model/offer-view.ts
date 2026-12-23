import type { Offer } from "@fasdakleba/contracts";

// Pure helpers that decide WHAT the card says. The words themselves come from the translation
// files, so the UI layer only passes these results to t(...).

/** English text when the phone is English and the source has it; otherwise Georgian. */
export function localized(ka: string, en: string | null, language: string): string {
  return language === "en" && en ? en : ka;
}

export type BenefitLabel =
  | { key: "offers.cashback" | "offers.discount"; value: number }
  | { key: "offers.otherBenefit" };

export function benefitLabel(
  offer: Pick<Offer, "benefitType" | "benefitValue">,
): BenefitLabel {
  if (offer.benefitValue !== null && offer.benefitType === "cashback_percent") {
    return { key: "offers.cashback", value: offer.benefitValue };
  }
  if (offer.benefitValue !== null && offer.benefitType === "discount_percent") {
    return { key: "offers.discount", value: offer.benefitValue };
  }
  return { key: "offers.otherBenefit" };
}

/** "2026-12-24" -> a Date at UTC midnight, so formatting in UTC shows the same calendar day. */
export function calendarDateToDate(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, date ?? 1));
}
