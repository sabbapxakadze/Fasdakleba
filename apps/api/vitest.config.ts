import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      // Test against the contracts SOURCE, so a test run never uses a stale build in dist/.
      "@fasdakleba/contracts": fileURLToPath(
        new URL("../../packages/contracts/src/index.ts", import.meta.url),
      ),
    },
  },
  test: {
    name: "api",
    environment: "node",
    include: ["src/**/*.test.ts"],
    // Once per run: migrate the test database. Before each file: point at the test database.
    globalSetup: ["./src/db/test-global-setup.ts"],
    setupFiles: ["./src/db/test-setup.ts"],
    // The tests share one real database and will TRUNCATE between tests: running files in
    // parallel would race on that shared state.
    fileParallelism: false,
  },
});
