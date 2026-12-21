import type { Request, Response } from "express";
import { merchantsQuerySchema, merchantsResponseSchema } from "@fasdakleba/contracts";
import { parseOrBadRequest } from "../../lib/validate.js";
import type { MerchantsService } from "./merchants.service.js";

/** Request and response only: validate the query, call the service, check the answer, send. */
export function createMerchantsController(service: MerchantsService) {
  return {
    async list(req: Request, res: Response): Promise<void> {
      const query = parseOrBadRequest(merchantsQuerySchema, req.query);
      res.json(merchantsResponseSchema.parse(await service.listMerchants(query)));
    },
  };
}
