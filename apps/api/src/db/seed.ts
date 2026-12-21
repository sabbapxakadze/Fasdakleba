/**
 * `pnpm --filter @fasdakleba/api db:seed`: puts the fake sample data into the database in
 * DATABASE_URL. Safe to run again. Exit code 0 on success, 1 on any problem.
 */
import { parseEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createDatabase, createPool } from "./client.js";
import { seedSampleData } from "./sample-data.js";

let env;
try {
  env = parseEnv();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}

const pool = createPool(env, createLogger({ ...env, LOG_LEVEL: "error" }));

try {
  await seedSampleData(createDatabase(pool));
  process.stdout.write("Sample data is in place.\n");
} catch (error) {
  process.stderr.write(
    `Seed failed: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
