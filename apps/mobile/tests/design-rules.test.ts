import { ESLint } from "eslint";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it, vi } from "vitest";

/**
 * Why this test exists: the design-system lint rules live in the root eslint.config.js. If a
 * selector or a path pattern breaks, the rule stops matching WITHOUT any error, `pnpm lint`
 * stays green, and raw colours and raw Text creep back in. This feeds the real config small
 * fake files and requires the right verdict. Like the architecture test, it must run from the
 * repository root (`pnpm test`).
 */
const repoRoot = resolve(import.meta.dirname, "../../..");
const eslint = new ESLint({ cwd: repoRoot });
const src = (path: string) => resolve(repoRoot, "apps/mobile/src", path);

async function ruleIds(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath: src(filePath) });
  return (result?.messages ?? [])
    .map((m) => m.ruleId)
    .filter(
      (id) =>
        id === "no-restricted-syntax" ||
        id === "no-restricted-imports" ||
        id === "@typescript-eslint/no-restricted-imports",
    )
    .sort();
}

const RAW_HEX = 'export const color = "#A61E3C";';
const RAW_TEXT = 'import { Text } from "react-native"; export const T = Text;';

// The first lint call in this file loads the whole ESLint setup (type-aware rules, import
// resolver). That took 5 to 6.6 s on a busy machine and tripped Vitest's 5 s default, so the
// timeout is raised for this file only. It is a slow start, not a hang.
vi.setConfig({ testTimeout: 30_000 });

describe("design-system lint rules", () => {
  it("rejects a raw hex colour in a screen", async () => {
    expect(await ruleIds("pages/new-page/ui/x.tsx", RAW_HEX)).toEqual([
      "no-restricted-syntax",
    ]);
  });

  it("rejects short and eight-digit hex colours too", async () => {
    expect(await ruleIds("pages/new-page/ui/x.tsx", 'export const a = "#fff";')).toEqual([
      "no-restricted-syntax",
    ]);
    expect(
      await ruleIds("pages/new-page/ui/x.tsx", 'export const a = "#A61E3C80";'),
    ).toEqual(["no-restricted-syntax"]);
  });

  it("allows hex in the theme tokens, but not in a component beside them", async () => {
    expect(await ruleIds("shared/ui/theme/more.ts", RAW_HEX)).toEqual([]);
    expect(await ruleIds("shared/ui/new-component.tsx", RAW_HEX)).toEqual([
      "no-restricted-syntax",
    ]);
  });

  it("does not mistake ordinary strings for colours", async () => {
    expect(
      await ruleIds(
        "pages/new-page/ui/x.tsx",
        'export const a = "#hashtag"; export const b = "abc";',
      ),
    ).toEqual([]);
  });

  it("rejects the raw React Native Text outside shared/ui, and allows other imports", async () => {
    expect(await ruleIds("features/new-feature/ui/x.tsx", RAW_TEXT)).toEqual([
      "no-restricted-imports",
    ]);
    expect(
      await ruleIds(
        "features/new-feature/ui/x.tsx",
        'import { View, StyleSheet } from "react-native"; export const a = [View, StyleSheet];',
      ),
    ).toEqual([]);
  });

  it("rejects raw Pressable, Button and TouchableOpacity as well", async () => {
    for (const name of ["Pressable", "Button", "TouchableOpacity"]) {
      expect(
        await ruleIds(
          "pages/new-page/ui/x.tsx",
          `import { ${name} } from "react-native"; export const a = ${name};`,
        ),
      ).toEqual(["no-restricted-imports"]);
    }
  });

  it("allows the raw Text inside shared/ui, which wraps it", async () => {
    expect(await ruleIds("shared/ui/new-component.tsx", RAW_TEXT)).toEqual([]);
  });

  it("allows a listed legacy file, and still rejects a new file beside it", async () => {
    // glyphs-screen is the last file on LEGACY_RAW_COMPONENTS. No file is left on the hex list.
    expect(await ruleIds("pages/glyphs/ui/glyphs-screen.tsx", RAW_TEXT)).toEqual([]);
    expect(await ruleIds("pages/glyphs/ui/new-screen.tsx", RAW_HEX + RAW_TEXT)).toEqual([
      "no-restricted-imports",
      "no-restricted-syntax",
    ]);
  });

  it("rejects importing icons from the package root (it bundles all 1,600), allows a type and a single icon file", async () => {
    expect(
      await ruleIds(
        "shared/ui/new-icons.ts",
        'import { Tag } from "lucide-react-native"; export const a = Tag;',
      ),
    ).toEqual(["@typescript-eslint/no-restricted-imports"]);
    expect(
      await ruleIds(
        "shared/ui/new-icons.ts",
        'import type { LucideIcon } from "lucide-react-native"; export type A = LucideIcon;',
      ),
    ).toEqual([]);
    expect(
      await ruleIds(
        "shared/ui/new-icons.ts",
        'export { default as Tag } from "lucide-react-native/icons/tag";',
      ),
    ).toEqual([]);
  });

  it("every file in the legacy lists still exists (a migrated or renamed file must leave the list)", async () => {
    const config = (await import(
      pathToFileURL(resolve(repoRoot, "eslint.config.js")).href
    )) as {
      LEGACY_RAW_COMPONENTS: string[];
      LEGACY_RAW_HEX: string[];
    };
    const listed = [...config.LEGACY_RAW_COMPONENTS, ...config.LEGACY_RAW_HEX];
    expect(listed.length).toBeGreaterThan(0);
    const missing = listed.filter((path) => !existsSync(src(path)));
    expect(missing).toEqual([]);
  });
});
