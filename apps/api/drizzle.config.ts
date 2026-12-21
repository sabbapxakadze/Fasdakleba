import { defineConfig } from "drizzle-kit";

/**
 * Only used by `pnpm --filter @fasdakleba/api db:generate`, which turns changes in
 * src/db/schema.ts into a reviewable SQL file in ./drizzle. Generating needs no database
 * connection, so there are no credentials here. Migrations are applied by our own
 * `db:migrate` script, which validates the environment the same way the server does.
 */
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
