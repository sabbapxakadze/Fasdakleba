import type { Offer, OffersResponse } from "@fasdakleba/contracts";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/shared/api/api-error";
import { getApiUrl } from "@/shared/config/api-url";

import { isExpired, todayInTbilisi } from "../model/expiry";
import { findOfferInLists } from "../model/find-offer";
import { fetchOffer } from "./fetch-offer";

/**
 * One offer for the detail screen. It opens at once with the copy from the list the user came
 * from (if any), then the server's answer replaces it. `gone` is true when the server says the
 * offer is not available (a 404: it ended, was removed, or never existed) or when its end date
 * has passed on this phone. An expired offer is never shown as current (ADR 0003).
 */
export function useOffer(slug: string, cards: readonly string[], enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["offer", slug, cards],
    queryFn: async () => (await fetchOffer(getApiUrl(), slug, cards)).offer,
    enabled,
    retry: 1,
    placeholderData: (): Offer | undefined =>
      findOfferInLists(
        queryClient
          .getQueriesData<OffersResponse>({ queryKey: ["offers"] })
          .map(([, list]) => list),
        slug,
      ),
  });

  const notFound =
    query.error instanceof ApiError &&
    query.error.kind === "http" &&
    query.error.status === 404;
  const expired =
    query.data !== undefined && isExpired(query.data.endsOn, todayInTbilisi(new Date()));
  const gone = notFound || expired;

  return {
    offer: gone ? undefined : query.data,
    gone,
    // Opened from the list copy; the server has not answered yet.
    isPlaceholder: query.isPlaceholderData,
    error: gone ? null : query.error,
    isFetching: query.isFetching,
    refetch: () => void query.refetch(),
  };
}
