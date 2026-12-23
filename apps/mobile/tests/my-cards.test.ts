import { MAX_CARDS_PER_REQUEST, type Bank } from "@fasdakleba/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchBanks } from "@/entities/bank/api/fetch-banks";
import { needsWelcome, parseAsked } from "@/entities/my-cards/model/first-run";
import {
  keepKnownCards,
  parseStoredCards,
  serializeCards,
  toggleCard,
} from "@/entities/my-cards/model/my-cards";

// Why these tests exist: the saved card list is read back from the phone, so it can be old,
// damaged or edited. The app must never crash on it, never send junk to the API, and never
// grow past what the API accepts. Only slugs are stored, never card numbers.
describe("parseStoredCards", () => {
  it("reads what serializeCards wrote", () => {
    expect(parseStoredCards(serializeCards(["bank-a-basic", "bank-b-gold"]))).toEqual([
      "bank-a-basic",
      "bank-b-gold",
    ]);
  });

  it("returns an empty list for nothing, broken JSON, other shapes and other versions", () => {
    expect(parseStoredCards(null)).toEqual([]);
    expect(parseStoredCards("{not json")).toEqual([]);
    expect(parseStoredCards('"a string"')).toEqual([]);
    expect(parseStoredCards("null")).toEqual([]);
    expect(parseStoredCards('{"version":2,"cards":["a"]}')).toEqual([]);
    expect(parseStoredCards('{"version":1,"cards":"a"}')).toEqual([]);
  });

  it("keeps the good slugs and drops the bad entries and duplicates", () => {
    const raw = JSON.stringify({
      version: 1,
      cards: ["good-one", 5, "", "Bad Slug!", "good-one", "good-two"],
    });
    expect(parseStoredCards(raw)).toEqual(["good-one", "good-two"]);
  });

  it("never returns more cards than the API accepts in one request", () => {
    const many = Array.from(
      { length: MAX_CARDS_PER_REQUEST + 20 },
      (_, i) => `card-${i}`,
    );
    expect(parseStoredCards(JSON.stringify({ version: 1, cards: many }))).toHaveLength(
      MAX_CARDS_PER_REQUEST,
    );
  });
});

describe("toggleCard", () => {
  it("adds a card that is not chosen and removes one that is", () => {
    expect(toggleCard(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleCard(["a", "b"], "a")).toEqual(["b"]);
  });

  it("does not change the list it was given", () => {
    const current = ["a"];
    toggleCard(current, "b");
    expect(current).toEqual(["a"]);
  });

  it("refuses to go over the API limit, but still lets a chosen card be removed", () => {
    const full = Array.from({ length: MAX_CARDS_PER_REQUEST }, (_, i) => `card-${i}`);
    expect(toggleCard(full, "one-more")).toEqual(full);
    expect(toggleCard(full, "card-0")).toHaveLength(MAX_CARDS_PER_REQUEST - 1);
  });
});

describe("keepKnownCards", () => {
  const card = (slug: string) => ({
    slug,
    nameKa: "ა",
    nameEn: "A",
    network: "visa" as const,
    kind: "debit" as const,
    tierRank: 1,
    isSample: true,
  });
  const banks: Bank[] = [
    {
      slug: "b",
      nameKa: "ბ",
      nameEn: "B",
      isSample: true,
      cardProducts: [card("known-1"), card("known-2")],
    },
  ];

  it("drops saved cards that no bank offers any more, keeping the order", () => {
    expect(keepKnownCards(["known-2", "removed", "known-1"], banks)).toEqual([
      "known-2",
      "known-1",
    ]);
  });
});

describe("fetchBanks", () => {
  afterEach(() => vi.unstubAllGlobals());
  const fakeFetch = (body: unknown) => {
    const mock = vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }));
    vi.stubGlobal("fetch", mock);
    return mock;
  };

  it("calls only the banks URL, with nothing about the user in it", async () => {
    const mock = fakeFetch({ banks: [] });
    await expect(fetchBanks("http://x")).resolves.toEqual({ banks: [] });
    expect(mock.mock.calls[0]?.[0]).toBe("http://x/api/v1/banks");
  });

  it("rejects an answer that breaks the contract", async () => {
    fakeFetch({ banks: [{ slug: "b" }] });
    await expect(fetchBanks("http://x")).rejects.toThrow();
  });
});

describe("first run", () => {
  const ready = {
    cardsLoaded: true,
    askedLoaded: true,
    asked: false,
    cards: [] as string[],
  };

  it("asks a brand new user", () => {
    expect(needsWelcome(ready)).toBe(true);
  });

  it("does not ask again after choosing or skipping", () => {
    expect(needsWelcome({ ...ready, asked: true })).toBe(false);
  });

  it("does not ask a user who already has saved cards (an update, not a first run)", () => {
    expect(needsWelcome({ ...ready, cards: ["bank-a-basic"] })).toBe(false);
  });

  it("does not decide before everything is loaded (no flash of the welcome screen)", () => {
    expect(needsWelcome({ ...ready, cardsLoaded: false })).toBe(false);
    expect(needsWelcome({ ...ready, askedLoaded: false })).toBe(false);
  });

  it("only the saved value 1 means 'asked'", () => {
    expect(parseAsked("1")).toBe(true);
    expect(parseAsked(null)).toBe(false);
    expect(parseAsked("0")).toBe(false);
    expect(parseAsked("true")).toBe(false);
  });
});
