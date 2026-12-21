import { describe, expect, it } from "vitest";
import { apiErrorResponseSchema } from "./error.js";

// Why these tests exist: the mobile app will rely on every error looking the same. The
// request id is what ties a user's bug report to the server logs, so it must not be optional.
describe("apiErrorResponseSchema", () => {
  it("accepts an error with a code, a message and a request id", () => {
    const body = {
      error: { code: "not_found", message: "Route not found.", requestId: "abc" },
    };
    expect(apiErrorResponseSchema.safeParse(body).success).toBe(true);
  });

  it("accepts field-level details", () => {
    const body = {
      error: {
        code: "bad_request",
        message: "Bad input.",
        requestId: "abc",
        details: { bank: "Unknown bank" },
      },
    };
    expect(apiErrorResponseSchema.safeParse(body).success).toBe(true);
  });

  it("rejects an error that has no request id", () => {
    const body = { error: { code: "not_found", message: "Route not found." } };
    expect(apiErrorResponseSchema.safeParse(body).success).toBe(false);
  });
});
