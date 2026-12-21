import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Database } from "./client.js";

// apps/api/drizzle, reached the same way from src/db (tests, tsx) and dist/db (built).
const MIGRATIONS_FOLDER = fileURLToPath(new URL("../../drizzle", import.meta.url));

/**
 * Applies every migration file that has not run yet, in order. Drizzle remembers what ran
 * in its own table, so calling this twice is safe. Used by `db:migrate` and by the test setup.
 */
export async function runMigrations(db: Database): Promise<void> {
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
}
