import { useQuery } from "@tanstack/react-query";

import { getApiUrl } from "@/shared/config/api-url";

import { fetchOffers } from "./fetch-offers";

// TanStack Query gives loading, error, retry and a cache for free. The key ["offers"] names this
// data; a later slice adds the chosen cards to the key so each choice caches separately.
export function useOffers() {
  // retry: 1 = one automatic second try. The library default is 3 tries with growing pauses,
  // which on an unreachable server means about 40 seconds of "loading" before any error shows.
  return useQuery({
    queryKey: ["offers"],
    queryFn: () => fetchOffers(getApiUrl()),
    retry: 1,
  });
}
