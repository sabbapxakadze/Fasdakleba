import pino from "pino";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { parseEnv } from "../../config/env.js";
import { createDatabase, createPool } from "../../db/client.js";
import { seedSampleData } from "../../db/sample-data.js";
import {
  addBank,
  addCard,
  addCategory,
  addMerchant,
  addOffer,
  addRule,
} from "../../db/test-factories.js";
import { resetDatabase } from "../../db/test-helpers.js";
import { createOffersRepository } from "./offers.repository.js";
import { createOffersService } from "./offers.service.js";

const pool = createPool(parseEnv(process.env), pino({ level: "silent" }));
const db = createDatabase(pool);

// Every offer, first page: what the 1.3 tests ask for.
const ALL = { cards: undefined, scope: "mine" as const, limit: 100, offset: 0 };

// 16:00 on 21 December 2026 in Tbilisi (12:00 UTC). "Today" in these tests is 2026-12-21.
const NOON = new Date("2026-12-21T12:00:00Z");

function serviceAt(moment: Date) {
  return createOffersService(createOffersRepository(db), () => moment);
}

async function slugsAt(moment: Date): Promise<string[]> {
  const { offers } = await serviceAt(moment).listOffers(ALL);
  return offers.map((offer) => offer.slug);
}

beforeEach(() => resetDatabase(pool));
afterAll(() => pool.end());

// A bank, a merchant and a category that most tests need.
async function basics(bankOverrides = {}) {
  const bankId = await addBank(db, "bank-a", bankOverrides);
  const merchantId = await addMerchant(db, await addCategory(db), "shop");
  return { bankId, merchantId };
}

// Why these tests exist: this service is where the rules from offer-rules.ts meet real data.
// They run on a real database, with a clock the test controls, and prove that an offer only
// reaches the response when every rule allows it.
describe("which offers are current (real Postgres, injected clock)", () => {
  it("returns only offers that have started and not ended", async () => {
    const { bankId, merchantId } = await basics();
    await addOffer(db, bankId, merchantId, { slug: "expired", validTo: "2026-12-20" });
    await addOffer(db, bankId, merchantId, { slug: "upcoming", validFrom: "2026-12-22" });
    await addOffer(db, bankId, merchantId, { slug: "running", validTo: "2026-12-31" });
    await addOffer(db, bankId, merchantId, { slug: "ends-today", validTo: "2026-12-21" });

    expect((await slugsAt(NOON)).sort()).toEqual(["ends-today", "running"]);
  });

  it("keeps an offer on its last day until midnight in Tbilisi, then drops it", async () => {
    const { bankId, merchantId } = await basics();
    await addOffer(db, bankId, merchantId, { slug: "last-day", validTo: "2026-12-21" });

    expect(await slugsAt(new Date("2026-12-21T19:59:00Z"))).toEqual(["last-day"]); // 23:59 in Tbilisi
    expect(await slugsAt(new Date("2026-12-21T20:00:00Z"))).toEqual([]); // 00:00 on the 22nd
  });

  it("shows an offer from midnight Tbilisi on its first day, not before", async () => {
    const { bankId, merchantId } = await basics();
    await addOffer(db, bankId, merchantId, {
      slug: "first-day",
      validFrom: "2026-12-22",
    });

    expect(await slugsAt(new Date("2026-12-21T19:59:00Z"))).toEqual([]);
    expect(await slugsAt(new Date("2026-12-21T20:00:00Z"))).toEqual(["first-day"]);
  });

  it("returns an offer with an unknown end date, with endsOn null", async () => {
    const { bankId, merchantId } = await basics();
    await addOffer(db, bankId, merchantId, {
      slug: "open-ended",
      validFrom: "2026-01-01",
    });

    const { offers } = await serviceAt(NOON).listOffers(ALL);

    expect(offers.map((o) => [o.slug, o.endsOn])).toEqual([["open-ended", null]]);
  });
});

describe("the bank permission rule (ADR 0003)", () => {
  it.each(["none", "asked", "refused"])(
    "does not return a REAL offer of a bank whose permission is %s",
    async (dataPermission) => {
      const { bankId, merchantId } = await basics({ dataPermission });
      await addOffer(db, bankId, merchantId, { slug: "real", isSample: false });

      expect(await slugsAt(NOON)).toEqual([]);
    },
  );

  it("returns a real offer once the bank has granted permission", async () => {
    const { bankId, merchantId } = await basics({ dataPermission: "granted" });
    await addOffer(db, bankId, merchantId, { slug: "real", isSample: false });

    expect(await slugsAt(NOON)).toEqual(["real"]);
  });

  it("returns a SAMPLE offer even when the bank has no permission, marked isSample", async () => {
    const { bankId, merchantId } = await basics({ dataPermission: "none" });
    await addOffer(db, bankId, merchantId, { slug: "fake", isSample: true });

    const { offers } = await serviceAt(NOON).listOffers(ALL);

    expect(offers.map((o) => [o.slug, o.isSample])).toEqual([["fake", true]]);
  });
});

describe("what each offer carries", () => {
  it("lists which cards qualify, for all three kinds of rule", async () => {
    const { bankId, merchantId } = await basics();
    const cardId = await addCard(db, bankId, "premium-card");
    const offerId = await addOffer(db, bankId, merchantId, { slug: "o" });
    await addRule(db, offerId, { ruleType: "card_product", cardProductId: cardId });
    await addRule(db, offerId, { ruleType: "bank_cards" });
    await addRule(db, offerId, { ruleType: "network", network: "visa" });

    const { offers } = await serviceAt(NOON).listOffers(ALL);

    expect(offers[0]?.eligibility).toEqual([
      { type: "bank_cards" },
      { type: "card_product", cardProductSlug: "premium-card" },
      { type: "network", network: "visa" },
    ]);
  });

  it("gives an offer with no rules an empty eligibility list (it applies to nobody)", async () => {
    const { bankId, merchantId } = await basics();
    await addOffer(db, bankId, merchantId, { slug: "no-rules" });

    const { offers } = await serviceAt(NOON).listOffers(ALL);

    expect(offers[0]?.eligibility).toEqual([]);
  });

  it("returns numbers as numbers, not as the decimal text the database driver gives", async () => {
    const { bankId, merchantId } = await basics();
    await addOffer(db, bankId, merchantId, {
      slug: "o",
      benefitValue: "7.50",
      maxBenefitGel: "30.00",
      minSpendGel: "20.00",
    });

    const [offer] = (await serviceAt(NOON).listOffers(ALL)).offers;

    expect(offer?.benefitValue).toBe(7.5);
    expect(offer?.maxBenefitGel).toBe(30);
    expect(offer?.minSpendGel).toBe(20);
  });

  it("returns the bank, the merchant and its category as compact references", async () => {
    const { bankId, merchantId } = await basics();
    await addOffer(db, bankId, merchantId, { slug: "o" });

    const [offer] = (await serviceAt(NOON).listOffers(ALL)).offers;

    expect(offer?.bank).toEqual({
      slug: "bank-a",
      nameKa: "ka-bank-a",
      nameEn: "bank-a",
    });
    expect(offer?.merchant).toEqual({
      slug: "shop",
      nameKa: "ka-shop",
      nameEn: "shop",
      categorySlug: "pharmacy",
    });
  });

  it("exposes exactly the contract fields: no ids, no bank permission, no timestamps", async () => {
    const { bankId, merchantId } = await basics();
    await addOffer(db, bankId, merchantId, { slug: "o" });

    const [offer] = (await serviceAt(NOON).listOffers(ALL)).offers;

    expect(Object.keys(offer ?? {}).sort()).toEqual([
      "bank",
      "benefitType",
      "benefitValue",
      "channel",
      "conditionsEn",
      "conditionsKa",
      "eligibility",
      "endsOn",
      "isSample",
      "lastVerifiedAt",
      "matchedCards",
      "maxBenefitGel",
      "merchant",
      "minSpendGel",
      "slug",
      "sourceUrl",
      "startsOn",
      "titleEn",
      "titleKa",
    ]);
  });

  it("returns every offer with its source link and last-verified time", async () => {
    const { bankId, merchantId } = await basics();
    await addOffer(db, bankId, merchantId, {
      slug: "o",
      sourceUrl: "https://example.com/where-it-came-from",
      lastVerifiedAt: new Date("2026-12-01T08:30:00Z"),
    });

    const [offer] = (await serviceAt(NOON).listOffers(ALL)).offers;

    expect(offer?.sourceUrl).toBe("https://example.com/where-it-came-from");
    expect(offer?.lastVerifiedAt).toBe("2026-12-01T08:30:00.000Z");
  });
});

describe("order", () => {
  // Slugs, insert order and the wanted order all differ, so a missing ORDER BY shows up.
  it("lists offers ending soonest first, unknown end last, ties by slug", async () => {
    const { bankId, merchantId } = await basics();
    await addOffer(db, bankId, merchantId, { slug: "m-late", validTo: "2026-12-30" });
    await addOffer(db, bankId, merchantId, { slug: "a-unknown" });
    await addOffer(db, bankId, merchantId, { slug: "z-soon", validTo: "2026-12-22" });
    await addOffer(db, bankId, merchantId, { slug: "b-soon", validTo: "2026-12-22" });

    expect(await slugsAt(NOON)).toEqual(["b-soon", "z-soon", "m-late", "a-unknown"]);
  });
});

describe("order of offers that end on the same day", () => {
  // Six offers with the same end date, inserted in reverse alphabetical order. With only two
  // tied offers the database might return them in the right order by chance; with six
  // inserted backwards, a missing slug tie-break is visible.
  it("lists them by slug", async () => {
    const { bankId, merchantId } = await basics();
    for (const letter of ["f", "e", "d", "c", "b", "a"]) {
      await addOffer(db, bankId, merchantId, {
        slug: `tie-${letter}`,
        validTo: "2026-12-25",
      });
    }

    expect(await slugsAt(NOON)).toEqual([
      "tie-a",
      "tie-b",
      "tie-c",
      "tie-d",
      "tie-e",
      "tie-f",
    ]);
  });
});

describe("the sample seed", () => {
  it("shows exactly the five current sample offers and hides the expired and upcoming ones", async () => {
    await seedSampleData(db, NOON);

    expect(await slugsAt(NOON)).toEqual([
      "sample-offer-supermarket-ends-today",
      "sample-offer-supermarket-bankwide",
      "sample-offer-restaurant-other",
      "sample-offer-pharmacy-card",
      "sample-offer-fuel-network",
    ]);
  });
});
