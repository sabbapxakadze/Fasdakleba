import type { OffersScope } from "@fasdakleba/contracts";
import { useQuery } from "@tanstack/react-query";

import { getApiUrl } from "@/shared/config/api-url";

import { fetchOffers } from "./fetch-offers";

// The chosen cards are part of the query key, so each choice is cached on its own: changing
// the cards fetches again instead of showing the old list. `enabled` lets the screen wait
// until the saved cards are read, so it never fetches the unfiltered list first.
// retry: 1 = one automatic second try. The library default is 3 tries with growing pauses,
// which on an unreachable server means about 40 seconds of "loading" before any error shows.
export function useOffers(
  cards: readonly string[],
  scope: OffersScope,
  enabled: boolean,
) {
  return useQuery({
    queryKey: ["offers", scope, cards],
    queryFn: () => fetchOffers(getApiUrl(), cards, scope),
    enabled,
    retry: 1,
  });
}
