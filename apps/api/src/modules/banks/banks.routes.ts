import { Router, type Router as RouterType } from "express";
import type { Database } from "../../db/client.js";
import { createBanksController } from "./banks.controller.js";
import { createBanksRepository } from "./banks.repository.js";
import { createBanksService } from "./banks.service.js";

/** HTTP wiring only: builds the layers from the database and maps URLs to the controller. */
export function createBanksRouter(db: Database): RouterType {
  const controller = createBanksController(createBanksService(createBanksRepository(db)));
  const router = Router();
  router.get("/banks", controller.list);
  return router;
}
