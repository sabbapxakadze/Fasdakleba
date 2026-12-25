import { offerResponseSchema, type OfferResponse } from "@fasdakleba/contracts";

import { getJson } from "@/shared/api/get-json";

/**
 * The URL of one offer. The slug is encoded, so a damaged value cannot add path parts or
 * parameters. The user's cards (optional) only make the API fill `matchedCards`.
 */
export function buildOfferUrl(
  baseUrl: string,
  slug: string,
  cards: readonly string[] = [],
): string {
  const url = `${baseUrl}/api/v1/offers/${encodeURIComponent(slug)}`;
  return cards.length === 0
    ? url
    : `${url}?cards=${cards.map(encodeURIComponent).join(",")}`;
}

export async function fetchOffer(
  baseUrl: string,
  slug: string,
  cards: readonly string[] = [],
): Promise<OfferResponse> {
  return offerResponseSchema.parse(await getJson(buildOfferUrl(baseUrl, slug, cards)));
}
