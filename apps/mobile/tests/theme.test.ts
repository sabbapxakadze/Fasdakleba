import { describe, expect, it } from "vitest";
import {
  allColorPaths,
  colorAt,
  contrastRatio,
  relativeLuminance,
} from "../src/shared/ui/theme/contrast";
import { CONTRAST_PAIRS, DECORATIVE } from "../src/shared/ui/theme/contrast-pairs";
import {
  parseSavedThemePreference,
  resolveThemeName,
} from "../src/shared/ui/theme/theme-preference";
import { darkTheme, lightTheme } from "../src/shared/ui/theme/themes";

const THEMES = { light: lightTheme, dark: darkTheme } as const;

describe("contrast maths", () => {
  // Why: every other test here trusts this function. Known values from the WCAG definition.
  it("gives 21 for black on white, 1 for identical colours, in either order", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
    expect(contrastRatio("#A61E3C", "#A61E3C")).toBe(1);
  });

  it("matches a published mid value: #777777 on white is 4.48, just under 4.5", () => {
    expect(contrastRatio("#777777", "#FFFFFF")).toBeCloseTo(4.48, 2);
  });

  it("rejects anything that is not #RRGGBB instead of guessing", () => {
    expect(() => relativeLuminance("red")).toThrow();
    expect(() => relativeLuminance("#FFF")).toThrow();
  });
});

describe("theme contrast (the design rule: text 4.5:1, UI parts 3:1, both themes)", () => {
  for (const [themeName, theme] of Object.entries(THEMES)) {
    it(`every listed pair meets its minimum in the ${themeName} theme`, () => {
      const failures = CONTRAST_PAIRS.map((pair) => ({
        pair: pair.name,
        min: pair.min,
        ratio: contrastRatio(colorAt(theme, pair.fg), colorAt(theme, pair.bg)),
      }))
        .filter((r) => r.ratio < r.min)
        .map((r) => `${r.pair}: ${r.ratio.toFixed(2)} is below ${r.min}`);
      expect(failures).toEqual([]);
    });
  }

  // Why: a new colour token that nobody put in a pair would never be checked.
  it("every colour token is in at least one pair, or is listed as decorative", () => {
    const checked = new Set<string>([
      ...CONTRAST_PAIRS.flatMap((p) => [p.fg, p.bg]),
      ...DECORATIVE,
    ]);
    const unchecked = allColorPaths(lightTheme).filter((path) => !checked.has(path));
    expect(unchecked).toEqual([]);
  });

  it("light and dark define exactly the same tokens", () => {
    expect(allColorPaths(darkTheme).sort()).toEqual(allColorPaths(lightTheme).sort());
  });

  it("every colour is a plain #RRGGBB value", () => {
    for (const theme of Object.values(THEMES)) {
      for (const path of allColorPaths(theme)) {
        expect(colorAt(theme, path), path).toMatch(/^#[0-9A-Fa-f]{6}$/);
      }
    }
  });

  it("the error colour is clearly not the accent colour in either theme", () => {
    for (const theme of Object.values(THEMES)) {
      expect(theme.color.danger.toLowerCase()).not.toBe(theme.color.accent.toLowerCase());
      expect(theme.color.text.danger.toLowerCase()).not.toBe(
        theme.color.text.accent.toLowerCase(),
      );
    }
  });
});

describe("theme preference", () => {
  it("accepts the three known values and ignores everything else (old or broken storage)", () => {
    expect(parseSavedThemePreference("system")).toBe("system");
    expect(parseSavedThemePreference("light")).toBe("light");
    expect(parseSavedThemePreference("dark")).toBe("dark");
    expect(parseSavedThemePreference("Dark")).toBeNull();
    expect(parseSavedThemePreference("")).toBeNull();
    expect(parseSavedThemePreference(null)).toBeNull();
    expect(parseSavedThemePreference(undefined)).toBeNull();
  });

  it("a chosen theme wins over what the phone says", () => {
    expect(resolveThemeName("light", "dark")).toBe("light");
    expect(resolveThemeName("dark", "light")).toBe("dark");
  });

  it("system follows the phone, and falls back to light when the phone says nothing", () => {
    expect(resolveThemeName("system", "dark")).toBe("dark");
    expect(resolveThemeName("system", "light")).toBe("light");
    expect(resolveThemeName("system", null)).toBe("light");
    expect(resolveThemeName("system", undefined)).toBe("light");
  });
});
