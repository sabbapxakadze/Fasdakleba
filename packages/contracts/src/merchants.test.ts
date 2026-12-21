import { describe, expect, it } from "vitest";
import { merchantsQuerySchema } from "./merchants.js";

// Why these tests exist: the category filter comes straight from a URL, so it is the first
// input the API receives from outside. The schema decides what gets through to the database
// lookup and what is turned away with a 400.
describe("merchantsQuerySchema", () => {
  it("accepts no filter", () => {
    expect(merchantsQuerySchema.safeParse({}).success).toBe(true);
  });

  it("accepts a well-formed category slug", () => {
    expect(merchantsQuerySchema.safeParse({ category: "fuel-stations" }).success).toBe(
      true,
    );
  });

  it.each(["Fuel", "has space", "double--hyphen", "-leading", "", "a".repeat(101)])(
    "rejects the category %j",
    (category) => {
      expect(merchantsQuerySchema.safeParse({ category }).success).toBe(false);
    },
  );

  it("rejects a repeated parameter (?category=a&category=b arrives as a list)", () => {
    expect(merchantsQuerySchema.safeParse({ category: ["a", "b"] }).success).toBe(false);
  });
});
