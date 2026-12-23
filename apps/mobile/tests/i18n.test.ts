import { describe, expect, it } from "vitest";
import { formatDate } from "../src/shared/i18n/format-date";
import { GEORGIAN_LETTERS } from "../src/shared/i18n/georgian-alphabet";
import {
  parseSavedLanguage,
  pickLanguage,
  resolveLanguage,
} from "../src/shared/i18n/language";
import { en } from "../src/shared/i18n/locales/en";
import { ka } from "../src/shared/i18n/locales/ka";

// Why these tests exist: a missing or empty Georgian string would show a blank or English
// fallback on a Georgian phone, and nothing else would notice.
function flatten(object: Record<string, unknown>, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(object)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out[path] = value;
    else Object.assign(out, flatten(value as Record<string, unknown>, path));
  }
  return out;
}
const placeholders = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort();

describe("translations", () => {
  const enFlat = flatten(en);
  const kaFlat = flatten(ka);

  it("Georgian and English have exactly the same keys", () => {
    expect(Object.keys(kaFlat).sort()).toEqual(Object.keys(enFlat).sort());
  });

  it("no translation is empty", () => {
    for (const [key, text] of [...Object.entries(enFlat), ...Object.entries(kaFlat)]) {
      expect(text.trim(), key).not.toBe("");
    }
  });

  it("both languages use the same {{placeholders}} for every key", () => {
    for (const key of Object.keys(enFlat)) {
      expect(placeholders(kaFlat[key] ?? ""), key).toEqual(
        placeholders(enFlat[key] ?? ""),
      );
    }
  });
});

describe("language choice", () => {
  it("follows the phone: Georgian only for ka, English for everything else", () => {
    expect(pickLanguage("ka")).toBe("ka");
    expect(pickLanguage("en")).toBe("en");
    expect(pickLanguage("de")).toBe("en");
    expect(pickLanguage(null)).toBe("en");
  });
});

describe("saved language", () => {
  it("accepts only ka and en from storage, ignoring anything else", () => {
    expect(parseSavedLanguage("ka")).toBe("ka");
    expect(parseSavedLanguage("en")).toBe("en");
    expect(parseSavedLanguage("de")).toBeNull();
    expect(parseSavedLanguage("")).toBeNull();
    expect(parseSavedLanguage(null)).toBeNull();
  });

  it("a saved choice beats the phone language; with none, the phone decides", () => {
    expect(resolveLanguage("en", "ka")).toBe("en");
    expect(resolveLanguage("ka", "en")).toBe("ka");
    expect(resolveLanguage(null, "ka")).toBe("ka");
    expect(resolveLanguage("garbage", "ka")).toBe("ka");
    expect(resolveLanguage(null, "fr")).toBe("en");
  });
});

describe("Georgian alphabet", () => {
  it("has 33 distinct letters from ა to ჰ", () => {
    expect(GEORGIAN_LETTERS).toHaveLength(33);
    expect(new Set(GEORGIAN_LETTERS).size).toBe(33);
    expect(GEORGIAN_LETTERS[0]).toBe("ა");
    expect(GEORGIAN_LETTERS[32]).toBe("ჰ");
  });
});

describe("formatDate", () => {
  it("writes the month name in the chosen language (Node, full ICU)", () => {
    const date = new Date(Date.UTC(2026, 11, 23));
    expect(formatDate(date, "ka")).toContain("დეკემბერ");
    expect(formatDate(date, "en")).toContain("December");
  });
});
