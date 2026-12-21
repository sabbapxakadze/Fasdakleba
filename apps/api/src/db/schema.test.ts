import { eq } from "drizzle-orm";
import pino from "pino";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { parseEnv } from "../config/env.js";
import { createDatabase, createPool } from "./client.js";
import { banks, cardProducts, categories, merchants } from "./schema.js";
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
