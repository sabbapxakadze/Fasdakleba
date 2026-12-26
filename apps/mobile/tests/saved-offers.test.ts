import type { Offer } from "@fasdakleba/contracts";
import { describe, expect, it } from "vitest";

import {
  isFull,
  isSavedSlug,
  MAX_SAVED_OFFERS,
  parseSavedOffers,
  pruneExpired,
  refreshSaved,
  serializeSavedOffers,
  toggleSaved,
  visibleSaved,
  type SavedOffer,
} from "@/entities/saved-offers/model/saved-offers";

// Why these tests exist: saved offers are kept on the phone, so the rules that keep them honest
// live in plain code. A saved list that crashes on damaged storage, shows an offer that has
// ended, forgets the cap, or stores the user's card choices inside an offer copy would each be
// a real bug, and none of them can be seen without a phone.
const NOW = new Date("2026-12-26T10:00:00Z");
const TODAY = "2026-12-26";

function offer(slug: string, endsOn: string | null = "2027-01-10"): Offer {
  return {
    slug,
    titleKa: "შეთავაზება",
    titleEn: "Offer",
    conditionsKa: null,
    conditionsEn: null,
    bank: { slug: "b", nameKa: "ბანკი", nameEn: "Bank" },
    merchant: { slug: "m", nameKa: "მაღაზია", nameEn: "Shop", categorySlug: "fuel" },
    benefitType: "cashback_percent",
    benefitValue: 5,
    maxBenefitGel: null,
    minSpendGel: null,
    channel: "both",
    startsOn: null,
    endsOn,
    sourceUrl: "https://example.com/x",
    lastVerifiedAt: "2026-12-20T00:00:00.000Z",
    eligibility: [{ type: "bank_cards" }],
    matchedCards: ["my-card"],
    isSample: true,
  };
}
const entry = (slug: string, endsOn: string | null = "2027-01-10"): SavedOffer => ({
  offer: { ...offer(slug, endsOn), matchedCards: [] },
  savedAt: NOW.toISOString(),
});

describe("saving and unsaving", () => {
  it("saves a new offer at the top, and a second tap removes it", () => {
    const one = toggleSaved([], offer("a"), NOW);
    expect(one.map((e) => e.offer.slug)).toEqual(["a"]);
    const two = toggleSaved(one, offer("b"), NOW);
    expect(two.map((e) => e.offer.slug)).toEqual(["b", "a"]);
    expect(toggleSaved(two, offer("a"), NOW).map((e) => e.offer.slug)).toEqual(["b"]);
    expect(isSavedSlug(two, "a")).toBe(true);
    expect(isSavedSlug(two, "zzz")).toBe(false);
  });

  it("does not keep which of the user's cards matched", () => {
    const [saved] = toggleSaved([], offer("a"), NOW);
    expect(saved?.offer.matchedCards).toEqual([]);
  });

  it("refuses a new offer when full, but still lets one be removed", () => {
    const full = Array.from({ length: MAX_SAVED_OFFERS }, (_, i) => entry(`o-${i}`));
    expect(isFull(full)).toBe(true);
    expect(toggleSaved(full, offer("new"), NOW)).toHaveLength(MAX_SAVED_OFFERS);
    expect(isSavedSlug(toggleSaved(full, offer("new"), NOW), "new")).toBe(false);
    expect(toggleSaved(full, offer("o-0"), NOW)).toHaveLength(MAX_SAVED_OFFERS - 1);
  });
});

describe("reading storage", () => {
  it("round-trips a list", () => {
    const list = [entry("a"), entry("b")];
    expect(parseSavedOffers(serializeSavedOffers(list))).toEqual(list);
  });

  it("ignores nothing saved, broken JSON, other shapes and old versions without crashing", () => {
    expect(parseSavedOffers(null)).toEqual([]);
    expect(parseSavedOffers("{not json")).toEqual([]);
    expect(parseSavedOffers("42")).toEqual([]);
    expect(parseSavedOffers("null")).toEqual([]);
    expect(
      parseSavedOffers(JSON.stringify({ version: 0, offers: [entry("a")] })),
    ).toEqual([]);
    expect(parseSavedOffers(JSON.stringify({ version: 1, offers: "x" }))).toEqual([]);
  });

  it("drops one damaged entry and keeps the good ones", () => {
    const raw = JSON.stringify({
      version: 1,
      offers: [entry("a"), { offer: { slug: "broken" }, savedAt: "x" }, entry("b")],
    });
    expect(parseSavedOffers(raw).map((e) => e.offer.slug)).toEqual(["a", "b"]);
  });

  it("keeps a slug once and never reads more than the cap", () => {
    const dupes = JSON.stringify({ version: 1, offers: [entry("a"), entry("a")] });
    expect(parseSavedOffers(dupes)).toHaveLength(1);
    const many = Array.from({ length: MAX_SAVED_OFFERS + 10 }, (_, i) => entry(`o-${i}`));
    expect(parseSavedOffers(JSON.stringify({ version: 1, offers: many }))).toHaveLength(
      MAX_SAVED_OFFERS,
    );
    expect(parseSavedOffers(serializeSavedOffers(many))).toHaveLength(MAX_SAVED_OFFERS);
  });
});

describe("what is shown today", () => {
  it("hides ended offers, keeps one ending today and one with no end date", () => {
    const list = [
      entry("yesterday", "2026-12-25"),
      entry("today", "2026-12-26"),
      entry("unknown", null),
    ];
    expect(visibleSaved(list, TODAY).map((e) => e.offer.slug)).toEqual([
      "today",
      "unknown",
    ]);
    expect(pruneExpired(list, TODAY).map((e) => e.offer.slug)).toEqual([
      "today",
      "unknown",
    ]);
  });

  it("orders soonest ending first, unknown last, ties by slug", () => {
    const list = [
      entry("late", "2027-02-01"),
      entry("none", null),
      entry("b-soon", "2026-12-30"),
      entry("a-soon", "2026-12-30"),
    ];
    expect(visibleSaved(list, TODAY).map((e) => e.offer.slug)).toEqual([
      "a-soon",
      "b-soon",
      "late",
      "none",
    ]);
  });
});

describe("refreshing a saved copy", () => {
  it("replaces the copy, keeps the saved time, and returns the same list when nothing changed", () => {
    const list = [entry("a", "2027-01-10")];
    const changed = refreshSaved(list, offer("a", "2027-02-02"));
    expect(changed).not.toBe(list);
    expect(changed[0]?.offer.endsOn).toBe("2027-02-02");
    expect(changed[0]?.savedAt).toBe(list[0]?.savedAt);
    // Same data again, even with a different matchedCards, is not a change.
    expect(refreshSaved(list, offer("a", "2027-01-10"))).toBe(list);
    // An offer that is not saved is never added by a refresh.
    expect(refreshSaved(list, offer("other"))).toBe(list);
  });
});
