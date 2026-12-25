import { describe, expect, it } from "vitest";

import { buildOfferUrl } from "@/entities/offer/api/fetch-offer";
import { buildCardInfoMap } from "@/entities/bank/model/card-info";
import {
  daysLeft,
  ENDING_SOON_DAYS,
  expiryNote,
  isExpired,
} from "@/entities/offer/model/expiry";
import { findOfferInLists } from "@/entities/offer/model/find-offer";
import { offerFacts } from "@/entities/offer/model/offer-facts";
import { conditionsText } from "@/entities/offer/model/offer-view";
import { formatAmount } from "@/shared/i18n/format-number";

// Why these tests exist: the detail screen is where an offer's fine print lives, so the rules
// behind it must be exact. An "ending soon" note that is a day off, an expired offer shown as
// current, a missing end date read as "forever", or a URL that can be bent by a damaged slug
// would each mislead a person about money. All of it is plain logic, so it is tested here.
const TODAY = "2026-12-25";

describe("days left and the ending-soon note", () => {
  it("counts whole calendar days, across month and year ends", () => {
    expect(daysLeft("2026-12-25", TODAY)).toBe(0);
    expect(daysLeft("2026-12-26", TODAY)).toBe(1);
    expect(daysLeft("2027-01-01", TODAY)).toBe(7);
    expect(daysLeft("2026-12-24", TODAY)).toBe(-1);
    expect(daysLeft("2028-03-01", "2028-02-28")).toBe(2); // 2028 is a leap year
  });

  it("says today, tomorrow, then the number of days, up to the limit", () => {
    expect(expiryNote("2026-12-25", TODAY)).toEqual({ kind: "today" });
    expect(expiryNote("2026-12-26", TODAY)).toEqual({ kind: "tomorrow" });
    expect(expiryNote("2026-12-27", TODAY)).toEqual({ kind: "days", count: 2 });
    expect(expiryNote("2027-01-01", TODAY)).toEqual({
      kind: "days",
      count: ENDING_SOON_DAYS,
    });
  });

  it("says nothing for an offer far away, an unknown end date, or one that has ended", () => {
    expect(expiryNote("2027-01-02", TODAY)).toBeNull(); // 8 days
    expect(expiryNote(null, TODAY)).toBeNull();
    expect(expiryNote("2026-12-24", TODAY)).toBeNull();
  });

  it("calls an offer expired only when its end date has passed", () => {
    expect(isExpired("2026-12-24", TODAY)).toBe(true);
    expect(isExpired("2026-12-25", TODAY)).toBe(false); // ends today: still valid
    expect(isExpired(null, TODAY)).toBe(false); // unknown is never "expired"
  });
});

describe("the facts list", () => {
  const base = {
    channel: "unknown",
    minSpendGel: null,
    maxBenefitGel: null,
    startsOn: null,
    endsOn: null,
  } as const;

  it("leaves out what is missing but always says the end date, even when unknown", () => {
    expect(offerFacts(base)).toEqual([{ id: "ends", date: null }]);
  });

  it("lists every known fact in a fixed order", () => {
    expect(
      offerFacts({
        channel: "both",
        minSpendGel: 20,
        maxBenefitGel: 50.5,
        startsOn: "2026-12-01",
        endsOn: "2026-12-31",
      }).map((fact) => fact.id),
    ).toEqual(["channel", "minSpend", "maxBenefit", "starts", "ends"]);
  });

  it("does not show a minimum spend of zero", () => {
    expect(offerFacts({ ...base, minSpendGel: 0 }).map((f) => f.id)).toEqual(["ends"]);
  });
});

describe("the conditions text", () => {
  it("uses the reader's language and falls back to the other one", () => {
    const both = { conditionsKa: "ქართულად", conditionsEn: "In English" };
    expect(conditionsText(both, "en")).toBe("In English");
    expect(conditionsText(both, "ka")).toBe("ქართულად");
    expect(conditionsText({ conditionsKa: "ქართულად", conditionsEn: null }, "en")).toBe(
      "ქართულად",
    );
    expect(conditionsText({ conditionsKa: null, conditionsEn: "In English" }, "ka")).toBe(
      "In English",
    );
    expect(conditionsText({ conditionsKa: null, conditionsEn: null }, "en")).toBeNull();
  });
});

describe("opening an offer", () => {
  it("builds a URL that a damaged slug or card cannot bend", () => {
    expect(buildOfferUrl("http://x", "a-b")).toBe("http://x/api/v1/offers/a-b");
    expect(buildOfferUrl("http://x", "a-b", ["c-1", "c-2"])).toBe(
      "http://x/api/v1/offers/a-b?cards=c-1,c-2",
    );
    expect(buildOfferUrl("http://x", "a/../b?x=1")).toBe(
      "http://x/api/v1/offers/a%2F..%2Fb%3Fx%3D1",
    );
    expect(buildOfferUrl("http://x", "a", ["c&scope=all"])).toBe(
      "http://x/api/v1/offers/a?cards=c%26scope%3Dall",
    );
  });

  it("finds the offer in a list the app already holds, or nothing", () => {
    const one = { slug: "one" } as never;
    const list = { offers: [one], total: 1, limit: 50, offset: 0, unknownCards: [] };
    expect(findOfferInLists([undefined, list], "one")).toBe(one);
    expect(findOfferInLists([list], "two")).toBeUndefined();
    expect(findOfferInLists([], "one")).toBeUndefined();
  });
});

describe("amounts and card names", () => {
  it("shows money without trailing zeros and with at most two decimals", () => {
    expect(formatAmount(50, "en")).toBe("50");
    expect(formatAmount(12.5, "en")).toBe("12.5");
    expect(formatAmount(1250, "en")).toBe("1,250");
    expect(formatAmount(0.456, "en")).toBe("0.46");
  });

  it("maps every card slug to its name in the reader's language", () => {
    const banks = [
      {
        slug: "b",
        nameKa: "ბ",
        nameEn: "B",
        isSample: true,
        cardProducts: [
          {
            slug: "b-gold",
            nameKa: "ოქრო",
            nameEn: "Gold",
            tierRank: 3,
            network: "visa",
            kind: "credit",
          },
        ],
      },
    ] as never;
    expect(buildCardInfoMap(banks, "en").get("b-gold")).toEqual({
      name: "Gold",
      tierRank: 3,
      network: "visa",
    });
    expect(buildCardInfoMap(banks, "ka").get("b-gold")?.name).toBe("ოქრო");
    expect(buildCardInfoMap(banks, "en").get("missing")).toBeUndefined();
  });
});
