import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { z } from "zod";

import { decideStatus, type CachedStatus } from "./cached-status";
import { readCache, writeCache } from "./disk-cache";
import { rememberSavedCopy, savedCopyKey } from "./saved-copy";

export type { CachedStatus };

export type CachedQuery<T> = {
  status: CachedStatus;
  data: T | undefined;
  /** When `data` was fetched. Shown to the user whenever the list is not fresh. */
  updatedAt: Date | null;
  error: unknown;
  isFetching: boolean;
  refetch: () => void;
};

/**
 * Cache first (ADR 0005, option A): the saved list is shown at once and replaced when the
 * server answers. The saved copy is read and checked by `schema`, and written after every
 * successful fetch. `tag` says what the data is for; a copy saved for another tag is ignored.
 */
export function useCachedQuery<T>(options: {
  queryKey: readonly unknown[];
  fetcher: () => Promise<T>;
  cacheKey: string;
  schema: z.ZodType<T>;
  tag: string;
  enabled: boolean;
}): CachedQuery<T> {
  const { queryKey, fetcher, cacheKey, schema, tag, enabled } = options;
  const queryClient = useQueryClient();

  // retry: 1 = one automatic second try. The library default is 3 tries with growing pauses,
  // which on an unreachable server means about 40 seconds before any error shows.
  const live = useQuery({
    queryKey,
    queryFn: async () => {
      const value = await fetcher();
      const now = new Date();
      void writeCache(cacheKey, value, tag, now);
      rememberSavedCopy(queryClient, cacheKey, tag, value, now); // keep the in-memory copy in step
      return value;
    },
    enabled,
    retry: 1,
  });

  // Read once from the phone. The result never goes stale by itself.
  const saved = useQuery({
    queryKey: savedCopyKey(cacheKey, tag),
    queryFn: () => readCache(cacheKey, schema, tag, new Date()),
    enabled,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const base = {
    error: live.error,
    isFetching: live.isFetching,
    refetch: () => void live.refetch(),
  };

  const status = decideStatus({
    hasLive: live.data !== undefined,
    liveFailed: live.isError,
    hasSaved: Boolean(saved.data),
    savedPending: saved.isPending,
  });

  // Server data wins (it stays even if a later try fails); otherwise the saved copy.
  if (live.data !== undefined) {
    return { ...base, status, data: live.data, updatedAt: new Date(live.dataUpdatedAt) };
  }
  if (saved.data) {
    return { ...base, status, data: saved.data.value, updatedAt: saved.data.savedAt };
  }
  return { ...base, status, data: undefined, updatedAt: null };
}
