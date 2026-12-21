import express from "express";
import pino from "pino";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  apiErrorResponseSchema,
  banksResponseSchema,
  categoriesResponseSchema,
  healthResponseSchema,
  merchantsResponseSchema,
} from "@fasdakleba/contracts";
import { createApp } from "./app.js";
import { parseEnv } from "./config/env.js";
import { createDatabase, createPool } from "./db/client.js";
import { seedSampleData } from "./db/sample-data.js";
import { resetDatabase } from "./db/test-helpers.js";
import { AppError } from "./lib/app-error.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { createRequestLogger } from "./middleware/request-logger.js";

const logger = pino({ level: "silent" });
const pool = createPool(parseEnv(process.env), logger);
const db = createDatabase(pool);
const app = createApp({ logger, db });

beforeEach(() => resetDatabase(pool));
afterAll(() => pool.end());

// Why these tests exist: they run the real Express app over HTTP, so they cover the wiring
// (middleware order, the router mount, the JSON 404 and the error handler at the end) that
// unit tests of single functions cannot see.
describe("GET /api/health", () => {
  it("answers 200 with a body that passes the shared contract", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(healthResponseSchema.safeParse(res.body).success).toBe(true);
  });

  it("does not announce the framework", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});

describe("GET /api/v1/banks", () => {
  it("answers 200 with sample banks and cards, and the body passes the shared contract", async () => {
    await seedSampleData(db);
    const res = await request(app).get("/api/v1/banks");
    expect(res.status).toBe(200);
    const parsed = banksResponseSchema.safeParse(res.body);
    expect(parsed.success).toBe(true);
    expect(res.body.banks).toHaveLength(3);
    expect(res.body.banks.every((bank: { isSample: boolean }) => bank.isSample)).toBe(
      true,
    );
  });

  it("answers 200 with an empty list, not an error, when there are no banks", async () => {
    const res = await request(app).get("/api/v1/banks");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ banks: [] });
  });
});

describe("GET /api/v1/categories", () => {
  it("answers 200 with the categories in the wanted order, valid against the contract", async () => {
    await seedSampleData(db);
    const res = await request(app).get("/api/v1/categories");
    expect(res.status).toBe(200);
    expect(categoriesResponseSchema.safeParse(res.body).success).toBe(true);
    expect(res.body.categories[0].slug).toBe("pharmacy");
  });
});

describe("GET /api/v1/merchants", () => {
  it("answers 200 with all sample merchants, valid against the contract", async () => {
    await seedSampleData(db);
    const res = await request(app).get("/api/v1/merchants");
    expect(res.status).toBe(200);
    expect(merchantsResponseSchema.safeParse(res.body).success).toBe(true);
    expect(res.body.merchants.length).toBeGreaterThan(1);
  });

  it("returns only the merchants of the category in ?category=", async () => {
    await seedSampleData(db);
    const res = await request(app).get("/api/v1/merchants?category=pharmacy");
    expect(res.status).toBe(200);
    expect(res.body.merchants.length).toBeGreaterThan(0);
    expect(
      res.body.merchants.every(
        (m: { categorySlug: string }) => m.categorySlug === "pharmacy",
      ),
    ).toBe(true);
  });

  it("answers an existing category with no merchants with an empty list, not an error", async () => {
    await seedSampleData(db);
    const res = await request(app).get("/api/v1/merchants?category=clothing");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ merchants: [] });
  });

  it("answers an unknown category with a 404 in the shared error shape", async () => {
    await seedSampleData(db);
    const res = await request(app).get("/api/v1/merchants?category=no-such-category");
    expect(res.status).toBe(404);
    expect(apiErrorResponseSchema.safeParse(res.body).success).toBe(true);
    expect(res.body.error.code).toBe("not_found");
  });

  it("answers a malformed category with a 400 that names the field", async () => {
    const res = await request(app).get("/api/v1/merchants?category=Bad%20Slug");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("bad_request");
    expect(res.body.error.details.category).toBeTruthy();
    expect(JSON.stringify(res.body)).not.toContain("Bad Slug");
  });

  it("answers a repeated category parameter with a 400", async () => {
    const res = await request(app).get("/api/v1/merchants?category=a&category=b");
    expect(res.status).toBe(400);
  });
});

describe("errors", () => {
  it("answers an unknown route with a JSON 404 in the shared error shape", async () => {
    const res = await request(app).get("/api/nope");
    expect(res.status).toBe(404);
    const parsed = apiErrorResponseSchema.safeParse(res.body);
    expect(parsed.success).toBe(true);
    expect(res.body.error.code).toBe("not_found");
  });

  it("answers a malformed JSON body with 400, not a server error", async () => {
    const res = await request(app)
      .post("/api/health")
      .set("Content-Type", "application/json")
      .send("{bad");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("bad_request");
  });
});

describe("request ids", () => {
  it("echoes a safe X-Request-Id and puts the same id in the error body", async () => {
    const res = await request(app).get("/api/nope").set("X-Request-Id", "my-test-id-1");
    expect(res.headers["x-request-id"]).toBe("my-test-id-1");
    expect(res.body.error.requestId).toBe("my-test-id-1");
  });

  it("replaces an unsafe X-Request-Id with a generated one", async () => {
    const res = await request(app)
      .get("/api/health")
      .set("X-Request-Id", "bad id with spaces");
    expect(res.headers["x-request-id"]).not.toBe("bad id with spaces");
    expect(res.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
  });
});

// A small app with routes that fail on purpose, built from the same real middleware.
function appWithFailingRoutes() {
  const failing = express();
  failing.use(createRequestLogger(logger));
  failing.get("/boom", () => {
    throw new Error("password=hunter2 at C:\\secret\\path.ts");
  });
  failing.get("/bad", () => {
    throw AppError.badRequest("Please fix the highlighted fields.", {
      bank: "Unknown bank",
    });
  });
  failing.use(notFoundHandler);
  failing.use(errorHandler);
  return failing;
}

describe("error handler", () => {
  it("hides the details of an unexpected error from the client", async () => {
    const res = await request(appWithFailingRoutes()).get("/boom");
    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe("internal_error");
    expect(JSON.stringify(res.body)).not.toContain("hunter2");
    expect(JSON.stringify(res.body)).not.toContain("secret");
  });

  it("returns an AppError's code, status, message and field details", async () => {
    const res = await request(appWithFailingRoutes()).get("/bad");
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({
      code: "bad_request",
      message: "Please fix the highlighted fields.",
      details: { bank: "Unknown bank" },
    });
    expect(apiErrorResponseSchema.safeParse(res.body).success).toBe(true);
  });
});
