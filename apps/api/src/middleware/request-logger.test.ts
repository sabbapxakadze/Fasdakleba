import { Writable } from "node:stream";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app.js";
import type { Database } from "../db/client.js";
import { createLogger } from "../lib/logger.js";

// Why this test exists: the app sends the user's chosen cards in the query string
// (?cards=...). "Personal choices stay on the device" would be false if the API wrote them to
// its log, where a host keeps and shares them. A log line may hold the method, the path, the
// status, the timing and the request id, and nothing the user chose or that identifies them.
function appWithCapturedLog() {
  const lines: string[] = [];
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      lines.push(String(chunk));
      callback();
    },
  });
  const logger = createLogger({ LOG_LEVEL: "info", NODE_ENV: "test" }, stream);
  // No database is needed: these tests only call routes that never reach it.
  const app = createApp({ logger, db: {} as Database });
  return { app, log: () => lines.join("") };
}

describe("request logging", () => {
  it("never writes the query string, in the message or in any field", async () => {
    const { app, log } = appWithCapturedLog();
    await request(app).get("/api/health?cards=SECRETCARD-gold&x=SECRETEXTRA");
    await request(app).get("/api/v1/nothing-here?cards=SECRETCARD-gold");

    expect(log()).not.toContain("SECRETCARD");
    expect(log()).not.toContain("SECRETEXTRA");
  });

  it("still logs what a developer needs: method, path, status and request id", async () => {
    const { app, log } = appWithCapturedLog();
    const res = await request(app).get("/api/health?cards=SECRETCARD-gold");

    expect(log()).toContain("GET /api/health 200");
    expect(log()).toContain(String(res.headers["x-request-id"]));
  });

  it("does not log who the caller is: no address, no user agent, no headers", async () => {
    const { app, log } = appWithCapturedLog();
    await request(app)
      .get("/api/health")
      .set("User-Agent", "SECRET-USER-AGENT")
      .set("Authorization", "Bearer SECRETTOKEN");

    expect(log()).not.toContain("SECRET-USER-AGENT");
    expect(log()).not.toContain("SECRETTOKEN");
    expect(log()).not.toContain("remoteAddress");
    expect(log()).not.toContain("127.0.0.1");
    expect(log()).not.toContain("::1");
  });
});
