import { afterEach, describe, expect, it, vi } from "vitest";
import { localized } from "@/shared/i18n/localized";
import { fetchOffers } from "@/entities/offer/api/fetch-offers";
import { benefitLabel, calendarDateToDate } from "@/entities/offer/model/offer-view";

// Why these tests exist: the offers screen must never show a wrong or half-wrong offer. The
// text rules (English fallback, "end unknown", benefit wording) are plain functions, and the
// fetch must refuse any answer that does not match the shared contract.
const offer = {
  slug: "sample-offer-supermarket-bankwide",
  titleKa: "3% ფასდაკლება სატესტო სუპერმარკეტში",
  titleEn: "3% off at Test Supermarket",
  conditionsKa: null,
  conditionsEn: null,
  bank: { slug: "sample-bank-2", nameKa: "სატესტო ბანკი 2", nameEn: "Sample Bank 2" },
  merchant: {
    slug: "test-supermarket",
    nameKa: "სატესტო სუპერმარკეტი",
    nameEn: "Test Supermarket",
    categorySlug: "supermarket",
  },
  benefitType: "discount_percent",
  benefitValue: 3,
  maxBenefitGel: null,
  minSpendGel: null,
  channel: "both",
  startsOn: "2026-12-16",
  endsOn: "2026-12-24",
  sourceUrl: "https://example.com/sample-offer-supermarket-bankwide",
  lastVerifiedAt: "2026-12-21T15:45:34.706Z",
  eligibility: [{ type: "bank_cards" }],
  matchedCards: [],
  isSample: true,
};
const page = { offers: [offer], total: 1, limit: 50, offset: 0, unknownCards: [] };

function fakeFetch(body: unknown, status = 200) {
  const mock = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", mock);
  return mock;
}

describe("fetchOffers", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns a page that matches the contract, calling the offers URL", async () => {
    const mock = fakeFetch(page);
    await expect(fetchOffers("http://x")).resolves.toEqual(page);
    expect(mock.mock.calls[0]?.[0]).toBe("http://x/api/v1/offers");
  });

  it("rejects an offer with a missing field (no half-shown offer)", async () => {
    const withoutSource: Record<string, unknown> = { ...offer };
    delete withoutSource.sourceUrl;
    fakeFetch({ ...page, offers: [withoutSource] });
    await expect(fetchOffers("http://x")).rejects.toThrow();
  });

  it("rejects a non-200 answer", async () => {
    fakeFetch({ error: "down" }, 500);
    await expect(fetchOffers("http://x")).rejects.toMatchObject({
      kind: "http",
      status: 500,
    });
  });
});

describe("offer text rules", () => {
  it("uses English only when the phone is English and the source has English", () => {
    expect(localized("ქა", "En", "en")).toBe("En");
    expect(localized("ქა", null, "en")).toBe("ქა");
    expect(localized("ქა", "En", "ka")).toBe("ქა");
  });

  it("words the benefit by type, and never invents a number for 'other'", () => {
    expect(benefitLabel({ benefitType: "cashback_percent", benefitValue: 5 })).toEqual({
      key: "offers.cashback",
      value: 5,
    });
    expect(benefitLabel({ benefitType: "discount_percent", benefitValue: 3 })).toEqual({
      key: "offers.discount",
      value: 3,
    });
    expect(benefitLabel({ benefitType: "other", benefitValue: null })).toEqual({
      key: "offers.otherBenefit",
    });
  });

  it("turns a calendar day into the same day in UTC", () => {
    expect(calendarDateToDate("2026-12-24").toISOString()).toBe(
      "2026-12-24T00:00:00.000Z",
    );
  });
});
