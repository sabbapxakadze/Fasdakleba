import type { Request, Response } from "express";
import {
  offerDetailQuerySchema,
  offerParamsSchema,
  offerResponseSchema,
  offersQuerySchema,
  offersResponseSchema,
} from "@fasdakleba/contracts";
import { parseOrBadRequest } from "../../lib/validate.js";
import type { OffersService } from "./offers.service.js";

/** Request and response only: validate the query, call the service, check the answer, send. */
export function createOffersController(service: OffersService) {
  return {
    async list(req: Request, res: Response): Promise<void> {
      const query = parseOrBadRequest(offersQuerySchema, req.query);
      res.json(offersResponseSchema.parse(await service.listOffers(query)));
    },

    async detail(req: Request, res: Response): Promise<void> {
      const { slug } = parseOrBadRequest(offerParamsSchema, req.params);
      const query = parseOrBadRequest(offerDetailQuerySchema, req.query);
      res.json(offerResponseSchema.parse(await service.getOffer(slug, query)));
    },
  };
}
