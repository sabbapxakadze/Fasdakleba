import { describe, expect, it } from "vitest";
import { z } from "zod";
import { AppError } from "./app-error.js";
import { parseOrBadRequest } from "./validate.js";

const schema = z.object({ category: z.string().regex(/^[a-z]+$/, "Letters only.") });

function catchError(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
}

// Why these tests exist: this helper is how every route will turn bad input into a clean 400.
// It must name the bad field, and it must never echo back what the caller typed.
describe("parseOrBadRequest", () => {
  it("returns the parsed value when the input is valid", () => {
    expect(parseOrBadRequest(schema, { category: "fuel" })).toEqual({ category: "fuel" });
  });

  it("throws a 400 AppError that names the bad field", () => {
    const error = catchError(() => parseOrBadRequest(schema, { category: "NOT valid" }));
    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({
      status: 400,
      code: "bad_request",
      details: { category: "Letters only." },
    });
  });

  it("does not put the submitted value into the error", () => {
    const error = catchError(() =>
      parseOrBadRequest(schema, { category: "TYPED-BY-CALLER" }),
    );
    expect(
      JSON.stringify(error instanceof AppError ? [error.message, error.details] : error),
    ).not.toContain("TYPED-BY-CALLER");
  });
});
