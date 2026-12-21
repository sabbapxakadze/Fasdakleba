import { eq } from "drizzle-orm";
import pino from "pino";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { parseEnv } from "../config/env.js";
import { createDatabase, createPool } from "./client.js";
import {
  banks,
  cardProducts,
  categories,
  merchants,
  offerEligibility,
  offers,
} from "./schema.js";
import {
  addBank,
  addCard,
  addCategory,
  addMerchant,
  addOffer,
  offerValues,
} from "./test-factories.js";
import { pgErrorCode, resetDatabase } from "./test-helpers.js";

const pool = createPool(parseEnv(process.env), pino({ level: "silent" }));
const db = createDatabase(pool);

// Every test below inserts the slug "b1". That only works because each test starts from an
// empty database (resetDatabase): if the reset were missing, the second insert would fail.
beforeEach(() => resetDatabase(pool));
afterAll(() => pool.end());

const bank = { slug: "b1", nameKa: "ბანკი", nameEn: "Bank" };

async function insertBank() {
  const [row] = await db.insert(banks).values(bank).returning({ id: banks.id });
  if (!row) throw new Error("insert failed");
  return row.id;
}

const card = (bankId: string) => ({
  slug: "c1",
  bankId,
  nameKa: "ბარათი",
  nameEn: "Card",
  network: "visa",
  kind: "debit",
  tierRank: 1,
});

// Why these tests exist: the database must defend itself, not rely on the API being careful.
// Each one proves that a bad row is refused by Postgres (error codes: 23505 unique,
// 23514 check, 23503 foreign key).
describe("schema constraints (real Postgres)", () => {
  it("accepts a valid bank with a valid card", async () => {
    const bankId = await insertBank();
    await db.insert(cardProducts).values(card(bankId));
    expect(await db.select().from(cardProducts)).toHaveLength(1);
  });

  it("refuses two banks with the same slug", async () => {
    await insertBank();
    const error = await db
      .insert(banks)
      .values(bank)
      .catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23505");
  });

  it("refuses a data_permission value that is not in the list", async () => {
    const error = await db
      .insert(banks)
      .values({ ...bank, dataPermission: "maybe" })
      .catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23514");
  });

  it("refuses an unknown card network", async () => {
    const bankId = await insertBank();
    const error = await db
      .insert(cardProducts)
      .values({ ...card(bankId), network: "amex" })
      .catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23514");
  });

  it("refuses a tier rank below 1", async () => {
    const bankId = await insertBank();
    const error = await db
      .insert(cardProducts)
      .values({ ...card(bankId), tierRank: 0 })
      .catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23514");
  });

  it("refuses a card whose bank does not exist", async () => {
    const error = await db
      .insert(cardProducts)
      .values(card("00000000-0000-0000-0000-000000000000"))
      .catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23503");
  });
});

const category = { slug: "c1", nameKa: "კატეგორია", nameEn: "Category", sortOrder: 1 };

async function insertCategory() {
  const [row] = await db
    .insert(categories)
    .values(category)
    .returning({ id: categories.id });
  if (!row) throw new Error("insert failed");
  return row.id;
}

const merchant = (categoryId: string) => ({
  slug: "m1",
  nameKa: "მაღაზია",
  nameEn: "Shop",
  categoryId,
});

// Same idea for categories and merchants: the database itself refuses bad rows.
describe("schema constraints: categories and merchants (real Postgres)", () => {
  it("accepts a valid category with a valid merchant", async () => {
    const categoryId = await insertCategory();
    await db.insert(merchants).values(merchant(categoryId));
    expect(await db.select().from(merchants)).toHaveLength(1);
  });

  it("refuses two categories with the same slug", async () => {
    await insertCategory();
    const error = await db
      .insert(categories)
      .values(category)
      .catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23505");
  });

  it("refuses two merchants with the same slug", async () => {
    const categoryId = await insertCategory();
    await db.insert(merchants).values(merchant(categoryId));
    const error = await db
      .insert(merchants)
      .values(merchant(categoryId))
      .catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23505");
  });

  it("refuses a merchant whose category does not exist", async () => {
    const error = await db
      .insert(merchants)
      .values(merchant("00000000-0000-0000-0000-000000000000"))
      .catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23503");
  });

  it("refuses to delete a category that still has merchants", async () => {
    const categoryId = await insertCategory();
    await db.insert(merchants).values(merchant(categoryId));
    const error = await db
      .delete(categories)
      .where(eq(categories.id, categoryId))
      .catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23503");
  });
});

// Offers: every rule the database enforces on its own. Several of these fail on purpose-built
// bad rows; one (percent with no value) guards against SQL's "NULL passes a CHECK" trap.
describe("schema constraints: offers (real Postgres)", () => {
  async function ids() {
    const bankId = await addBank(db, "bank-a");
    const merchantId = await addMerchant(db, await addCategory(db), "shop");
    return { bankId, merchantId };
  }

  it("accepts a valid offer", async () => {
    const { bankId, merchantId } = await ids();
    await addOffer(db, bankId, merchantId);
    expect(await db.select().from(offers)).toHaveLength(1);
  });

  it("refuses two offers with the same slug", async () => {
    const { bankId, merchantId } = await ids();
    await addOffer(db, bankId, merchantId);
    const error = await addOffer(db, bankId, merchantId).catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23505");
  });

  it.each([
    [
      "a percent offer with no value (NULL must not slip through a CHECK)",
      { benefitValue: null },
    ],
    ["a percent of zero", { benefitValue: "0.00" }],
    ["a percent above 100", { benefitValue: "100.01" }],
    ["an 'other' offer that has a value", { benefitType: "other", benefitValue: "5.00" }],
    ["an unknown benefit type", { benefitType: "points", benefitValue: null }],
    ["an unknown channel", { channel: "telepathy" }],
    [
      "an end date before the start date",
      { validFrom: "2026-12-10", validTo: "2026-12-09" },
    ],
    ["a source that is not an http(s) address", { sourceUrl: "example.com/offer" }],
    ["a source with another scheme", { sourceUrl: "ftp://example.com/offer" }],
    ["a maximum benefit of zero", { maxBenefitGel: "0.00" }],
    ["a negative minimum spend", { minSpendGel: "-1.00" }],
  ])("refuses %s", async (_name, overrides) => {
    const { bankId, merchantId } = await ids();
    const error = await db
      .insert(offers)
      .values(offerValues(bankId, merchantId, overrides))
      .catch((e: unknown) => e);
    expect(pgErrorCode(error)).toBe("23514");
  });

  it("accepts an 'other' offer with no value, and an offer with no dates", async () => {
    const { bankId, merchantId } = await ids();
    await addOffer(db, bankId, merchantId, { benefitType: "other", benefitValue: null });
    expect(await db.select().from(offers)).toHaveLength(1);
  });

  it("accepts an offer that starts and ends on the same day", async () => {
    const { bankId, merchantId } = await ids();
    await addOffer(db, bankId, merchantId, {
      validFrom: "2026-12-10",
      validTo: "2026-12-10",
    });
    expect(await db.select().from(offers)).toHaveLength(1);
  });

  it("refuses an offer whose bank or merchant does not exist", async () => {
    const { bankId, merchantId } = await ids();
    const nobody = "00000000-0000-0000-0000-000000000000";
    const noBank = await addOffer(db, nobody, merchantId).catch((e: unknown) => e);
    const noMerchant = await addOffer(db, bankId, nobody).catch((e: unknown) => e);
    expect(pgErrorCode(noBank)).toBe("23503");
    expect(pgErrorCode(noMerchant)).toBe("23503");
  });
});

describe("schema constraints: offer eligibility (real Postgres)", () => {
  async function setup() {
    const bankId = await addBank(db, "bank-a");
    const merchantId = await addMerchant(db, await addCategory(db), "shop");
    const offerId = await addOffer(db, bankId, merchantId);
    const cardId = await addCard(db, bankId, "card-a");
    return { offerId, cardId };
  }

  const insertRule = (row: typeof offerEligibility.$inferInsert) =>
    db
      .insert(offerEligibility)
      .values(row)
      .catch((e: unknown) => e);

  it("accepts one rule of each kind", async () => {
    const { offerId, cardId } = await setup();
    await db.insert(offerEligibility).values([
      { offerId, ruleType: "card_product", cardProductId: cardId },
      { offerId, ruleType: "bank_cards" },
      { offerId, ruleType: "network", network: "visa" },
    ]);
    expect(await db.select().from(offerEligibility)).toHaveLength(3);
  });

  it("refuses a card rule with no card", async () => {
    const { offerId } = await setup();
    expect(pgErrorCode(await insertRule({ offerId, ruleType: "card_product" }))).toBe(
      "23514",
    );
  });

  it("refuses a bank-cards rule that also names a network", async () => {
    const { offerId } = await setup();
    const error = await insertRule({ offerId, ruleType: "bank_cards", network: "visa" });
    expect(pgErrorCode(error)).toBe("23514");
  });

  it("refuses a network rule with no network, and with an unknown network", async () => {
    const { offerId } = await setup();
    expect(pgErrorCode(await insertRule({ offerId, ruleType: "network" }))).toBe("23514");
    const unknown = await insertRule({ offerId, ruleType: "network", network: "amex" });
    expect(pgErrorCode(unknown)).toBe("23514");
  });

  it("refuses an unknown rule type", async () => {
    const { offerId } = await setup();
    expect(pgErrorCode(await insertRule({ offerId, ruleType: "everyone" }))).toBe(
      "23514",
    );
  });

  it("refuses the same rule twice, even when its empty columns are NULL", async () => {
    const { offerId } = await setup();
    await db.insert(offerEligibility).values({ offerId, ruleType: "bank_cards" });
    const error = await insertRule({ offerId, ruleType: "bank_cards" });
    expect(pgErrorCode(error)).toBe("23505");
  });

  it("deletes an offer's rules together with the offer", async () => {
    const { offerId } = await setup();
    await db.insert(offerEligibility).values({ offerId, ruleType: "bank_cards" });
    await db.delete(offers).where(eq(offers.id, offerId));
    expect(await db.select().from(offerEligibility)).toHaveLength(0);
  });
});
