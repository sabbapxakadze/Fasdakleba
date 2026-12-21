import { defineConfig } from "vitest/config";

/**
 * Monorepo test "projects": each entry is a directory with its own vitest.config.ts.
 * apps/api needs a real Postgres connection and a setup file, so its config is not shared.
 * packages/contracts has pure tests of its own.
 */
export default defineConfig({
  test: {
    projects: ["apps/api", "packages/contracts"],
  },
});
