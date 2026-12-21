import type { CategoriesResponse } from "@fasdakleba/contracts";
import type { CategoriesRepository } from "./categories.repository.js";

/** No rules yet beyond "list them in order"; the repository already returns the right shape. */
export function createCategoriesService(repository: CategoriesRepository) {
  return {
    async listCategories(): Promise<CategoriesResponse> {
      return { categories: await repository.findAll() };
    },
  };
}

export type CategoriesService = ReturnType<typeof createCategoriesService>;
