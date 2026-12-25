import type { CardNetwork, Offer } from "@fasdakleba/contracts";

// Pure helpers that decide WHAT the card says. The words themselves come from the translation
// files, so the UI layer only passes these results to t(...).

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

export type MatchedCardInfo = { name: string; tierRank: number; network: CardNetwork };

/**
 * The user's cards that this offer applies to, for the little card pictures and "For your card:
 * ...". A slug with no known card (the banks list has not loaded, or the card was removed) is left
 * out instead of showing a raw slug to the user.
 */
export function matchedCardInfo(
  offer: Pick<Offer, "matchedCards">,
  cardBySlug: ReadonlyMap<string, MatchedCardInfo>,
): MatchedCardInfo[] {
  return offer.matchedCards.flatMap((slug) => {
    const card = cardBySlug.get(slug);
    return card ? [card] : [];
  });
}

/**
 * The conditions text in the user's language. Either language may be missing: an English reader
 * gets Georgian when there is no English, and a Georgian reader gets English only when there is no
 * Georgian. Returns null when the offer has no conditions at all (the section is then left out).
 */
export function conditionsText(
  offer: Pick<Offer, "conditionsKa" | "conditionsEn">,
  language: "ka" | "en",
): string | null {
  return language === "en"
    ? (offer.conditionsEn ?? offer.conditionsKa)
    : (offer.conditionsKa ?? offer.conditionsEn);
}
