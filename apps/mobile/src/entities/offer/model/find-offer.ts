import type { Offer, OffersResponse } from "@fasdakleba/contracts";

/**
 * Looks for an offer in lists the app already holds (the offers the user just scrolled), so the
 * detail screen can open with something to show while it asks the server. Returns undefined when
 * no list has it. The server's answer replaces this copy.
 */
export function findOfferInLists(
  lists: readonly (OffersResponse | undefined)[],
  slug: string,
): Offer | undefined {
  for (const list of lists) {
    const found = list?.offers.find((offer) => offer.slug === slug);
    if (found) return found;
  }
  return undefined;
}
