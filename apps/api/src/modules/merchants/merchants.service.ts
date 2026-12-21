import type { MerchantsQuery, MerchantsResponse } from "@fasdakleba/contracts";
import { AppError } from "../../lib/app-error.js";
import type { MerchantsRepository } from "./merchants.repository.js";

export function createMerchantsService(repository: MerchantsRepository) {
  return {
    /**
     * With a category filter, an unknown category is a 404 and not an empty list, so an app
     * that saved a category which no longer exists can tell "nothing here" from "gone".
     */
    async listMerchants(query: MerchantsQuery): Promise<MerchantsResponse> {
      let categoryId: string | undefined;
      if (query.category !== undefined) {
        categoryId = await repository.findCategoryIdBySlug(query.category);
        if (categoryId === undefined) throw AppError.notFound("Category not found.");
      }
      return { merchants: await repository.findMerchants(categoryId) };
    },
  };
}

export type MerchantsService = ReturnType<typeof createMerchantsService>;
