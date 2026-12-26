import { describe, expect, it } from "vitest";
import {
  eligibilitySchema,
  offerDetailQuerySchema,
  offerParamsSchema,
  offerSchema,
  MAX_SEARCH_LENGTH,
  offersQuerySchema,
} from "./offers.js";

// Why these tests exist: the offer shape is what the app will render, so a date that is not a
// plain calendar date, or an eligibility rule that is missing its target, must be rejected
// here and not discovered on a phone.
describe("eligibilitySchema", () => {
  it("accepts the three kinds of rule", () => {
    expect(
      eligibilitySchema.safeParse({ type: "card_product", cardProductSlug: "a" }).success,
    ).toBe(true);
    expect(eligibilitySchema.safeParse({ type: "bank_cards" }).success).toBe(true);
    expect(
      eligibilitySchema.safeParse({ type: "network", network: "visa" }).success,
    ).toBe(true);
  });

  it("rejects a card rule with no card", () => {
    expect(eligibilitySchema.safeParse({ type: "card_product" }).success).toBe(false);
  });

  it("rejects an unknown network and an unknown rule type", () => {
    expect(
      eligibilitySchema.safeParse({ type: "network", network: "amex" }).success,
    ).toBe(false);
    expect(eligibilitySchema.safeParse({ type: "everyone" }).success).toBe(false);
  });
});

describe("offerSchema", () => {
  const valid = {
    slug: "o1",
    titleKa: "ა",
    titleEn: null,
    conditionsKa: null,
    conditionsEn: null,
    bank: { slug: "b", nameKa: "ა", nameEn: "B" },
    merchant: { slug: "m", nameKa: "ა", nameEn: "M", categorySlug: "c" },
    benefitType: "cashback_percent",
    benefitValue: 5,
    maxBenefitGel: null,
    minSpendGel: null,
    channel: "in_store",
    startsOn: "2026-12-01",
    endsOn: null,
    sourceUrl: "https://example.com/o1",
    lastVerifiedAt: "2026-12-21T12:00:00.000Z",
    eligibility: [{ type: "bank_cards" }],
    matchedCards: [],
    isSample: true,
  };

  it("accepts a valid offer, including an unknown end date (null)", () => {
    expect(offerSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a date that is not YYYY-MM-DD", () => {
    expect(offerSchema.safeParse({ ...valid, endsOn: "21/12/2026" }).success).toBe(false);
  });

  it("rejects a percentage above 100", () => {
    expect(offerSchema.safeParse({ ...valid, benefitValue: 101 }).success).toBe(false);
  });

  it("rejects a source that is not a URL (every offer needs a source)", () => {
    expect(offerSchema.safeParse({ ...valid, sourceUrl: "not a url" }).success).toBe(
      false,
    );
  });
});

// Why these tests exist: `cards`, `limit` and `offset` come straight from a URL. The schema
// decides what reaches the database and what is turned away with a 400, and it fills in the
// defaults so the rest of the code never sees "undefined".
describe("offersQuerySchema", () => {
  it("fills in the defaults when nothing is sent", () => {
    expect(offersQuerySchema.parse({})).toEqual({
      cards: undefined,
      scope: "mine",
      limit: 50,
      offset: 0,
    });
  });

  it("accepts scope all, and turns away any other scope", () => {
    expect(offersQuerySchema.parse({ scope: "all" }).scope).toBe("all");
    expect(offersQuerySchema.safeParse({ scope: "everything" }).success).toBe(false);
    expect(offersQuerySchema.safeParse({ scope: ["all", "mine"] }).success).toBe(false);
  });

  it("turns a comma-separated list into card slugs, keeping the order", () => {
    expect(offersQuerySchema.parse({ cards: "b-card,a-card" }).cards).toEqual([
      "b-card",
      "a-card",
    ]);
  });

  it("turns limit and offset from text into numbers", () => {
    const parsed = offersQuerySchema.parse({ limit: "20", offset: "40" });
    expect([parsed.limit, parsed.offset]).toEqual([20, 40]);
  });

  it.each([
    ["an empty cards list", { cards: "" }],
    ["an empty item (trailing comma)", { cards: "a-card," }],
    ["an uppercase slug", { cards: "A-Card" }],
    ["the same card twice", { cards: "a-card,a-card" }],
    [
      "more than 50 cards",
      { cards: Array.from({ length: 51 }, (_, i) => `card-${i}`).join(",") },
    ],
    ["cards sent twice (arrives as a list)", { cards: ["a", "b"] }],
    ["a limit of 0", { limit: "0" }],
    ["a limit above 100", { limit: "101" }],
    ["a negative offset", { offset: "-1" }],
    ["a fractional limit", { limit: "2.5" }],
    ["a limit that is not a number", { limit: "ten" }],
  ])("rejects %s", (_name, query) => {
    expect(offersQuerySchema.safeParse(query).success).toBe(false);
  });

  it("accepts exactly 50 cards and a limit of exactly 100", () => {
    const cards = Array.from({ length: 50 }, (_, i) => `card-${i}`).join(",");
    expect(offersQuerySchema.safeParse({ cards, limit: "100" }).success).toBe(true);
  });
});

// Why these tests exist: the single-offer call takes a slug from the path and cards from the
// query. Both come from outside, so a bad value must stop at the contract, not at the database.
describe("single offer request", () => {
  it("accepts a slug and an optional card list", () => {
    expect(offerParamsSchema.safeParse({ slug: "sample-offer-1" }).success).toBe(true);
    expect(offerDetailQuerySchema.parse({}).cards).toBeUndefined();
    expect(offerDetailQuerySchema.parse({ cards: "a-card,b-card" }).cards).toEqual([
      "a-card",
      "b-card",
    ]);
  });

  it.each([
    ["an empty slug", ""],
    ["an uppercase slug", "Offer"],
    ["a slug with a space", "an offer"],
    ["a slug with a quote", "offer'--"],
    ["a slug over 100 characters", "a".repeat(101)],
  ])("rejects %s", (_name, slug) => {
    expect(offerParamsSchema.safeParse({ slug }).success).toBe(false);
  });

  it("rejects the same card twice, like the list does", () => {
    expect(offerDetailQuerySchema.safeParse({ cards: "a-card,a-card" }).success).toBe(
      false,
    );
  });
});

describe("offers query: q and category", () => {
  it("trims q and leaves both unset when absent", () => {
    expect(offersQuerySchema.parse({ q: "  pharm  " }).q).toBe("pharm");
    const none = offersQuerySchema.parse({});
    expect(none.q).toBeUndefined();
    expect(none.category).toBeUndefined();
  });

  it("refuses an empty, blank or too long q and a bad category slug", () => {
    expect(offersQuerySchema.safeParse({ q: "" }).success).toBe(false);
    expect(offersQuerySchema.safeParse({ q: "   " }).success).toBe(false);
    expect(
      offersQuerySchema.safeParse({ q: "x".repeat(MAX_SEARCH_LENGTH) }).success,
    ).toBe(true);
    expect(
      offersQuerySchema.safeParse({ q: "x".repeat(MAX_SEARCH_LENGTH + 1) }).success,
    ).toBe(false);
    expect(offersQuerySchema.safeParse({ category: "Bad Slug" }).success).toBe(false);
    expect(offersQuerySchema.parse({ category: "pharmacy" }).category).toBe("pharmacy");
  });
});
