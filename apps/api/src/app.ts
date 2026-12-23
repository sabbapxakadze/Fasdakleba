import express, { type Express } from "express";
import helmet from "helmet";
import type { Logger } from "pino";
import type { Database } from "./db/client.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { createRequestLogger } from "./middleware/request-logger.js";
import { createBanksRouter } from "./modules/banks/banks.routes.js";
import { createCategoriesRouter } from "./modules/categories/categories.routes.js";
import { createMerchantsRouter } from "./modules/merchants/merchants.routes.js";
import { createOffersRouter } from "./modules/offers/offers.routes.js";
import { healthRouter } from "./modules/health/health.routes.js";

/**
 * Builds the Express app from what it is given (a logger and the database). Nothing is read
 * from the environment in this file, so a test can build an app with its own logger and
 * its own (test) database.
 */
export function createApp(deps: {
  logger: Logger;
  db: Database;
  now?: () => Date;
}): Express {
  const app = express();
  app.disable("x-powered-by");

  // Security headers on every response, error responses included (so this comes first). They
  // tell a browser not to guess content types, not to put the page in a frame, and so on. The
  // app is a phone client, so this protects mainly the future web client and anyone who opens
  // the API in a browser. Helmet's defaults are used as they are; nothing here is custom.
  app.use(helmet());

  app.use(createRequestLogger(deps.logger));
  app.use(express.json({ limit: "100kb" }));

  app.use("/api", healthRouter);
  // Domain routes are versioned: an installed app cannot be force-updated, so a breaking
  // change later becomes /api/v2 while old apps keep working on /api/v1.
  app.use("/api/v1", createBanksRouter(deps.db));
  app.use("/api/v1", createCategoriesRouter(deps.db));
  app.use("/api/v1", createMerchantsRouter(deps.db));
  // `now` is injectable so tests can choose the moment; production uses the real clock.
  app.use("/api/v1", createOffersRouter(deps.db, deps.now ?? (() => new Date())));

  // Order matters: anything not matched above is a JSON 404, and the error handler is last.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
