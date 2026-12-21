import pino from "pino";
import { afterAll, describe, expect, it } from "vitest";
import { parseEnv } from "../config/env.js";
import { createPool } from "./client.js";

const env = parseEnv(process.env);
const pool = createPool(env, pino({ level: "silent" }));

afterAll(async () => {
  await pool.end();
});

// Why these tests exist: they are the first tests that talk to a REAL Postgres (no mock),
// the way every later repository test will. They prove the test setup really points at the
// test database, and that a database connection dropped while idle cannot crash the server.
describe("database pool (real Postgres)", () => {
  it("is connected to the test database, never the development one", async () => {
    const result = await pool.query<{ name: string }>(
      "select current_database() as name",
    );
    expect(result.rows[0]?.name).toBe("fasdakleba_test");
  });

  it("survives an error on an idle connection (an unhandled pool error would stop the process)", () => {
    expect(() =>
      pool.emit("error", new Error("simulated dropped connection")),
    ).not.toThrow();
  });
});
