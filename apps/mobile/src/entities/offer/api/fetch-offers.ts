import {
  offersResponseSchema,
  type OffersResponse,
  type OffersScope,
} from "@fasdakleba/contracts";

import { getJson } from "@/shared/api/get-json";

/** What narrows the list beyond the user's cards. Both parts are optional. */
export type OffersFilter = { q?: string | undefined; category?: string | undefined };

/**
 * The offers URL. The user's cards go in as ?cards=slug1,slug2 (the API filters on them), or
 * the parameter is left out when no card is chosen. With scope "all" the API returns every
 * offer and only marks the ones that fit the cards. `filter.q` (search text) and
 * `filter.category` are added when present. Every value is encoded, so a damaged value or
 * typed text cannot add parameters or break the URL. Kept as a separate function so it is tested.
 */
export function buildOffersUrl(
  baseUrl: string,
  cards: readonly string[],
  scope: OffersScope = "mine",
  filter: OffersFilter = {},
): string {
  const url = `${baseUrl}/api/v1/offers`;
  const params: string[] = [];
  if (cards.length > 0) {
    // no cards: both scopes mean "everything", so scope is only sent with cards
    params.push(`cards=${cards.map(encodeURIComponent).join(",")}`);
    if (scope === "all") params.push("scope=all");
  }
  if (filter.q) params.push(`q=${encodeURIComponent(filter.q)}`);
  if (filter.category) params.push(`category=${encodeURIComponent(filter.category)}`);
  return params.length > 0 ? `${url}?${params.join("&")}` : url;
}

// The first page only (the API default is 50). Paging comes in a later slice.
export async function fetchOffers(
  baseUrl: string,
  cards: readonly string[] = [],
  scope: OffersScope = "mine",
  filter: OffersFilter = {},
): Promise<OffersResponse> {
  return offersResponseSchema.parse(
    await getJson(buildOffersUrl(baseUrl, cards, scope, filter)),
  );
}
