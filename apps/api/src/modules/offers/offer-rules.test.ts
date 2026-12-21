import { describe, expect, it } from "vitest";
import { addDays, todayInTbilisi } from "./offer-rules.js";

// Why these tests exist: "today" decides which offers are current. Using the UTC date instead
// of the Tbilisi date would drop an offer four hours early. The rules that USE the date are
// SQL conditions, tested against a real database in offers.service.test.ts.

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
