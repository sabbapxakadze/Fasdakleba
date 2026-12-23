import { offersResponseSchema, type OffersResponse } from "@fasdakleba/contracts";

import { getJson } from "@/shared/api/get-json";

/**
 * The offers URL. The user's cards go in as ?cards=slug1,slug2 (the API filters on them), or
 * the parameter is left out when no card is chosen. Each slug is encoded, so a damaged value
 * cannot add parameters or break the URL. Kept as a separate function so it is tested.
 */
export function buildOffersUrl(baseUrl: string, cards: readonly string[]): string {
  const url = `${baseUrl}/api/v1/offers`;
  return cards.length === 0
    ? url
    : `${url}?cards=${cards.map(encodeURIComponent).join(",")}`;
}

// The first page only (the API default is 50). Paging comes in a later slice.
export async function fetchOffers(
  baseUrl: string,
  cards: readonly string[] = [],
): Promise<OffersResponse> {
  return offersResponseSchema.parse(await getJson(buildOffersUrl(baseUrl, cards)));
}
