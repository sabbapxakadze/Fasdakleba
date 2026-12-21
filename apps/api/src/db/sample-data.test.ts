import pino from "pino";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { parseEnv } from "../config/env.js";
import { createDatabase, createPool } from "./client.js";
import {
  SAMPLE_BANKS,
  SAMPLE_MERCHANTS,
  SEED_CATEGORIES,
  seedSampleData,
} from "./sample-data.js";
import { banks, cardProducts, categories, merchants } from "./schema.js";
import { resetDatabase } from "./test-helpers.js";

const pool = createPool(parseEnv(process.env), pino({ level: "silent" }));
const db = createDatabase(pool);
beforeEach(() => resetDatabase(pool));
afterAll(() => pool.end());

const expectedCards = SAMPLE_BANKS.reduce((sum, bank) => sum + bank.cards.length, 0);

// Why these tests exist: the seed is run by hand, often more than once. Running it twice
// must not duplicate rows, and nothing it inserts may look like real data.
describe("seedSampleData", () => {
  it("inserts every sample bank and card", async () => {
    await seedSampleData(db);
    expect(await db.select().from(banks)).toHaveLength(SAMPLE_BANKS.length);
    expect(await db.select().from(cardProducts)).toHaveLength(expectedCards);
  });

  it("leaves exactly the same rows when run twice", async () => {
    await seedSampleData(db);
    await seedSampleData(db);
    expect(await db.select().from(banks)).toHaveLength(SAMPLE_BANKS.length);
    expect(await db.select().from(cardProducts)).toHaveLength(expectedCards);
  });

  it("marks every row as sample data", async () => {
    await seedSampleData(db);
    const all = [
      ...(await db.select().from(banks)),
      ...(await db.select().from(cardProducts)),
    ];
    expect(all.length).toBeGreaterThan(0);
    expect(all.every((row) => row.isSample)).toBe(true);
  });

  it("inserts the categories and merchants, and a second run adds nothing", async () => {
    await seedSampleData(db);
    await seedSampleData(db);
    expect(await db.select().from(categories)).toHaveLength(SEED_CATEGORIES.length);
    expect(await db.select().from(merchants)).toHaveLength(SAMPLE_MERCHANTS.length);
  });

  it("marks every merchant as sample data", async () => {
    await seedSampleData(db);
    const rows = await db.select().from(merchants);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.isSample)).toBe(true);
  });

  it("gives every sample merchant a category that exists", () => {
    const known = new Set(SEED_CATEGORIES.map((category) => category.slug));
    expect(SAMPLE_MERCHANTS.every((merchant) => known.has(merchant.categorySlug))).toBe(
      true,
    );
  });
});
