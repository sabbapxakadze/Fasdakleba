import type { Request, Response } from "express";
import { categoriesResponseSchema } from "@fasdakleba/contracts";
import type { CategoriesService } from "./categories.service.js";

/** Request and response only: call the service, check the answer against the contract, send. */
export function createCategoriesController(service: CategoriesService) {
  return {
    async list(_req: Request, res: Response): Promise<void> {
      res.json(categoriesResponseSchema.parse(await service.listCategories()));
    },
  };
}
