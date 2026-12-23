import { offersResponseSchema, type OffersResponse } from "@fasdakleba/contracts";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { dropExpired, todayInTbilisi } from "@/entities/offer/model/expiry";
import {
  CACHE_MAX_AGE_MS,
  parseCacheEntry,
  serializeCacheEntry,
} from "@/shared/cache/cache-entry";
import { rememberSavedCopy, savedCopyKey } from "@/shared/cache/saved-copy";
import { decideStatus } from "@/shared/cache/cached-status";
import { formatDateTime } from "@/shared/i18n/format-date";

// Why these tests exist (ADR 0005): the phone shows a saved list when the server cannot be
// reached. That list must never be broken data, data for other cards, too old, or contain an
// offer that has ended, and the user must be able to see when it was saved.
const NOW = new Date("2026-12-23T12:00:00.000Z");
const schema = z.object({ n: z.number() });
const options = { tag: "card-a", now: NOW, maxAgeMs: CACHE_MAX_AGE_MS };
const saved = (at: Date, tag = "card-a", value: unknown = { n: 1 }) =>
  serializeCacheEntry(value, tag, at);

describe("parseCacheEntry", () => {
  it("returns what was saved, with the time it was saved", () => {
    const entry = parseCacheEntry(
      saved(new Date("2026-12-22T12:00:00.000Z")),
      schema,
      options,
    );
    expect(entry?.value).toEqual({ n: 1 });
    expect(entry?.savedAt.toISOString()).toBe("2026-12-22T12:00:00.000Z");
  });

  it("ignores nothing saved, broken JSON and other formats", () => {
    expect(parseCacheEntry(null, schema, options)).toBeNull();
    expect(parseCacheEntry("{not json", schema, options)).toBeNull();
    expect(parseCacheEntry('"text"', schema, options)).toBeNull();
    expect(parseCacheEntry('{"version":2}', schema, options)).toBeNull();
    const wrongVersion = saved(NOW).replace('"version":1', '"version":2');
    expect(parseCacheEntry(wrongVersion, schema, options)).toBeNull();
  });

  it("ignores a copy saved for something else (other cards)", () => {
    expect(parseCacheEntry(saved(NOW, "card-b"), schema, options)).toBeNull();
  });

  it("ignores a copy older than the maximum age, but not one just inside it", () => {
    const justInside = new Date(NOW.getTime() - CACHE_MAX_AGE_MS + 1000);
    const justOutside = new Date(NOW.getTime() - CACHE_MAX_AGE_MS - 1000);
    expect(parseCacheEntry(saved(justInside), schema, options)).not.toBeNull();
    expect(parseCacheEntry(saved(justOutside), schema, options)).toBeNull();
  });

  it("ignores a copy saved in the future (the phone clock was changed)", () => {
    expect(
      parseCacheEntry(saved(new Date(NOW.getTime() + 60 * 60 * 1000)), schema, options),
    ).toBeNull();
  });

  it("ignores a value that no longer matches the schema", () => {
    expect(
      parseCacheEntry(saved(NOW, "card-a", { n: "text" }), schema, options),
    ).toBeNull();
    // An entry with no value at all.
    const noValue = '{"version":1,"savedAt":"2026-12-23T12:00:00.000Z","tag":"card-a"}';
    expect(parseCacheEntry(noValue, schema, options)).toBeNull();
  });
});

describe("todayInTbilisi", () => {
  it("is the Tbilisi day, which starts at 20:00 UTC", () => {
    expect(todayInTbilisi(new Date("2026-12-23T19:59:59.000Z"))).toBe("2026-12-23");
    expect(todayInTbilisi(new Date("2026-12-23T20:00:00.000Z"))).toBe("2026-12-24");
  });

  it("agrees with the system's own time zone data for every hour across a year", () => {
    const intl = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tbilisi",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    for (let hour = 0; hour < 24 * 366; hour += 1) {
      const moment = new Date(Date.UTC(2026, 0, 1) + hour * 3600 * 1000);
      expect(todayInTbilisi(moment), moment.toISOString()).toBe(intl.format(moment));
    }
  });
});

describe("dropExpired", () => {
  const offer = (slug: string, endsOn: string | null) => ({ slug, endsOn }) as never;
  const page = (offers: unknown[], total: number): OffersResponse => ({
    offers: offers as OffersResponse["offers"],
    total,
    limit: 50,
    offset: 0,
    unknownCards: [],
  });

  it("removes ended offers, keeps one ending today and one with no end date", () => {
    const result = dropExpired(
      page(
        [offer("old", "2026-12-22"), offer("today", "2026-12-23"), offer("open", null)],
        3,
      ),
      "2026-12-23",
    );
    expect(result.offers.map((o) => o.slug)).toEqual(["today", "open"]);
  });

  it("lowers the total by the number removed, never below what is shown", () => {
    expect(dropExpired(page([offer("old", "2026-12-01")], 40), "2026-12-23").total).toBe(
      39,
    );
    expect(dropExpired(page([offer("old", "2026-12-01")], 1), "2026-12-23").total).toBe(
      0,
    );
  });

  it("returns the same object when nothing ended", () => {
    const input = page([offer("a", "2026-12-30")], 1);
    expect(dropExpired(input, "2026-12-23")).toBe(input);
  });

  it("keeps the page shape the contract expects", () => {
    const result = dropExpired(page([], 0), "2026-12-23");
    expect(offersResponseSchema.safeParse(result).success).toBe(true);
  });
});

describe("formatDateTime", () => {
  it("shows the Tbilisi time and the month name in the chosen language", () => {
    const moment = new Date("2026-12-23T10:30:00.000Z"); // 14:30 in Tbilisi
    expect(formatDateTime(moment, "en")).toContain("14:30");
    expect(formatDateTime(moment, "en")).toContain("December");
    expect(formatDateTime(moment, "ka")).toContain("14:30");
    expect(formatDateTime(moment, "ka")).toContain("დეკემბერ");
  });
});

describe("decideStatus", () => {
  const none = {
    hasLive: false,
    liveFailed: false,
    hasSaved: false,
    savedPending: false,
  };

  it("shows server data as fresh, and as offline if a later try failed", () => {
    expect(decideStatus({ ...none, hasLive: true })).toBe("fresh");
    expect(decideStatus({ ...none, hasLive: true, liveFailed: true })).toBe("offline");
    // Server data wins even when a saved copy exists.
    expect(decideStatus({ ...none, hasLive: true, hasSaved: true })).toBe("fresh");
  });

  it("shows the saved copy at once, marked updating, then offline if the server fails", () => {
    expect(decideStatus({ ...none, hasSaved: true })).toBe("updating");
    expect(decideStatus({ ...none, hasSaved: true, liveFailed: true })).toBe("offline");
  });

  it("is an error only when the server failed and nothing saved is on its way", () => {
    expect(decideStatus({ ...none, liveFailed: true })).toBe("error");
    expect(decideStatus({ ...none, liveFailed: true, savedPending: true })).toBe(
      "loading",
    );
  });

  it("is loading while nothing has arrived", () => {
    expect(decideStatus(none)).toBe("loading");
    expect(decideStatus({ ...none, savedPending: true })).toBe("loading");
  });
});

describe("saved copy in memory", () => {
  it("is updated when a fresh answer is saved, so it never keeps saying 'nothing saved'", () => {
    const client = new QueryClient();
    const key = savedCopyKey("fasdakleba.offers.mine", "card-a");
    client.setQueryData(key, null); // what the first read found: nothing saved yet

    rememberSavedCopy(client, "fasdakleba.offers.mine", "card-a", { n: 1 }, NOW);

    expect(client.getQueryData(key)).toEqual({ value: { n: 1 }, savedAt: NOW });
  });

  it("keeps each view and each choice of cards apart", () => {
    const client = new QueryClient();
    rememberSavedCopy(client, "fasdakleba.offers.mine", "card-a", { n: 1 }, NOW);
    expect(
      client.getQueryData(savedCopyKey("fasdakleba.offers.all", "card-a")),
    ).toBeUndefined();
    expect(
      client.getQueryData(savedCopyKey("fasdakleba.offers.mine", "card-b")),
    ).toBeUndefined();
  });
});
