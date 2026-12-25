import { ESLint } from "eslint";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";

/**
 * Why this test exists: the FSD layer rule lives in the root eslint.config.js. If its resolver
 * or element patterns break, imports become "unknown" and the rule stops checking WITHOUT any
 * error, so `pnpm lint` stays green while the architecture rots. This test feeds the real
 * config small fake files and requires the right verdict for each.
 *
 * The importing file is fake text (lintText); the file it imports must really exist so the
 * plugin can resolve it. Today the real files are app/_layout.tsx and pages/settings.
 */
const repoRoot = resolve(import.meta.dirname, "../../..");
const eslint = new ESLint({ cwd: repoRoot });
const src = (path: string) => resolve(repoRoot, "apps/mobile/src", path);

async function boundaryErrors(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath: src(filePath) });
  return (result?.messages ?? []).filter((m) => m.ruleId?.startsWith("boundaries/"));
}

// The first lint call in this file loads the whole ESLint setup (type-aware rules, import
// resolver). That took 5 to 6.6 s on a busy machine and tripped Vitest's 5 s default, so the
// timeout is raised for this file only. It is a slow start, not a hang.
vi.setConfig({ testTimeout: 30_000 });

describe("FSD layer rules", () => {
  it("allows an import from a lower layer (app -> pages)", async () => {
    expect(
      await boundaryErrors(
        "app/x.tsx",
        'import { SettingsScreen } from "@/pages/settings"; SettingsScreen;',
      ),
    ).toEqual([]);
  });

  it("rejects an import from a higher layer through the @/ alias (pages -> app)", async () => {
    const errors = await boundaryErrors(
      "pages/settings/ui/x.ts",
      'import "@/app/_layout";',
    );
    expect(errors.map((e) => e.ruleId)).toEqual(["boundaries/dependencies"]);
  });

  it("rejects the same upward import written as a relative path (shared -> pages)", async () => {
    const errors = await boundaryErrors("shared/x.ts", 'import "../pages/settings";');
    expect(errors.map((e) => e.ruleId)).toEqual(["boundaries/dependencies"]);
  });

  it("rejects an upward import through the alias (shared -> pages)", async () => {
    const errors = await boundaryErrors("shared/x.ts", 'import "@/pages/settings";');
    expect(errors.map((e) => e.ruleId)).toEqual(["boundaries/dependencies"]);
  });

  it("rejects an import between two slices of the same layer (pages/other -> pages/settings)", async () => {
    const errors = await boundaryErrors("pages/other/x.ts", 'import "@/pages/settings";');
    expect(errors.map((e) => e.ruleId)).toEqual(["boundaries/dependencies"]);
  });

  it("rejects a file that sits outside every layer", async () => {
    const errors = await boundaryErrors("stray/x.ts", "export const x = 1;");
    expect(errors.map((e) => e.ruleId)).toEqual(["boundaries/no-unknown-files"]);
  });
});
