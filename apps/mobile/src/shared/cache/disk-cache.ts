import AsyncStorage from "@react-native-async-storage/async-storage";
import type { z } from "zod";

import { CACHE_MAX_AGE_MS, parseCacheEntry, serializeCacheEntry } from "./cache-entry";

// The cache is a convenience, never a requirement: neither function throws, so a storage
// problem can only mean "no cache", never a broken screen.

export async function readCache<T>(
  key: string,
  schema: z.ZodType<T>,
  tag: string,
  now: Date,
): Promise<{ value: T; savedAt: Date } | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    const entry = parseCacheEntry(raw, schema, { tag, now, maxAgeMs: CACHE_MAX_AGE_MS });
    // Something was saved but cannot be used (broken, too old, wrong format): delete it.
    // A different tag is normal (another choice of cards will overwrite it), so keep that.
    if (
      raw !== null &&
      entry === null &&
      parseCacheEntry(raw, schema, {
        tag: tagOf(raw),
        now,
        maxAgeMs: CACHE_MAX_AGE_MS,
      }) === null
    ) {
      await AsyncStorage.removeItem(key);
    }
    return entry;
  } catch {
    return null;
  }
}

export async function writeCache(
  key: string,
  value: unknown,
  tag: string,
  now: Date,
): Promise<void> {
  try {
    await AsyncStorage.setItem(key, serializeCacheEntry(value, tag, now));
  } catch {
    // Not saved: the next start simply has no cache.
  }
}

/** The tag stored in an entry, or "" if it cannot be read. */
function tagOf(raw: string): string {
  try {
    const tag = (JSON.parse(raw) as { tag?: unknown }).tag;
    return typeof tag === "string" ? tag : "";
  } catch {
    return "";
  }
}
