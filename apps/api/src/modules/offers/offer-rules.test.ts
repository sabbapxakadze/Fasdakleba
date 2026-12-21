import { describe, expect, it } from "vitest";
import { addDays, getOfferStatus, isPublishable, todayInTbilisi } from "./offer-rules.js";

// Why these tests exist: these functions decide what a person is told is a current offer.
// A wrong boundary means showing an expired offer (misleading, and against CLAUDE.md) or
// hiding a valid one. Every rule has a test on each side of its edge.

describe("todayInTbilisi", () => {
  it("is the same day as UTC in the middle of the day", () => {
    expect(todayInTbilisi(new Date("2026-12-21T12:00:00Z"))).toBe("2026-12-21");
  });

  it("is still the 21st one second before midnight in Tbilisi (19:59:59 UTC)", () => {
    expect(todayInTbilisi(new Date("2026-12-21T19:59:59Z"))).toBe("2026-12-21");
  });

  it("is already the 22nd at midnight in Tbilisi (20:00:00 UTC)", () => {
    expect(todayInTbilisi(new Date("2026-12-21T20:00:00Z"))).toBe("2026-12-22");
  });

  it("uses the same +4 offset in summer (Georgia has no daylight saving)", () => {
    expect(todayInTbilisi(new Date("2026-07-01T19:59:59Z"))).toBe("2026-07-01");
    expect(todayInTbilisi(new Date("2026-07-01T20:00:00Z"))).toBe("2026-07-02");
  });
});

describe("addDays", () => {
  it("adds days across a month end", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });

  it("subtracts days across a month start", () => {
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("returns the same date for zero", () => {
    expect(addDays("2026-12-21", 0)).toBe("2026-12-21");
  });
});

describe("getOfferStatus", () => {
  const today = "2026-12-21";

  it("is active on the last day (the end date is inclusive)", () => {
    expect(getOfferStatus({ startsOn: null, endsOn: "2026-12-21" }, today)).toBe(
      "active",
    );
  });

  it("is expired the day after the end date", () => {
    expect(getOfferStatus({ startsOn: null, endsOn: "2026-12-20" }, today)).toBe(
      "expired",
    );
  });

  it("is active on the first day", () => {
    expect(getOfferStatus({ startsOn: "2026-12-21", endsOn: null }, today)).toBe(
      "active",
    );
  });

  it("is upcoming the day before the start date", () => {
    expect(getOfferStatus({ startsOn: "2026-12-22", endsOn: null }, today)).toBe(
      "upcoming",
    );
  });

  it("is active, not expired, when the end date is unknown", () => {
    expect(getOfferStatus({ startsOn: "2026-01-01", endsOn: null }, today)).toBe(
      "active",
    );
  });

  it("is active when neither date is known", () => {
    expect(getOfferStatus({ startsOn: null, endsOn: null }, today)).toBe("active");
  });

  it("compares dates across a month and year boundary correctly", () => {
    expect(getOfferStatus({ startsOn: null, endsOn: "2026-12-31" }, "2027-01-01")).toBe(
      "expired",
    );
    expect(getOfferStatus({ startsOn: "2027-01-01", endsOn: null }, "2026-12-31")).toBe(
      "upcoming",
    );
  });
});

describe("isPublishable", () => {
  it("allows a sample offer whatever the bank's permission is", () => {
    expect(isPublishable({ isSample: true }, { dataPermission: "none" })).toBe(true);
  });

  it("allows a real offer when the bank has granted permission", () => {
    expect(isPublishable({ isSample: false }, { dataPermission: "granted" })).toBe(true);
  });

  it.each(["none", "asked", "refused"])(
    "blocks a real offer when the bank's permission is %s",
    (dataPermission) => {
      expect(isPublishable({ isSample: false }, { dataPermission })).toBe(false);
    },
  );
});
