import pino from "pino";
import { afterAll, describe, expect, it } from "vitest";
import { parseEnv } from "../config/env.js";
import { createDatabase, createPool } from "./client.js";
import { banks } from "./schema.js";
import { resetDatabase } from "./test-helpers.js";

const pool = createPool(parseEnv(process.env), pino({ level: "silent" }));
const db = createDatabase(pool);
afterAll(() => pool.end());

// Why these tests exist: every database test relies on resetDatabase to start clean, and it
// deletes data, so it must work AND must refuse to run anywhere but a "_test" database.
describe("resetDatabase", () => {
  it("removes the rows from every table", async () => {
    await db.insert(banks).values({ slug: "reset-me", nameKa: "ა", nameEn: "A" });
    expect(await db.select().from(banks)).not.toHaveLength(0);

    await resetDatabase(pool);

    expect(await db.select().from(banks)).toHaveLength(0);
  });

  it("refuses to empty a database whose name does not end with _test", async () => {
    let queries = 0;
    const fakePool = {
      query: async (sql: string) => {
        queries += 1;
        return { rows: [{ name: "fasdakleba_dev", tablename: "bank" }], sql };
      },
    };

    await expect(resetDatabase(fakePool as never)).rejects.toThrow(/_test/);
    expect(queries).toBe(1); // it only asked for the name; it never reached the TRUNCATE
  });
});
