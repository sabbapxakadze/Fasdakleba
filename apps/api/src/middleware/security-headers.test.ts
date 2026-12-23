import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app.js";
import type { Database } from "../db/client.js";
import { createLogger } from "../lib/logger.js";

// Why this test exists: the headers are added by one line in app.ts. If that line is removed or
// moved below the routes, nothing else would notice. It checks a success and an error response,
// because the error handler is the easiest place for headers to go missing.
const app = createApp({
  logger: createLogger({ LOG_LEVEL: "silent", NODE_ENV: "test" }),
  db: {} as Database, // these routes never reach the database
});

describe("security headers", () => {
  it.each([
    ["a normal response", "/api/health", 200],
    ["a 404 error response", "/api/v1/does-not-exist", 404],
  ])("are set on %s", async (_name, path, status) => {
    const res = await request(app).get(path);

    expect(res.status).toBe(status);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBeDefined();
    expect(res.headers["strict-transport-security"]).toBeDefined();
    expect(res.headers["content-security-policy"]).toBeDefined();
  });

  it("does not announce the server software", async () => {
    const res = await request(app).get("/api/health");

    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
