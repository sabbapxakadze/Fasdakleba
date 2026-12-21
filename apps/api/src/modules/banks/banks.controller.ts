import type { Request, Response } from "express";
import { banksResponseSchema } from "@fasdakleba/contracts";
import type { BanksService } from "./banks.service.js";

/** Request and response only: call the service, check the answer against the contract, send. */
export function createBanksController(service: BanksService) {
  return {
    async list(_req: Request, res: Response): Promise<void> {
      const body = banksResponseSchema.parse(await service.listBanksWithCardProducts());
      res.json(body);
    },
  };
}
