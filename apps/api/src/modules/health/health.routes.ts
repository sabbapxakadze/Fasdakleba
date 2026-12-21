import { Router, type Router as RouterType } from "express";
import { healthResponseSchema } from "@fasdakleba/contracts";

/**
 * Not split into routes, controller, service and repository like a real domain module:
 * there is no business logic or database access here, so those layers would be empty
 * ceremony. That pattern starts with the first real feature in Phase 1.
 *
 * The health route deliberately does not touch the database, so an uptime check or a host's
 * health check never wakes a sleeping database (a lesson from the owner's earlier project).
 */
export const healthRouter: RouterType = Router();

healthRouter.get("/health", (_req, res) => {
  // The API validates its own response against the shared contract before sending it.
  const body = healthResponseSchema.parse({
    status: "ok",
    service: "fasdakleba-api",
    timestamp: new Date().toISOString(),
  });
  res.json(body);
});
