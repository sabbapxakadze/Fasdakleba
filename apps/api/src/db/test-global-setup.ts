import pino from "pino";
import { parseEnv } from "../config/env.js";
import { createDatabase, createPool } from "./client.js";
import { runMigrations } from "./migrations.js";
import { prepareTestEnv } from "./test-env.js";

/**
 * Runs once before the whole test run (vitest `globalSetup`): brings the test database's
 * tables up to date with the migration files. Tests then only empty tables, never create them.
 */
export default async function setup(): Promise<void> {
  prepareTestEnv();
  const pool = createPool(parseEnv(process.env), pino({ level: "silent" }));
  try {
    await runMigrations(createDatabase(pool));
  } finally {
    await pool.end();
  }
}
