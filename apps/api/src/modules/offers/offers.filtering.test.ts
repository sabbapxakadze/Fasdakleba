import pino from "pino";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { CardNetwork, Eligibility } from "@fasdakleba/contracts";
import { parseEnv } from "../../config/env.js";
import { createDatabase, createPool } from "../../db/client.js";
import {
  addBank,
  addCard,
  addCategory,
  addMerchant,
  addOffer,
  addRule,
} from "../../db/test-factories.js";
import { resetDatabase } from "../../db/test-helpers.js";
import { matchingCardSlugs, type SelectedCard } from "./offer-matching.js";
import { createOffersRepository } from "./offers.repository.js";
import { createOffersService } from "./offers.service.js";

const pool = createPool(parseEnv(process.env), pino({ level: "silent" }));
const db = createDatabase(pool);
const NOON = new Date("2026-12-21T12:00:00Z");
const service = createOffersService(createOffersRepository(db), () => NOON);

beforeEach(() => resetDatabase(pool));
afterAll(() => pool.end());

// ---- A small world: two banks, four cards, and offers that exercise every kind of rule ----

const CARDS: (SelectedCard & { bank: "A" | "B" })[] = [
  { slug: "a-visa", bankSlug: "bank-a", network: "visa", bank: "A" },
  { slug: "a-mc", bankSlug: "bank-a", network: "mastercard", bank: "A" },
  { slug: "b-visa", bankSlug: "bank-b", network: "visa", bank: "B" },
  { slug: "b-mc", bankSlug: "bank-b", network: "mastercard", bank: "B" },
];

const card = (cardProductSlug: string): Eligibility => ({
  type: "card_product",
  cardProductSlug,
});
const net = (network: CardNetwork): Eligibility => ({ type: "network", network });
const ALL_BANK: Eligibility = { type: "bank_cards" };

const OFFERS: { slug: string; bank: "A" | "B"; rules: Eligibility[]; validTo: string }[] =
  [
    { slug: "o-card-a-mc", bank: "A", rules: [card("a-mc")], validTo: "2026-12-22" },
    { slug: "o-bank-a", bank: "A", rules: [ALL_BANK], validTo: "2026-12-23" },
    { slug: "o-net-visa-a", bank: "A", rules: [net("visa")], validTo: "2026-12-24" },
    { slug: "o-net-visa-b", bank: "B", rules: [net("visa")], validTo: "2026-12-25" },
    { slug: "o-bank-b", bank: "B", rules: [ALL_BANK], validTo: "2026-12-26" },
    {
      slug: "o-mixed-b",
      bank: "B",
      rules: [card("b-mc"), net("visa")],
      validTo: "2026-12-27",
    },
    { slug: "o-no-rules-a", bank: "A", rules: [], validTo: "2026-12-28" },
  ];

async function buildWorld() {
  const bankIds = { A: await addBank(db, "bank-a"), B: await addBank(db, "bank-b") };
  const merchantId = await addMerchant(db, await addCategory(db), "shop");
  const cardIds = new Map<string, string>();
  for (const c of CARDS)
    cardIds.set(c.slug, await addCard(db, bankIds[c.bank], c.slug, c.network));
  for (const offer of OFFERS) {
    const offerId = await addOffer(db, bankIds[offer.bank], merchantId, {
      slug: offer.slug,
      validTo: offer.validTo,
    });
    for (const rule of offer.rules) {
      await addRule(db, offerId, {
        ruleType: rule.type,
        cardProductId:
          rule.type === "card_product" ? cardIds.get(rule.cardProductSlug) : undefined,
        network: rule.type === "network" ? rule.network : undefined,
      });
    }
  }
}

const bankSlugOf = (offer: { bank: "A" | "B" }) =>
  offer.bank === "A" ? "bank-a" : "bank-b";

async function slugsFor(cards: string[] | undefined, limit = 100, offset = 0) {
  const result = await service.listOffers({ cards, scope: "mine", limit, offset });
  return { ...result, slugs: result.offers.map((o) => o.slug) };
}

// Why this test exists: the database picks which offers match (matchesAnyCard, in SQL) and
// plain code works out which of your cards matched (matchingCardSlugs). They are two
// versions of one rule, so a mistake in either would quietly show wrong offers. This checks
// that they agree for every possible set of cards, against the answer worked out by the plain
// code from the definitions above.
describe("SQL filter and plain-code matching agree", () => {
  const subsets: string[][] = [];
  for (let mask = 1; mask < 1 << CARDS.length; mask++) {
    subsets.push(CARDS.filter((_, i) => mask & (1 << i)).map((c) => c.slug));
  }

  it("covers every non-empty combination of the four cards", () => {
    expect(subsets).toHaveLength(15);
  });

  it.each(subsets.map((s) => [s.join("+"), s] as const))(
    "for the cards %s",
    async (_name, slugs) => {
      await buildWorld();
      const chosen = slugs.map((slug) => CARDS.find((c) => c.slug === slug)!);

      const expected = OFFERS.flatMap((offer) => {
        const matched = matchingCardSlugs(offer.rules, bankSlugOf(offer), chosen);
        return matched.length > 0 ? [[offer.slug, matched] as const] : [];
      }).sort();

      const { offers } = await service.listOffers({
        cards: slugs,
        scope: "mine",
        limit: 100,
        offset: 0,
      });
      const actual = offers.map((o) => [o.slug, o.matchedCards] as const).sort();

      expect(actual).toEqual(expected);
    },
  );
});

describe("offers for my cards (real Postgres)", () => {
  it("does not give a bank's Visa offer to a Visa card of another bank", async () => {
    await buildWorld();
    const { slugs } = await slugsFor(["b-visa"]);
    expect(slugs.sort()).toEqual(["o-bank-b", "o-mixed-b", "o-net-visa-b"]);
    expect(slugs).not.toContain("o-net-visa-a");
  });

  it("returns offers for all cards of a bank and for one specific card", async () => {
    await buildWorld();
    const { slugs } = await slugsFor(["a-mc"]);
    expect(slugs.sort()).toEqual(["o-bank-a", "o-card-a-mc"]);
  });

  it("never returns an offer that has no rules", async () => {
    await buildWorld();
    const { slugs } = await slugsFor(CARDS.map((c) => c.slug));
    expect(slugs).not.toContain("o-no-rules-a");
  });

  it("lists matchedCards in the order the cards were given", async () => {
    await buildWorld();
    const forward = await service.listOffers({
      cards: ["a-visa", "a-mc"],
      scope: "mine",
      limit: 100,
      offset: 0,
    });
    const backward = await service.listOffers({
      cards: ["a-mc", "a-visa"],
      scope: "mine",
      limit: 100,
      offset: 0,
    });
    const pick = (r: typeof forward) =>
      r.offers.find((o) => o.slug === "o-bank-a")?.matchedCards;
    expect(pick(forward)).toEqual(["a-visa", "a-mc"]);
    expect(pick(backward)).toEqual(["a-mc", "a-visa"]);
  });

  it("returns every current offer, with matchedCards empty, when no cards are given", async () => {
    await buildWorld();
    const result = await slugsFor(undefined);
    expect(result.total).toBe(OFFERS.length);
    expect(result.offers.every((o) => o.matchedCards.length === 0)).toBe(true);
    expect(result.slugs).toContain("o-no-rules-a");
  });

  it("reports unknown cards and still answers for the known ones", async () => {
    await buildWorld();
    const result = await slugsFor(["ghost", "a-mc", "ghost-2"]);
    expect(result.unknownCards).toEqual(["ghost", "ghost-2"]);
    expect(result.slugs.sort()).toEqual(["o-bank-a", "o-card-a-mc"]);
  });

  it("returns no offers, total 0 and the unknown cards when no card exists", async () => {
    await buildWorld();
    const result = await slugsFor(["ghost"]);
    expect(result).toMatchObject({ offers: [], total: 0, unknownCards: ["ghost"] });
  });

  it("does not count or return expired offers, or offers of a bank without permission", async () => {
    await buildWorld();
    const bankId = await addBank(db, "bank-c", { dataPermission: "asked" });
    const merchantId = await addMerchant(db, await addCategory(db, "other"), "shop-2");
    await addOffer(db, bankId, merchantId, {
      slug: "real-no-permission",
      isSample: false,
    });
    const expiredId = await addOffer(db, await addBank(db, "bank-d"), merchantId, {
      slug: "expired",
      validTo: "2026-12-20",
    });
    await addRule(db, expiredId, { ruleType: "bank_cards" });

    const result = await slugsFor(undefined);
    expect(result.total).toBe(OFFERS.length);
    expect(result.slugs).not.toContain("real-no-permission");
    expect(result.slugs).not.toContain("expired");
  });
});

describe("paging (real Postgres)", () => {
  it("returns the pages one after another with no gaps or repeats, and the same total", async () => {
    await buildWorld();
    const full = await slugsFor(undefined);
    const pages = [
      await slugsFor(undefined, 3, 0),
      await slugsFor(undefined, 3, 3),
      await slugsFor(undefined, 3, 6),
    ];
    expect(pages.map((p) => p.total)).toEqual([7, 7, 7]);
    expect(pages.map((p) => p.slugs.length)).toEqual([3, 3, 1]);
    expect(pages.flatMap((p) => p.slugs)).toEqual(full.slugs);
  });

  it("pages a filtered list, with the total counting only the matches", async () => {
    await buildWorld();
    const first = await slugsFor(["a-visa"], 1, 0);
    const second = await slugsFor(["a-visa"], 1, 1);
    const third = await slugsFor(["a-visa"], 1, 2);
    expect(first.total).toBe(2); // o-bank-a and o-net-visa-a
    expect([...first.slugs, ...second.slugs]).toEqual(["o-bank-a", "o-net-visa-a"]);
    expect(third.slugs).toEqual([]);
  });

  it("answers an offset past the end with an empty page and the real total", async () => {
    await buildWorld();
    const result = await slugsFor(undefined, 10, 500);
    expect(result).toMatchObject({ offers: [], total: 7, limit: 10, offset: 500 });
  });
});

// Why these tests exist: the speed of this endpoint comes from what the service does NOT ask
// the database for. The answers would be correct even if it loaded everything, so only
// watching the calls can protect the optimisation from being undone by accident.
describe("what the service asks the database for", () => {
  function watched() {
    const real = createOffersRepository(db);
    const calls = {
      page: 0,
      count: 0,
      ruleRows: [] as Awaited<ReturnType<typeof real.findEligibilityRows>>[],
    };
    const repository = {
      ...real,
      findOfferPage: (...args: Parameters<typeof real.findOfferPage>) => {
        calls.page += 1;
        return real.findOfferPage(...args);
      },
      countOffers: (...args: Parameters<typeof real.countOffers>) => {
        calls.count += 1;
        return real.countOffers(...args);
      },
      findEligibilityRows: async (offerIds: string[]) => {
        const rows = await real.findEligibilityRows(offerIds);
        // Record what actually came back, not just what was asked for.
        calls.ruleRows.push(rows);
        return rows;
      },
    };
    return { service: createOffersService(repository, () => NOON), calls };
  }

  it("fetches the eligibility rules of the page's offers only, not of every offer", async () => {
    await buildWorld();
    const { service: watchedService, calls } = watched();

    const result = await watchedService.listOffers({
      cards: undefined,
      scope: "mine",
      limit: 2,
      offset: 0,
    });

    expect(result.total).toBe(OFFERS.length);
    expect(calls.ruleRows).toHaveLength(1);
    // The world has seven offers with one or two rules each; only two offers were on the page.
    const offersWithRules = new Set(calls.ruleRows[0]?.map((row) => row.offerId));
    expect(offersWithRules.size).toBeLessThanOrEqual(2);
  });

  it("does not ask for any rules when the page is empty", async () => {
    await buildWorld();
    const { service: watchedService, calls } = watched();

    await watchedService.listOffers({
      cards: undefined,
      scope: "mine",
      limit: 10,
      offset: 500,
    });

    expect(calls.ruleRows).toEqual([]);
  });

  it("does not query offers at all when none of the given cards exist", async () => {
    await buildWorld();
    const { service: watchedService, calls } = watched();

    await watchedService.listOffers({
      cards: ["ghost"],
      scope: "mine",
      limit: 10,
      offset: 0,
    });

    expect(calls.page).toBe(0);
    expect(calls.count).toBe(0);
  });

  it("asks for one page and one count, whatever the number of offers", async () => {
    await buildWorld();
    const { service: watchedService, calls } = watched();

    await watchedService.listOffers({
      cards: ["a-visa"],
      scope: "mine",
      limit: 5,
      offset: 0,
    });

    expect([calls.page, calls.count]).toEqual([1, 1]);
  });
});
