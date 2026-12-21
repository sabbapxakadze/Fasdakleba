import pino from "pino";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { parseEnv } from "../../config/env.js";
import { createDatabase, createPool } from "../../db/client.js";
import { categories } from "../../db/schema.js";
import { resetDatabase } from "../../db/test-helpers.js";
import { createCategoriesRepository } from "./categories.repository.js";
import { createCategoriesService } from "./categories.service.js";

const pool = createPool(parseEnv(process.env), pino({ level: "silent" }));
const db = createDatabase(pool);
const service = createCategoriesService(createCategoriesRepository(db));

beforeEach(() => resetDatabase(pool));
afterAll(() => pool.end());

const add = (slug: string, sortOrder: number) =>
  db.insert(categories).values({ slug, nameKa: `ka-${slug}`, nameEn: slug, sortOrder });

// Why these tests exist: the app shows categories in the order we choose (sort_order), not
// alphabetically, so the order is a rule of its own. Slugs below are alphabetical in the
// opposite direction of sort_order, and inserted in a third order, so a missing ORDER BY shows.
describe("categories service (real Postgres)", () => {
  it("lists categories by sort_order", async () => {
    await add("m-second", 2);
    await add("z-first", 1);
    await add("a-third", 3);

    const { categories: result } = await service.listCategories();

    expect(result.map((c) => c.slug)).toEqual(["z-first", "m-second", "a-third"]);
  });

  it("returns an empty list when there are no categories", async () => {
    expect(await service.listCategories()).toEqual({ categories: [] });
  });

  it("exposes exactly the contract fields: no ids, no sort_order", async () => {
    await add("pharmacy", 1);
    const { categories: result } = await service.listCategories();
    expect(Object.keys(result[0] ?? {}).sort()).toEqual(["nameEn", "nameKa", "slug"]);
  });
});
