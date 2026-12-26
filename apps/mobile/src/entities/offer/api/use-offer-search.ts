import type { OffersScope } from "@fasdakleba/contracts";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { getApiUrl } from "@/shared/config/api-url";

import { dropExpired, todayInTbilisi } from "../model/expiry";
import { fetchOffers, type OffersFilter } from "./fetch-offers";

/**
 * Offers narrowed by search text and/or a category. Unlike `useOffers` it keeps NO saved copy:
 * a search is a question asked right now, and writing its answer to the phone would replace the
 * saved full list (ADR 0005) with a few results. It needs the server, so offline it shows an
 * error with retry. The previous answer stays on screen while the next one loads, so the list
 * does not flash empty on every keystroke. `enabled` is false when nothing is being filtered.
 */
export function useOfferSearch(
  cards: readonly string[],
  scope: OffersScope,
  filter: OffersFilter,
  enabled: boolean,
) {
  const result = useQuery({
    queryKey: ["offers", "search", scope, cards, filter.q ?? "", filter.category ?? ""],
    queryFn: () => fetchOffers(getApiUrl(), cards, scope, filter),
    enabled,
    placeholderData: keepPreviousData,
    retry: 1,
  });

  // Same rule as the list: an offer that ended is never shown as current.
  const data = useMemo(
    () =>
      result.data ? dropExpired(result.data, todayInTbilisi(new Date())) : undefined,
    [result.data],
  );
  return { ...result, data };
}
