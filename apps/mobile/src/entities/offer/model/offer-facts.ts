import type { Offer } from "@fasdakleba/contracts";

/**
 * The plain facts the detail screen lists under the benefit, in a fixed order. A fact with no
 * value is left out instead of showing an empty line, except the end date: an unknown end date is
 * said out loud (`date: null`), never hidden, so nobody reads it as "forever".
 */
export type OfferFact =
  | { id: "channel"; channel: "in_store" | "online" | "both" }
  | { id: "minSpend"; amount: number }
  | { id: "maxBenefit"; amount: number }
  | { id: "starts"; date: string }
  | { id: "ends"; date: string | null };

export function offerFacts(
  offer: Pick<Offer, "channel" | "minSpendGel" | "maxBenefitGel" | "startsOn" | "endsOn">,
): OfferFact[] {
  const facts: OfferFact[] = [];
  if (offer.channel !== "unknown") facts.push({ id: "channel", channel: offer.channel });
  if (offer.minSpendGel !== null && offer.minSpendGel > 0)
    facts.push({ id: "minSpend", amount: offer.minSpendGel });
  if (offer.maxBenefitGel !== null)
    facts.push({ id: "maxBenefit", amount: offer.maxBenefitGel });
  if (offer.startsOn !== null) facts.push({ id: "starts", date: offer.startsOn });
  facts.push({ id: "ends", date: offer.endsOn });
  return facts;
}
