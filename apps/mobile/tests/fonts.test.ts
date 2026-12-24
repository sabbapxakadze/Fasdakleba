import { createRequire } from "node:module";
import * as fontkit from "fontkit";
import { describe, expect, it } from "vitest";
import { ALL_FONT_FAMILIES, fontFamily } from "../src/shared/ui/fonts/font-families";
import { GEORGIAN_LETTERS } from "../src/shared/i18n/georgian-alphabet";
import { en } from "../src/shared/i18n/locales/en";
import { ka } from "../src/shared/i18n/locales/ka";

// Why these tests exist: the design needs Georgian text to be drawn by a font that has the
// letters. A font without them makes the phone fall back to another font or show empty boxes,
// and nothing else in the build would notice. These read the real font files.
const require = createRequire(import.meta.url);
const FILES = {
  Inter_400Regular: "@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf",
  Inter_600SemiBold: "@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf",
  NotoSansGeorgian_400Regular:
    "@expo-google-fonts/noto-sans-georgian/400Regular/NotoSansGeorgian_400Regular.ttf",
  NotoSansGeorgian_600SemiBold:
    "@expo-google-fonts/noto-sans-georgian/600SemiBold/NotoSansGeorgian_600SemiBold.ttf",
} as const;

function openFont(family: keyof typeof FILES) {
  const font = fontkit.openSync(require.resolve(FILES[family]));
  if (!("hasGlyphForCodePoint" in font))
    throw new Error(`${family} is a font collection`);
  return font;
}

function missing(family: keyof typeof FILES, text: string): string[] {
  const font = openFont(family);
  const chars = [...new Set([...text])].filter((c) => !/\s/.test(c));
  return chars.filter((c) => !font.hasGlyphForCodePoint(c.codePointAt(0)!));
}

function allText(translation: object): string {
  return JSON.stringify(translation).replace(/{{\w+}}/g, "0123456789");
}

describe("font families", () => {
  it("picks a family per language and weight", () => {
    expect(fontFamily("en", "regular")).toBe("Inter_400Regular");
    expect(fontFamily("en", "semibold")).toBe("Inter_600SemiBold");
    expect(fontFamily("ka", "regular")).toBe("NotoSansGeorgian_400Regular");
    expect(fontFamily("ka", "semibold")).toBe("NotoSansGeorgian_600SemiBold");
  });

  it("every family has a font file to load (a rename in one place only would fail here)", () => {
    expect([...ALL_FONT_FAMILIES].sort()).toEqual(Object.keys(FILES).sort());
  });
});

describe("font glyph coverage (read from the font files)", () => {
  it("Noto Sans Georgian draws all 33 Georgian letters in both weights", () => {
    const letters = GEORGIAN_LETTERS.join("");
    expect(GEORGIAN_LETTERS).toHaveLength(33);
    expect(missing("NotoSansGeorgian_400Regular", letters)).toEqual([]);
    expect(missing("NotoSansGeorgian_600SemiBold", letters)).toEqual([]);
  });

  it("Inter has no Georgian letters, which is why Georgian does not use it", () => {
    expect(missing("Inter_400Regular", GEORGIAN_LETTERS.join(""))).toHaveLength(33);
  });

  it("every character of every Georgian string is in the Georgian font, in both weights", () => {
    const text = allText(ka);
    expect(missing("NotoSansGeorgian_400Regular", text)).toEqual([]);
    expect(missing("NotoSansGeorgian_600SemiBold", text)).toEqual([]);
  });

  it("every character of every English string is in Inter, in both weights", () => {
    const text = allText(en);
    expect(missing("Inter_400Regular", text)).toEqual([]);
    expect(missing("Inter_600SemiBold", text)).toEqual([]);
  });
});
