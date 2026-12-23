import type { QueryClient } from "@tanstack/react-query";

// The query that holds "what is saved on the phone" in memory. It is read once per session
// (staleTime Infinity), so after a fresh answer from the server is written to the phone, this
// in-memory copy MUST be updated too. Otherwise it keeps saying "nothing saved" for the rest of
// the session, and the saved list is ignored once the live list has left memory.

export function savedCopyKey(cacheKey: string, tag: string) {
  return ["disk-cache", cacheKey, tag] as const;
}

export type SavedCopy<T> = { value: T; savedAt: Date } | null;

export function rememberSavedCopy<T>(
  queryClient: QueryClient,
  cacheKey: string,
  tag: string,
  value: T,
  savedAt: Date,
): void {
  queryClient.setQueryData<SavedCopy<T>>(savedCopyKey(cacheKey, tag), { value, savedAt });
}
