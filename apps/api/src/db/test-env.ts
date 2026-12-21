import { resolveTestDatabaseUrl } from "./test-database.js";

/**
 * Points this process at the test database. Used by the per-file setup and by the one-time
 * global setup, which run in different processes and both need the same environment.
 * It loads `apps/api/.env` if there is one (CI has none and sets the variables itself), then
 * sets DATABASE_URL to the test database. If that is not a `_test` database, it throws.
 */
export function prepareTestEnv(): void {
  try {
    process.loadEnvFile(new URL("../../.env", import.meta.url));
  } catch {
    // no .env file: fine when the variables are already in the environment (CI)
  }

  process.env.NODE_ENV = "test";
  process.env.LOG_LEVEL = "silent";
  process.env.DATABASE_URL = resolveTestDatabaseUrl(process.env);
}
