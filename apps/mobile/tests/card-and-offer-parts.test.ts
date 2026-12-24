import { describe, expect, it } from "vitest";
import { cardNetworkName } from "../src/entities/bank/model/card-text";
import { categoryIconKey } from "../src/entities/offer/model/category-icon";
import { isSafeSourceUrl } from "../src/entities/offer/model/safe-source-url";
import { artTier, networkLabel } from "../src/shared/ui/card-art-tier";
import { contrastRatio } from "../src/shared/ui/theme/contrast";
import { CARD_ART } from "../src/shared/ui/theme/card-art-colors";

// Why these tests exist: the card pictures follow a number the API sends, category icons follow
// slugs the server can add to at any time, and the source link is opened on tap. Each of these
// has an edge (a bad rank, an unknown slug, a hostile link) that a screen would hide.
describe("card art", () => {
  it("picks grey for rank 1, navy for 2, ochre for 3 and above", () => {
    expect(artTier(1)).toBe("basic");
    expect(artTier(2)).toBe("premium");
    expect(artTier(3)).toBe("gold");
    expect(artTier(7)).toBe("gold");
  });

  it("falls back to grey for ranks that make no sense", () => {
    for (const bad of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(artTier(bad), String(bad)).toBe("basic");
    }
  });

  it("labels the network in plain text, and says nothing for an unknown network", () => {
    expect(networkLabel("visa")).toBe("VISA");
    expect(networkLabel("mastercard")).toBe("MC");
    expect(networkLabel("other")).toBe("");
  });

  // The label is small text on a coloured card: it must stay readable on every colour.
  it.each(["basic", "premium", "gold"] as const)(
    "the white label is readable (4.5:1) on the %s card colour",
    (tier) => {
      expect(contrastRatio(CARD_ART.label, CARD_ART[tier])).toBeGreaterThanOrEqual(4.5);
    },
  );

  it("names Visa and Mastercard as text, and nothing for another network", () => {
    expect(cardNetworkName("visa")).toBe("Visa");
    expect(cardNetworkName("mastercard")).toBe("Mastercard");
    expect(cardNetworkName("other")).toBeNull();
  });
});

describe("category icons", () => {
  it("knows the seeded categories", () => {
    for (const slug of [
      "pharmacy",
      "supermarket",
      "restaurants",
      "fuel",
      "electronics",
      "clothing",
    ]) {
      expect(categoryIconKey(slug)).toBe(slug);
    }
  });

  it("gives any category it does not know the plain icon instead of nothing", () => {
    expect(categoryIconKey("travel")).toBe("other");
    expect(categoryIconKey("")).toBe("other");
    expect(categoryIconKey("PHARMACY")).toBe("other"); // slugs are lower case; do not guess
    expect(categoryIconKey("constructor")).toBe("other"); // not an inherited object key
  });
});

describe("source link safety", () => {
  it("allows a plain https link", () => {
    expect(isSafeSourceUrl("https://example.com/offers/1?x=1")).toBe(true);
  });

  it("refuses anything that is not https", () => {
    for (const url of [
      "http://example.com",
      "javascript:alert(1)",
      "data:text/html,<b>x</b>",
      "file:///C:/secret.txt",
      "tel:+995000000",
      "not a url",
      "",
    ]) {
      expect(isSafeSourceUrl(url), url).toBe(false);
    }
  });

  it("refuses a link that hides a user name or password", () => {
    expect(isSafeSourceUrl("https://user:pw@example.com")).toBe(false);
    expect(isSafeSourceUrl("https://trusted.com@evil.example")).toBe(false);
  });
});
