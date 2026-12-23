import { z } from "zod";

// The format and the rules of the phone's cache (ADR 0005). Pure functions, no storage here,
// so every rule is tested without a phone.

/** A saved list older than this is not used. Offers change often; an old list is worse than an honest error. */
export const CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/** If the saved time is further in the future than this, the phone clock was changed. Do not trust the entry. */
const CLOCK_TOLERANCE_MS = 5 * 60 * 1000;

const envelopeSchema = z.object({
  version: z.literal(1),
  savedAt: z.iso.datetime(),
  // Says what the value was fetched for (for offers: the chosen cards). A different tag = not usable.
  tag: z.string(),
  value: z.unknown(),
});

export function serializeCacheEntry(value: unknown, tag: string, now: Date): string {
  return JSON.stringify({ version: 1, savedAt: now.toISOString(), tag, value });
}

/**
 * Reads a saved entry, or returns null. Null covers everything that must not reach the screen:
 * nothing saved, broken JSON, another format version, a different tag, too old, saved "in the
 * future", and a value that no longer matches the contract schema (for example after an app
 * update changed the contract). Saved data is treated like data from the network: checked.
 */
export function parseCacheEntry<T>(
  raw: string | null,
  schema: z.ZodType<T>,
  options: { tag: string; now: Date; maxAgeMs: number },
): { value: T; savedAt: Date } | null {
  if (raw === null) return null;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const envelope = envelopeSchema.safeParse(json);
  if (!envelope.success || envelope.data.tag !== options.tag) return null;

  const savedAt = new Date(envelope.data.savedAt);
  const age = options.now.getTime() - savedAt.getTime();
  if (age > options.maxAgeMs || age < -CLOCK_TOLERANCE_MS) return null;

  const value = schema.safeParse(envelope.data.value);
  return value.success ? { value: value.data, savedAt } : null;
}
