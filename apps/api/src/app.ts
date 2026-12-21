import express, { type Express } from "express";
import type { Logger } from "pino";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { createRequestLogger } from "./middleware/request-logger.js";
import { healthRouter } from "./modules/health/health.routes.js";

/**
 * Builds the Express app from what it is given (here only a logger). Nothing is read from
 * the environment in this file, so a test can build an app with a logger of its own.
 */
export function createApp(deps: { logger: Logger }): Express {
  const app = express();
  app.disable("x-powered-by");

  app.use(createRequestLogger(deps.logger));
  app.use(express.json({ limit: "100kb" }));

  app.use("/api", healthRouter);

  // Order matters: anything not matched above is a JSON 404, and the error handler is last.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
