import type { Request, Response } from "express";
import { offersResponseSchema } from "@fasdakleba/contracts";
import type { OffersService } from "./offers.service.js";

/** Request and response only. The answer is checked against the contract before it is sent. */
export function createOffersController(service: OffersService) {
  return {
    async list(_req: Request, res: Response): Promise<void> {
      res.json(offersResponseSchema.parse(await service.listCurrentOffers()));
    },
  };
}
