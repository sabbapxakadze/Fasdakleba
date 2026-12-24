export type CardArtTier = "basic" | "premium" | "gold";
export type CardArtNetwork = "visa" | "mastercard" | "other";

/**
 * Which picture a card gets. The API only knows a number (`tierRank`: 1 is the bank's most basic
 * card, higher is more premium) and banks name their tiers differently, so the picture follows the
 * rank: 1 is grey, 2 is navy, 3 and above is ochre. Anything that is not a whole number of 1 or
 * more falls back to the plain grey one.
 */
export function artTier(tierRank: number): CardArtTier {
  if (!Number.isInteger(tierRank) || tierRank < 2) return "basic";
  return tierRank === 2 ? "premium" : "gold";
}

/** The short text on the picture. Plain text only: no real network logos (ADR 0003). */
export function networkLabel(network: CardArtNetwork): string {
  return network === "visa" ? "VISA" : network === "mastercard" ? "MC" : "";
}
