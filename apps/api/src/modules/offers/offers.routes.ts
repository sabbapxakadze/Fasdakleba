import { Router, type Router as RouterType } from "express";
import type { Database } from "../../db/client.js";
import { createOffersController } from "./offers.controller.js";
import { createOffersRepository } from "./offers.repository.js";
import { createOffersService } from "./offers.service.js";

/** HTTP wiring only. */
export function createOffersRouter(db: Database, clock: () => Date): RouterType {
  const controller = createOffersController(
    createOffersService(createOffersRepository(db), clock),
  );
  const router = Router();
  router.get("/offers", controller.list);
  router.get("/offers/:slug", controller.detail);
  return router;
}
