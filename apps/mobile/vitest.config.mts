import { defineConfig } from "vitest/config";

// Pure Node tests only (no React Native here). Today that is the architecture-rule test;
// component tests come later and will need their own setup.
export default defineConfig({
  test: { include: ["tests/**/*.test.ts"] },
});
