import {
  offersResponseSchema,
  type OffersResponse,
  type OffersScope,
} from "@fasdakleba/contracts";

import { getJson } from "@/shared/api/get-json";

/**
 * The offers URL. The user's cards go in as ?cards=slug1,slug2 (the API filters on them), or
 * the parameter is left out when no card is chosen. With scope "all" the API returns every
 * offer and only marks the ones that fit the cards. Each slug is encoded, so a damaged value
 * cannot add parameters or break the URL. Kept as a separate function so it is tested.
 */
export function buildOffersUrl(
  baseUrl: string,
  cards: readonly string[],
  scope: OffersScope = "mine",
): string {
  const url = `${baseUrl}/api/v1/offers`;
  if (cards.length === 0) return url; // no cards: both scopes mean "everything"
  const list = cards.map(encodeURIComponent).join(",");
  return scope === "all" ? `${url}?cards=${list}&scope=all` : `${url}?cards=${list}`;
}

// The first page only (the API default is 50). Paging comes in a later slice.
export async function fetchOffers(
  baseUrl: string,
  cards: readonly string[] = [],
  scope: OffersScope = "mine",
): Promise<OffersResponse> {
  return offersResponseSchema.parse(await getJson(buildOffersUrl(baseUrl, cards, scope)));
}
