import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchHealth } from "../src/shared/api/fetch-health";

// Why these tests exist: the phone must not treat "something answered" as "our API is fine".
// fetch is replaced by a fake so no server is needed; the real network is checked on the iPhone.
function fakeFetch(body: unknown, status = 200) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(body), { status })),
  );
}

describe("fetchHealth", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the parsed body for a valid answer", async () => {
    const body = {
      status: "ok",
      service: "fasdakleba-api",
      timestamp: "2030-01-01T00:00:00.000Z",
    };
    fakeFetch(body);
    await expect(fetchHealth("http://x")).resolves.toEqual(body);
  });

  it("rejects an answer with the wrong shape", async () => {
    fakeFetch({
      status: "ok",
      service: "other-api",
      timestamp: "2030-01-01T00:00:00.000Z",
    });
    await expect(fetchHealth("http://x")).rejects.toThrow();
  });

  it("rejects a non-200 answer", async () => {
    fakeFetch({ error: "down" }, 503);
    await expect(fetchHealth("http://x")).rejects.toMatchObject({
      kind: "http",
      status: 503,
    });
  });
});
