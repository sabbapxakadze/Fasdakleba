import { asc } from "drizzle-orm";
import type { Database } from "../../db/client.js";
import { categories } from "../../db/schema.js";

/** Drizzle queries only. The ORDER BY makes the list order stable and deliberate. */
export function createCategoriesRepository(db: Database) {
  return {
    findAll() {
      return db
        .select({
          slug: categories.slug,
          nameKa: categories.nameKa,
          nameEn: categories.nameEn,
        })
        .from(categories)
        .orderBy(asc(categories.sortOrder), asc(categories.slug));
    },
  };
}

export type CategoriesRepository = ReturnType<typeof createCategoriesRepository>;
