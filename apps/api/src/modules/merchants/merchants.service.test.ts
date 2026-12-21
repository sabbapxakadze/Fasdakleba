import pino from "pino";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { parseEnv } from "../../config/env.js";
import { createDatabase, createPool } from "../../db/client.js";
import { categories, merchants } from "../../db/schema.js";
import { resetDatabase } from "../../db/test-helpers.js";
import { AppError } from "../../lib/app-error.js";
import { createMerchantsRepository } from "./merchants.repository.js";
import { createMerchantsService } from "./merchants.service.js";

const pool = createPool(parseEnv(process.env), pino({ level: "silent" }));
const db = createDatabase(pool);
const service = createMerchantsService(createMerchantsRepository(db));

beforeEach(() => resetDatabase(pool));
afterAll(() => pool.end());

async function addCategory(slug: string) {
  const [row] = await db
    .insert(categories)
    .values({ slug, nameKa: `ka-${slug}`, nameEn: slug, sortOrder: 1 })
    .returning({ id: categories.id });
  if (!row) throw new Error("insert failed");
  return row.id;
}

function addMerchant(categoryId: string, slug: string, nameEn: string) {
  return db.insert(merchants).values({ slug, nameKa: `ka-${slug}`, nameEn, categoryId });
}

async function expectAppError(promise: Promise<unknown>) {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(AppError);
  return error as AppError;
}

// Why these tests exist: the merchants service owns the filter rules (which merchants a
// category shows, what an unknown category means). They run on a real database.
describe("merchants service (real Postgres)", () => {
  it("returns every merchant with its category slug when there is no filter", async () => {
    const pharmacy = await addCategory("pharmacy");
    const fuel = await addCategory("fuel");
    await addMerchant(pharmacy, "p1", "P One");
    await addMerchant(fuel, "f1", "F One");

    const { merchants: result } = await service.listMerchants({});

    expect(result.map((m) => [m.slug, m.categorySlug]).sort()).toEqual([
      ["f1", "fuel"],
      ["p1", "pharmacy"],
    ]);
  });

  it("returns only the merchants of the requested category", async () => {
    const pharmacy = await addCategory("pharmacy");
    const fuel = await addCategory("fuel");
    await addMerchant(pharmacy, "p1", "P One");
    await addMerchant(pharmacy, "p2", "P Two");
    await addMerchant(fuel, "f1", "F One");

    const { merchants: result } = await service.listMerchants({ category: "pharmacy" });

    expect(result.map((m) => m.slug).sort()).toEqual(["p1", "p2"]);
  });

  it("returns an empty list for a category that exists but has no merchants", async () => {
    await addCategory("clothing");
    expect(await service.listMerchants({ category: "clothing" })).toEqual({
      merchants: [],
    });
  });

  it("throws a 404 AppError for a category that does not exist", async () => {
    const error = await expectAppError(service.listMerchants({ category: "ghost" }));
    expect(error).toMatchObject({ status: 404, code: "not_found" });
  });

  // Slugs, insert order and the wanted order all differ, so a missing ORDER BY shows up.
  it("orders merchants by English name, not by slug or insert order", async () => {
    const c = await addCategory("pharmacy");
    await addMerchant(c, "a-slug", "Zeta Shop");
    await addMerchant(c, "z-slug", "Alpha Shop");

    const { merchants: result } = await service.listMerchants({});

    expect(result.map((m) => m.nameEn)).toEqual(["Alpha Shop", "Zeta Shop"]);
  });

  it("exposes exactly the contract fields: no ids, no timestamps", async () => {
    const c = await addCategory("pharmacy");
    await addMerchant(c, "p1", "P One");

    const { merchants: result } = await service.listMerchants({});

    expect(Object.keys(result[0] ?? {}).sort()).toEqual([
      "categorySlug",
      "isSample",
      "nameEn",
      "nameKa",
      "slug",
      "websiteUrl",
    ]);
  });
});
