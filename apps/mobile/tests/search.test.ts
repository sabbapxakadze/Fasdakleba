import { MAX_SEARCH_LENGTH } from "@fasdakleba/contracts";
import { describe, expect, it } from "vitest";

import { buildOffersUrl } from "@/entities/offer/api/fetch-offers";
import { normalizeSearch } from "@/entities/offer/model/search-text";

// Why these tests exist: the search box text goes straight into a URL, and the API refuses an
// empty or over-long `q`. If the app sent either, the user would see an error for typing a
// space. If it did not encode the text, typing "&" or "#" would change the request.
describe("normalizeSearch", () => {
  it("trims, collapses spaces and returns undefined for blank text", () => {
    expect(normalizeSearch("  green   market ")).toBe("green market");
    expect(normalizeSearch("")).toBeUndefined();
    expect(normalizeSearch("   \n\t ")).toBeUndefined();
  });

  it("cuts to the length the API accepts, in characters, so the API never answers 400", () => {
    const long = "ა".repeat(MAX_SEARCH_LENGTH + 20);
    expect(normalizeSearch(long)).toHaveLength(MAX_SEARCH_LENGTH);
    // An emoji is two UTF-16 units; it must be counted and cut as one character.
    const emoji = "😀".repeat(MAX_SEARCH_LENGTH + 5);
    expect(Array.from(normalizeSearch(emoji) ?? "")).toHaveLength(MAX_SEARCH_LENGTH);
  });
});

describe("buildOffersUrl with a search and a category", () => {
  it("adds q and category, encoded, and nothing when they are absent", () => {
    expect(
      buildOffersUrl("http://x", [], "mine", { q: "a&b #1", category: "fuel" }),
    ).toBe("http://x/api/v1/offers?q=a%26b%20%231&category=fuel");
    expect(buildOffersUrl("http://x", [], "mine", {})).toBe("http://x/api/v1/offers");
    expect(buildOffersUrl("http://x", [], "mine", { q: undefined })).toBe(
      "http://x/api/v1/offers",
    );
  });

  it("keeps cards and scope, and puts the filter after them", () => {
    expect(
      buildOffersUrl("http://x", ["a-b"], "all", { q: "კაფე", category: "fuel" }),
    ).toBe(
      `http://x/api/v1/offers?cards=a-b&scope=all&q=${encodeURIComponent("კაფე")}&category=fuel`,
    );
    expect(buildOffersUrl("http://x", ["a-b"], "mine", { q: "x" })).toBe(
      "http://x/api/v1/offers?cards=a-b&q=x",
    );
  });
});
