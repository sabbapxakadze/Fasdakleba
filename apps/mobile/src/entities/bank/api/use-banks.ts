import { banksResponseSchema } from "@fasdakleba/contracts";

import { useCachedQuery } from "@/shared/cache/use-cached-query";
import { getApiUrl } from "@/shared/config/api-url";

import { fetchBanks } from "./fetch-banks";

// Banks change rarely, so the saved copy (one entry) makes the card picker work without a
// signal. Same cache rules as the offers (ADR 0005).
export function useBanks() {
  return useCachedQuery({
    queryKey: ["banks"],
    fetcher: () => fetchBanks(getApiUrl()),
    cacheKey: "fasdakleba.banks",
    schema: banksResponseSchema,
    tag: "",
    enabled: true,
  });
}
