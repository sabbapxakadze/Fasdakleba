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
  offerResponseSchema,
  offersResponseSchema,
} from "@fasdakleba/contracts";
import { createApp } from "./app.js";
import { parseEnv } from "./config/env.js";
import { createDatabase, createPool } from "./db/client.js";
import { seedSampleData } from "./db/sample-data.js";
import { addBank, addCategory, addMerchant, addOffer } from "./db/test-factories.js";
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

// A fixed clock, so these tests give the same answer on any day (and near Tbilisi midnight).
// Deliberately not today: if the app ignored this clock, these tests would fail.
const NOW = new Date("2030-06-15T12:00:00Z");
const offersApp = createApp({ logger, db, now: () => NOW });

describe("GET /api/v1/offers", () => {
  it("answers 200 with the current sample offers, valid against the contract", async () => {
    await seedSampleData(db, NOW);
    const res = await request(offersApp).get("/api/v1/offers");
    expect(res.status).toBe(200);
    expect(offersResponseSchema.safeParse(res.body).success).toBe(true);
    expect(res.body.offers).toHaveLength(5);
  });

  it("does not return expired or upcoming offers", async () => {
    await seedSampleData(db, NOW);
    const res = await request(offersApp).get("/api/v1/offers");
    const slugs = res.body.offers.map((o: { slug: string }) => o.slug);
    expect(slugs).not.toContain("sample-offer-electronics-expired");
    expect(slugs).not.toContain("sample-offer-pharmacy-upcoming");
    expect(slugs).toContain("sample-offer-supermarket-ends-today");
  });

  it("marks an unknown end date as null and gives every offer a source and a verified time", async () => {
    await seedSampleData(db, NOW);
    const res = await request(offersApp).get("/api/v1/offers");
    const fuel = res.body.offers.find(
      (o: { slug: string }) => o.slug === "sample-offer-fuel-network",
    );
    expect(fuel.endsOn).toBeNull();
    for (const offer of res.body.offers) {
      expect(offer.sourceUrl).toMatch(/^https?:\/\//);
      expect(offer.lastVerifiedAt).toBeTruthy();
    }
  });

  it("does not return a real offer of a bank that has not granted permission", async () => {
    const bankId = await addBank(db, "real-bank", { dataPermission: "asked" });
    const merchantId = await addMerchant(db, await addCategory(db), "shop");
    await addOffer(db, bankId, merchantId, { slug: "real-offer", isSample: false });
    const res = await request(offersApp).get("/api/v1/offers");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      offers: [],
      total: 0,
      limit: 50,
      offset: 0,
      unknownCards: [],
    });
  });

  it("answers 200 with an empty list when there are no offers", async () => {
    const res = await request(offersApp).get("/api/v1/offers");
    expect(res.body).toEqual({
      offers: [],
      total: 0,
      limit: 50,
      offset: 0,
      unknownCards: [],
    });
  });

  it("returns only the offers for the cards in ?cards=, each saying which card matched", async () => {
    await seedSampleData(db, NOW);
    const card = "sample-bank-1-sample-premium";
    const res = await request(offersApp).get(`/api/v1/offers?cards=${card}`);
    expect(res.status).toBe(200);
    expect(offersResponseSchema.safeParse(res.body).success).toBe(true);
    const slugs = res.body.offers.map((o: { slug: string }) => o.slug).sort();
    expect(slugs).toEqual([
      "sample-offer-pharmacy-card",
      "sample-offer-restaurant-other",
    ]);
    for (const offer of res.body.offers) expect(offer.matchedCards).toEqual([card]);
    expect(res.body.total).toBe(2);
  });

  it("with scope=all returns every offer and marks the ones that fit the cards", async () => {
    await seedSampleData(db, NOW);
    const card = "sample-bank-1-sample-premium";
    const res = await request(offersApp).get(`/api/v1/offers?cards=${card}&scope=all`);
    expect(res.status).toBe(200);
    expect(offersResponseSchema.safeParse(res.body).success).toBe(true);
    expect(res.body.total).toBe(5);
    const matched = res.body.offers
      .filter((o: { matchedCards: string[] }) => o.matchedCards.length > 0)
      .map((o: { slug: string }) => o.slug)
      .sort();
    expect(matched).toEqual([
      "sample-offer-pharmacy-card",
      "sample-offer-restaurant-other",
    ]);
  });

  it("with scope=all and only unknown cards still returns every offer, none marked", async () => {
    await seedSampleData(db, NOW);
    const res = await request(offersApp).get("/api/v1/offers?cards=ghost-card&scope=all");
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(5);
    expect(res.body.unknownCards).toEqual(["ghost-card"]);
    for (const offer of res.body.offers) expect(offer.matchedCards).toEqual([]);
  });

  it("the default scope is unchanged: only the offers for the cards", async () => {
    await seedSampleData(db, NOW);
    const res = await request(offersApp).get(
      "/api/v1/offers?cards=sample-bank-1-sample-premium&scope=mine",
    );
    expect(res.body.total).toBe(2);
  });

  it("reports a card that does not exist instead of failing", async () => {
    await seedSampleData(db, NOW);
    const res = await request(offersApp).get("/api/v1/offers?cards=ghost-card");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      offers: [],
      total: 0,
      limit: 50,
      offset: 0,
      unknownCards: ["ghost-card"],
    });
  });

  it("pages the results: two pages together are the full list, with no overlap", async () => {
    await seedSampleData(db, NOW);
    const all = await request(offersApp).get("/api/v1/offers?limit=100");
    const first = await request(offersApp).get("/api/v1/offers?limit=3&offset=0");
    const second = await request(offersApp).get("/api/v1/offers?limit=3&offset=3");
    const slugs = (res: { body: { offers: { slug: string }[] } }) =>
      res.body.offers.map((o) => o.slug);
    expect(first.body.total).toBe(5);
    expect([...slugs(first), ...slugs(second)]).toEqual(slugs(all));
    expect(first.body.offers).toHaveLength(3);
    expect(second.body.offers).toHaveLength(2);
  });

  it.each([
    ["limit=0", "limit"],
    ["limit=101", "limit"],
    ["limit=ten", "limit"],
    ["offset=-1", "offset"],
    ["scope=everything", "scope"],
    ["cards=Bad%20Slug", "cards.0"],
    ["cards=a-card,a-card", "cards"],
    ["cards=a&cards=b", "cards"],
  ])("answers ?%s with a 400 that names the field", async (query, field) => {
    const res = await request(offersApp).get(`/api/v1/offers?${query}`);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("bad_request");
    expect(Object.keys(res.body.error.details)).toContain(field);
  });

  it("does not echo what the caller typed in a 400", async () => {
    const res = await request(offersApp).get("/api/v1/offers?limit=TYPED-BY-CALLER");
    expect(JSON.stringify(res.body)).not.toContain("TYPED-BY-CALLER");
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

// Why these tests exist: the single-offer call is what an offer link, and later a saved offer,
// opens. It must follow the SAME rules as the list (permission, dates), say the same thing as the
// list, never reveal whether a hidden offer exists, and reject a bad slug before the database.
describe("GET /api/v1/offers/:slug", () => {
  const card = "sample-bank-1-sample-premium";

  it("answers 200 with one offer, valid against the contract", async () => {
    await seedSampleData(db, NOW);
    const res = await request(offersApp).get("/api/v1/offers/sample-offer-pharmacy-card");
    expect(res.status).toBe(200);
    expect(offerResponseSchema.safeParse(res.body).success).toBe(true);
    expect(res.body.offer.slug).toBe("sample-offer-pharmacy-card");
    expect(res.body.offer.matchedCards).toEqual([]);
  });

  it("gives exactly the offer the list gives, so the two can never disagree", async () => {
    await seedSampleData(db, NOW);
    const list = await request(offersApp).get(`/api/v1/offers?cards=${card}&scope=all`);
    expect(list.body.offers.length).toBeGreaterThan(3);
    for (const fromList of list.body.offers) {
      const one = await request(offersApp).get(
        `/api/v1/offers/${fromList.slug}?cards=${card}`,
      );
      expect(one.status).toBe(200);
      expect(one.body.offer).toEqual(fromList);
    }
  });

  it("fills matchedCards from ?cards= and ignores a card that does not exist", async () => {
    await seedSampleData(db, NOW);
    const matched = await request(offersApp).get(
      `/api/v1/offers/sample-offer-pharmacy-card?cards=${card}`,
    );
    expect(matched.body.offer.matchedCards).toEqual([card]);
    const stale = await request(offersApp).get(
      "/api/v1/offers/sample-offer-pharmacy-card?cards=removed-card",
    );
    expect(stale.status).toBe(200);
    expect(stale.body.offer.matchedCards).toEqual([]);
  });

  it("answers 404 the same way for an expired, an upcoming, an unknown and an unpermitted offer", async () => {
    await seedSampleData(db, NOW);
    const bankId = await addBank(db, "real-bank", { dataPermission: "asked" });
    const merchantId = await addMerchant(
      db,
      await addCategory(db, "test-only-category"),
      "shop",
    );
    await addOffer(db, bankId, merchantId, { slug: "real-offer", isSample: false });

    const bodies: unknown[] = [];
    for (const slug of [
      "sample-offer-electronics-expired",
      "sample-offer-pharmacy-upcoming",
      "no-such-offer",
      "real-offer",
    ]) {
      const res = await request(offersApp).get(`/api/v1/offers/${slug}`);
      expect(res.status).toBe(404);
      expect(apiErrorResponseSchema.safeParse(res.body).success).toBe(true);
      expect(res.body.error.code).toBe("not_found");
      bodies.push(res.body.error.message);
    }
    // One message for all four: the answer never says which of them it was.
    expect(new Set(bodies).size).toBe(1);
  });

  it("answers a malformed slug or card list with a 400 that echoes nothing", async () => {
    const badSlug = await request(offersApp).get("/api/v1/offers/Bad%20Slug%27--");
    expect(badSlug.status).toBe(400);
    expect(badSlug.body.error.code).toBe("bad_request");
    expect(JSON.stringify(badSlug.body)).not.toContain("Bad Slug");
    const badCards = await request(offersApp).get(
      "/api/v1/offers/sample-offer-pharmacy-card?cards=a,a",
    );
    expect(badCards.status).toBe(400);
  });
});

// Why these tests exist: search and category are new ways to narrow the list, so each rule is
// proved on its own against the real database: what matches, what must NOT match (LIKE
// wildcards, expired and unpermitted offers), and what the contract refuses.
describe("GET /api/v1/offers with q and category", () => {
  /** Two categories, two shops, three offers; names are plain so wildcard tests stay exact. */
  async function seedSearchData() {
    const bankId = await addBank(db, "search-bank");
    const food = await addCategory(db, "cat-food");
    const health = await addCategory(db, "cat-health");
    const market = await addMerchant(db, food, "green-market");
    const drugs = await addMerchant(db, health, "blue-pharmacy");
    await addOffer(db, bankId, market, { slug: "o-market", titleEn: "abc deal" });
    await addOffer(db, bankId, market, { slug: "o-market-2", titleEn: "a_c deal" });
    await addOffer(db, bankId, drugs, { slug: "o-drugs", titleEn: "50% off" });
    return { bankId, food, health, market, drugs };
  }
  const slugsOf = (res: { body: { offers: { slug: string }[] } }) =>
    res.body.offers.map((o) => o.slug).sort();
  const search = (qs: string) => request(offersApp).get(`/api/v1/offers?scope=all&${qs}`);

  it("finds offers by merchant name, ignoring letter case, in either language", async () => {
    await seedSearchData();
    expect(slugsOf(await search("q=GREEN"))).toEqual(["o-market", "o-market-2"]);
    expect(slugsOf(await search("q=ka-blue"))).toEqual(["o-drugs"]);
  });

  it("finds offers by their title and by their category name", async () => {
    await seedSearchData();
    expect(slugsOf(await search("q=abc"))).toEqual(["o-market"]);
    expect(slugsOf(await search("q=cat-health"))).toEqual(["o-drugs"]);
  });

  it("treats % and _ as plain characters, not as wildcards", async () => {
    await seedSearchData();
    expect(slugsOf(await search("q=%25"))).toEqual(["o-drugs"]);
    expect(slugsOf(await search("q=a_c"))).toEqual(["o-market-2"]);
  });

  it("is not changed by quotes or SQL in the search text, and returns an empty list", async () => {
    await seedSearchData();
    const res = await search(`q=${encodeURIComponent("' or 1=1 --")}`);
    expect(res.status).toBe(200);
    expect(res.body.offers).toEqual([]);
    expect(res.body.total).toBe(0);
  });

  it("filters by category, an unknown category gives nothing, and it combines with q", async () => {
    await seedSearchData();
    expect(slugsOf(await search("category=cat-food"))).toEqual([
      "o-market",
      "o-market-2",
    ]);
    expect(slugsOf(await search("category=no-such-category"))).toEqual([]);
    expect(slugsOf(await search("category=cat-food&q=abc"))).toEqual(["o-market"]);
    expect(slugsOf(await search("category=cat-health&q=abc"))).toEqual([]);
  });

  it("counts only the matches in total, so paging stays right", async () => {
    await seedSearchData();
    const res = await search("q=deal&limit=1");
    expect(res.body.offers).toHaveLength(1);
    expect(res.body.total).toBe(2);
  });

  it("never finds an expired or an unpermitted offer", async () => {
    const { market } = await seedSearchData();
    const realBank = await addBank(db, "real-bank", { dataPermission: "asked" });
    await addOffer(db, realBank, market, {
      slug: "o-real",
      titleEn: "hidden-real",
      isSample: false,
    });
    const bank = await addBank(db, "other-bank");
    await addOffer(db, bank, market, {
      slug: "o-old",
      titleEn: "hidden-old",
      validTo: "2030-06-14",
    });
    expect(slugsOf(await search("q=hidden"))).toEqual([]);
  });

  it("answers 400 for empty, too long or malformed input, and echoes nothing", async () => {
    for (const qs of [
      "q=",
      "q=%20%20",
      `q=${"x".repeat(61)}`,
      "category=Bad%20Slug%27--",
    ]) {
      const res = await search(qs);
      expect(res.status, qs).toBe(400);
      expect(res.body.error.code).toBe("bad_request");
      expect(JSON.stringify(res.body)).not.toContain("xxxxxxxx");
      expect(JSON.stringify(res.body)).not.toContain("Bad Slug");
    }
  });
});
