import { afterEach, describe, expect, it, vi } from "vitest";
import { offersResponseSchema } from "@fasdakleba/contracts";
import { ApiError, describeError } from "@/shared/api/api-error";
import { getJson } from "@/shared/api/get-json";

// Why these tests exist: the screen must show a plain sentence for every kind of failure, never
// raw text like "Fetch request has been cancelled". They also pin down which failure is which,
// because "slow server" and "no network" need different words.
describe("getJson failures", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("a server that never answers becomes a timeout", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url: string, init: { signal: AbortSignal }) =>
          new Promise((_resolve, reject) =>
            init.signal.addEventListener("abort", () =>
              reject(new Error("Fetch request has been cancelled")),
            ),
          ),
      ),
    );
    await expect(getJson("http://x", 20)).rejects.toMatchObject({ kind: "timeout" });
  });

  it("a connection failure becomes a network error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new TypeError("Network request failed"))),
    );
    await expect(getJson("http://x")).rejects.toMatchObject({ kind: "network" });
  });
});

describe("describeError", () => {
  it("maps each failure to its own translation key", () => {
    expect(describeError(new ApiError("timeout"))).toEqual({ key: "errors.timeout" });
    expect(describeError(new ApiError("network"))).toEqual({ key: "errors.network" });
    expect(describeError(new ApiError("http", 503))).toEqual({
      key: "errors.http",
      status: 503,
    });
    expect(describeError(new Error("EXPO_PUBLIC_API_URL is not set"))).toEqual({
      key: "errors.unknown",
    });
  });

  it("treats a contract (Zod) failure as 'data the app does not understand'", () => {
    const result = offersResponseSchema.safeParse({ nope: true });
    expect(result.success).toBe(false);
    expect(describeError(result.error)).toEqual({ key: "errors.invalid" });
  });
});
