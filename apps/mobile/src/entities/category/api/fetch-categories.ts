import { categoriesResponseSchema, type CategoriesResponse } from "@fasdakleba/contracts";

import { getJson } from "@/shared/api/get-json";

// GET /api/v1/categories: the shop categories in the order the app lists them.
export async function fetchCategories(baseUrl: string): Promise<CategoriesResponse> {
  return categoriesResponseSchema.parse(await getJson(`${baseUrl}/api/v1/categories`));
}
