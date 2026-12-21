/**
 * Runs before every API test file (vitest `setupFiles`). If the database it would use is
 * not a `_test` database, it throws and no test runs.
 */
import { prepareTestEnv } from "./test-env.js";

prepareTestEnv();
