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

/**
 * Design-system rules (slice 4.4a, CLAUDE.md "Design system rules"): screens and features draw
 * through `shared/ui`, and colours come from the theme, never as raw hex.
 *
 * These files predate the design system and still use raw `Text`/`Pressable`/`Button` or raw hex.
 * The lists may only SHRINK: each file leaves its list in the slice that migrates it (4.6).
 * tests/design-rules.test.ts fails if a listed file no longer exists, so the lists cannot rot.
 */
export const LEGACY_RAW_COMPONENTS = [
  "entities/offer/ui/offer-card.tsx",
  "features/change-language/ui/language-switcher.tsx",
  "features/choose-cards/ui/choose-cards.tsx",
  "pages/glyphs/ui/glyphs-screen.tsx",
  "pages/home/ui/home-screen.tsx",
  "pages/offers/ui/offers-screen.tsx",
  "pages/welcome/ui/welcome-screen.tsx",
];
export const LEGACY_RAW_HEX = [
  "entities/offer/ui/offer-card.tsx",
  "features/choose-cards/ui/choose-cards.tsx",
  "pages/offers/ui/offers-screen.tsx",
  "pages/welcome/ui/welcome-screen.tsx",
];
const inSrc = (paths) => paths.map((path) => `${MOBILE_SRC}/${path}`);

/** @type {import("eslint").Linter.Config[]} */
export const designSystemConfigs = [
  {
    // Raw React Native building blocks are allowed only inside shared/ui, which wraps them.
    files: [`${MOBILE_SRC}/**/*.{ts,tsx}`],
    ignores: [`${MOBILE_SRC}/shared/ui/**`, ...inSrc(LEGACY_RAW_COMPONENTS)],
    rules: {
      "no-restricted-imports": [
        2,
        {
          paths: [
            {
              name: "react-native",
              importNames: [
                "Text",
                "Pressable",
                "Button",
                "TouchableOpacity",
                "TouchableHighlight",
                "TouchableWithoutFeedback",
              ],
              message:
                'Use Text, Button or ListRow from "@/shared/ui" instead of the raw React Native one, so font, colour and tap size come from the design system.',
            },
          ],
        },
      ],
    },
  },
  {
    // Lucide's main entry holds about 1,600 icons and the bundler includes all of them even when
    // only a few are used: importing from it added 2.6 MB to the iOS bundle (measured 2026-12-24,
    // 6.42 MB against 3.82 MB). Import each icon from its own file, in shared/ui/icons.ts.
    // Importing only a TYPE from the package (for example `LucideIcon`) is fine: it is erased.
    files: [`${MOBILE_SRC}/**/*.{ts,tsx}`],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        2,
        {
          paths: [
            {
              name: "lucide-react-native",
              allowTypeImports: true,
              message:
                'Import an icon from its own file, for example `export { default as Tag } from "lucide-react-native/icons/tag"` in shared/ui/icons.ts. The package root pulls every icon into the app.',
            },
          ],
        },
      ],
    },
  },
  {
    // A colour written as a string such as "#A61E3C" is allowed only in the theme tokens.
    // (Limit: a colour built inside a template string is not caught, and lint cannot judge
    // arbitrary numbers such as padding: 13. Those stay a review rule.)
    files: [`${MOBILE_SRC}/**/*.{ts,tsx}`],
    ignores: [`${MOBILE_SRC}/shared/ui/theme/**`, ...inSrc(LEGACY_RAW_HEX)],
    rules: {
      "no-restricted-syntax": [
        2,
        {
          selector: "Literal[value=/^#[0-9a-fA-F]{3,8}$/]",
          message:
            'No raw colours. Use a theme token: const { theme } = useTheme(); theme.color.text.muted. Colours are defined in "shared/ui/theme".',
        },
      ],
    },
  },
];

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
  ...designSystemConfigs,
);
