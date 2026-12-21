import { Router, type Router as RouterType } from "express";
import type { Database } from "../../db/client.js";
import { createCategoriesController } from "./categories.controller.js";
import { createCategoriesRepository } from "./categories.repository.js";
import { createCategoriesService } from "./categories.service.js";

/** HTTP wiring only. */
export function createCategoriesRouter(db: Database): RouterType {
  const controller = createCategoriesController(
    createCategoriesService(createCategoriesRepository(db)),
  );
  const router = Router();
  router.get("/categories", controller.list);
  return router;
}
