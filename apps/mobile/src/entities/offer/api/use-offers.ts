import { offersResponseSchema, type OffersScope } from "@fasdakleba/contracts";
import { useMemo } from "react";

import { useCachedQuery } from "@/shared/cache/use-cached-query";
import { getApiUrl } from "@/shared/config/api-url";

import { dropExpired, todayInTbilisi } from "../model/expiry";
import { fetchOffers } from "./fetch-offers";

// The chosen cards are part of the query key, so each choice is cached on its own in memory.
// On the phone's storage there is one entry per view ("mine" and "all"), tagged with the cards
// it was fetched for. `enabled` lets the screen wait until the saved cards are read, so it
// never fetches the unfiltered list first.
export function useOffers(
  cards: readonly string[],
  scope: OffersScope,
  enabled: boolean,
) {
  const result = useCachedQuery({
    queryKey: ["offers", scope, cards],
    fetcher: () => fetchOffers(getApiUrl(), cards, scope),
    cacheKey: `fasdakleba.offers.${scope}`,
    schema: offersResponseSchema,
    tag: cards.join(","),
    enabled,
  });

  // Whatever the source, an offer that ended is not shown as current (checked on the phone).
  const data = useMemo(
    () =>
      result.data ? dropExpired(result.data, todayInTbilisi(new Date())) : undefined,
    [result.data],
  );
  return { ...result, data };
}
