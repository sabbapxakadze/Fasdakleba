/**
 * `pnpm --filter @fasdakleba/api db:migrate`: applies pending migrations to the database in
 * DATABASE_URL (the development database). Exit code 0 on success, 1 on any problem.
 */
import { parseEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createDatabase, createPool } from "./client.js";
import { runMigrations } from "./migrations.js";

let env;
try {
  env = parseEnv();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}

const pool = createPool(env, createLogger({ ...env, LOG_LEVEL: "error" }));

try {
  await runMigrations(createDatabase(pool));
  process.stdout.write("Migrations are up to date.\n");
} catch (error) {
  process.stderr.write(
    `Migration failed: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
