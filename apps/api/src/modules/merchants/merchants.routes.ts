import { Router, type Router as RouterType } from "express";
import type { Database } from "../../db/client.js";
import { createMerchantsController } from "./merchants.controller.js";
import { createMerchantsRepository } from "./merchants.repository.js";
import { createMerchantsService } from "./merchants.service.js";

/** HTTP wiring only. */
export function createMerchantsRouter(db: Database): RouterType {
  const controller = createMerchantsController(
    createMerchantsService(createMerchantsRepository(db)),
  );
  const router = Router();
  router.get("/merchants", controller.list);
  return router;
}
