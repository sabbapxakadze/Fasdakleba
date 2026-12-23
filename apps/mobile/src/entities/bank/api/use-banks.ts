import { useQuery } from "@tanstack/react-query";

import { getApiUrl } from "@/shared/config/api-url";

import { fetchBanks } from "./fetch-banks";

export function useBanks() {
  return useQuery({
    queryKey: ["banks"],
    queryFn: () => fetchBanks(getApiUrl()),
    retry: 1,
  });
}
