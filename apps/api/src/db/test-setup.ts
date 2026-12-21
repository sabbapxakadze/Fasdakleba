/**
 * Runs before every API test file (vitest `setupFiles`). It loads `apps/api/.env` if there
 * is one (CI has none and sets the variables itself), then points DATABASE_URL at the test
 * database. If the result is not a `_test` database, it throws and no test runs.
 */
import { resolveTestDatabaseUrl } from "./test-database.js";

try {
  process.loadEnvFile(new URL("../../.env", import.meta.url));
} catch {
  // no .env file: fine when the variables are already in the environment (CI)
}

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "silent";
process.env.DATABASE_URL = resolveTestDatabaseUrl(process.env);
