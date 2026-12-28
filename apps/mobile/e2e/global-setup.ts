import { execSync } from "node:child_process";
import { resolve } from "node:path";

// The sample offers are dated relative to the day they are seeded ("3 days left"), so they are
// seeded again before every run. `db:seed` is the project's own repeatable command and writes
// only obviously fake sample rows. Playwright runs from the folder that holds its config
// (apps/mobile), so the repository root is two folders up.
export default function globalSetup(): void {
  const repoRoot = resolve(process.cwd(), "..", "..");
  execSync("pnpm --filter @fasdakleba/api db:seed", { cwd: repoRoot, stdio: "inherit" });
}
