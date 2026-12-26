import { categoriesResponseSchema } from "@fasdakleba/contracts";

import { useCachedQuery } from "@/shared/cache/use-cached-query";
import { getApiUrl } from "@/shared/config/api-url";

import { fetchCategories } from "./fetch-categories";

// Categories change rarely, so a saved copy lets the filter chips show without a signal (the
// same cache rules as the banks, ADR 0005).
export function useCategories() {
  return useCachedQuery({
    queryKey: ["categories"],
    fetcher: () => fetchCategories(getApiUrl()),
    cacheKey: "fasdakleba.categories",
    schema: categoriesResponseSchema,
    tag: "",
    enabled: true,
  });
}
