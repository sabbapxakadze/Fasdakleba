import { MAX_SEARCH_LENGTH } from "@fasdakleba/contracts";

/**
 * What the search box text becomes before it is sent: trimmed, runs of spaces collapsed to one,
 * cut to the length the API accepts (counted in characters, so no emoji is split in half).
 * Empty or blank text means "no search" (undefined), because the API refuses an empty `q`.
 */
export function normalizeSearch(text: string): string | undefined {
  const cleaned = Array.from(text.trim().replace(/\s+/g, " "))
    .slice(0, MAX_SEARCH_LENGTH)
    .join("")
    .trim();
  return cleaned === "" ? undefined : cleaned;
}
