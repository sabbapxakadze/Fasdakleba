/**
 * `pnpm --filter @fasdakleba/api db:check`: proves the local database role and database in
 * DATABASE_URL work. It runs one harmless query and prints who it connected as. It prints
 * no password. Exit code 0 on success, 1 on any problem.
 */
import { parseEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createPool } from "./client.js";

let env;
try {
  env = parseEnv();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}

const logger = createLogger({ ...env, LOG_LEVEL: "error" });
const pool = createPool(env, logger);

try {
  const result = await pool.query<{ db: string; usr: string; version: string }>(
    "select current_database() as db, current_user as usr, version() as version",
  );
  const row = result.rows[0];
  process.stdout.write(`Connected to database "${row?.db}" as role "${row?.usr}".\n`);
  process.stdout.write(`${row?.version}\n`);
} catch (error) {
  process.stderr.write(
    `Could not query the database: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
