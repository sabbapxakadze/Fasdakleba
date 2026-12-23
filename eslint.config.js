// @ts-check
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import prettierConfig from "eslint-config-prettier";
import boundaries from "eslint-plugin-boundaries";

/**
 * Feature-Sliced Design for the mobile app (CLAUDE.md, "The app: Feature-Sliced Design").
 * A layer may import only from layers BELOW it, listed highest to lowest:
 *   app -> pages -> widgets -> features -> entities -> shared
 * A slice (one folder inside pages, widgets, features or entities) may not import from a
 * sibling slice either. "app" and "shared" have no slices, so their own files may import
 * each other. Imports of npm packages are not checked here.
 */
const LAYERS_BELOW = {
  app: ["pages", "widgets", "features", "entities", "shared"],
  pages: ["widgets", "features", "entities", "shared"],
  widgets: ["features", "entities", "shared"],
  features: ["entities", "shared"],
  entities: ["shared"],
  shared: [],
};

const MOBILE_SRC = "apps/mobile/src";

/** @type {import("eslint").Linter.Config} */
export const mobileBoundariesConfig = {
  files: [`${MOBILE_SRC}/**/*.{ts,tsx}`],
  plugins: { boundaries },
  settings: {
    // Lets the plugin follow the "@/..." alias (tsconfig "paths") to the real file.
    // Without it, alias imports would be "unknown" and silently unchecked.
    "import/resolver": {
      typescript: { project: "apps/mobile/tsconfig.json" },
    },
    "boundaries/elements": [
      { type: "app", pattern: `${MOBILE_SRC}/app` },
      { type: "pages", pattern: `${MOBILE_SRC}/pages/*`, capture: ["slice"] },
      { type: "widgets", pattern: `${MOBILE_SRC}/widgets/*`, capture: ["slice"] },
      { type: "features", pattern: `${MOBILE_SRC}/features/*`, capture: ["slice"] },
      { type: "entities", pattern: `${MOBILE_SRC}/entities/*`, capture: ["slice"] },
      { type: "shared", pattern: `${MOBILE_SRC}/shared` },
    ],
  },
  rules: {
    "boundaries/dependencies": [
      2,
      {
        default: "disallow",
        message:
          'FSD: "{{from.element.types.[0]}}" may not import from "{{to.element.types.[0]}}". ' +
          "Imports go only to a lower layer (app > pages > widgets > features > entities > shared).",
        policies: Object.entries(LAYERS_BELOW).map(([layer, below]) => ({
          from: { element: { type: layer } },
          allow: { to: { element: { types: below } } },
        })),
      },
    ],
    // A file under apps/mobile/src that is in none of the layers is an error, so a stray
    // folder cannot sit outside the rules.
    "boundaries/no-unknown-files": [2],
  },
};

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "**/coverage/**",
      "research_notes/**",
      "reports/**",
      ".claude/skills/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettierConfig,
  mobileBoundariesConfig,
);
