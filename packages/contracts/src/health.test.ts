import { describe, expect, it } from "vitest";
import { healthResponseSchema } from "./health.js";

// Why these tests exist: the health schema is the one contract the API and the app both
// rely on. If it accepts a wrong shape, a drifted server response would pass unnoticed.
describe("healthResponseSchema", () => {
  const valid = {
    status: "ok",
    service: "fasdakleba-api",
    timestamp: "2026-12-21T12:00:00.000Z",
  };

  it("accepts a correct response", () => {
    expect(healthResponseSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a response from the wrong service", () => {
    expect(
      healthResponseSchema.safeParse({ ...valid, service: "other-api" }).success,
    ).toBe(false);
  });

  it("rejects a timestamp that is not an ISO date-time", () => {
    expect(
      healthResponseSchema.safeParse({ ...valid, timestamp: "yesterday" }).success,
    ).toBe(false);
  });
});
