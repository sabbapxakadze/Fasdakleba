import pino from "pino";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { parseEnv } from "../../config/env.js";
import { createDatabase, createPool } from "../../db/client.js";
import { banks, cardProducts } from "../../db/schema.js";
import { resetDatabase } from "../../db/test-helpers.js";
import { createBanksRepository } from "./banks.repository.js";
import { createBanksService } from "./banks.service.js";

const pool = createPool(parseEnv(process.env), pino({ level: "silent" }));
const db = createDatabase(pool);
const service = createBanksService(createBanksRepository(db));

beforeEach(() => resetDatabase(pool));
afterAll(() => pool.end());

async function addBank(slug: string, nameEn: string) {
  const [row] = await db
    .insert(banks)
    .values({ slug, nameKa: `ka-${nameEn}`, nameEn })
    .returning({ id: banks.id });
  if (!row) throw new Error("insert failed");
  return row.id;
}

function addCard(bankId: string, slug: string, tierRank: number) {
  return db.insert(cardProducts).values({
    slug,
    bankId,
    nameKa: `ka-${slug}`,
    nameEn: slug,
    network: "visa",
    kind: "debit",
    tierRank,
  });
}

// Why these tests exist: the response shape is built here from flat rows, so the grouping
// (a card under the right bank) and the ordering (what the app will show first) are rules
// of their own. They run against a real database, not a mock.
describe("banks service (real Postgres)", () => {
  it("puts each card under its own bank", async () => {
    const a = await addBank("bank-a", "A");
    const b = await addBank("bank-b", "B");
    await addCard(a, "a-card", 1);
    await addCard(b, "b-card", 1);

    const { banks: result } = await service.listBanksWithCardProducts();

    expect(
      result.map((bank) => [bank.slug, bank.cardProducts.map((card) => card.slug)]),
    ).toEqual([
      ["bank-a", ["a-card"]],
      ["bank-b", ["b-card"]],
    ]);
  });

  // In both ordering tests the slugs are chosen so that alphabetical order, insert order and
  // the wanted order are all different. Otherwise a missing ORDER BY would go unnoticed.
  it("orders cards from the most basic tier to the most premium, whatever the insert order", async () => {
    const a = await addBank("bank-a", "A");
    await addCard(a, "a-premium", 3);
    await addCard(a, "z-basic", 1);
    await addCard(a, "m-gold", 2);

    const { banks: result } = await service.listBanksWithCardProducts();

    expect(result[0]?.cardProducts.map((card) => card.slug)).toEqual([
      "z-basic",
      "m-gold",
      "a-premium",
    ]);
  });

  it("orders banks by English name, not by slug or insert order", async () => {
    await addBank("a-slug", "Zeta");
    await addBank("z-slug", "Alpha");

    const { banks: result } = await service.listBanksWithCardProducts();

    expect(result.map((bank) => bank.nameEn)).toEqual(["Alpha", "Zeta"]);
  });

  it("returns a bank that has no cards, with an empty list", async () => {
    await addBank("lonely", "Lonely");

    const { banks: result } = await service.listBanksWithCardProducts();

    expect(result).toHaveLength(1);
    expect(result[0]?.cardProducts).toEqual([]);
  });

  it("does not expose internal fields such as ids or data_permission", async () => {
    const a = await addBank("bank-a", "A");
    await addCard(a, "card", 1);

    const { banks: result } = await service.listBanksWithCardProducts();

    expect(Object.keys(result[0] ?? {}).sort()).toEqual([
      "cardProducts",
      "isSample",
      "nameEn",
      "nameKa",
      "slug",
    ]);
    expect(Object.keys(result[0]?.cardProducts[0] ?? {}).sort()).toEqual([
      "isSample",
      "kind",
      "nameEn",
      "nameKa",
      "network",
      "slug",
      "tierRank",
    ]);
  });
});
