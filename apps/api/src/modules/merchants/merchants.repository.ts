import { asc, eq } from "drizzle-orm";
import type { Database } from "../../db/client.js";
import { categories, merchants } from "../../db/schema.js";

/** Drizzle queries only, no business logic. */
export function createMerchantsRepository(db: Database) {
  return {
    async findCategoryIdBySlug(slug: string): Promise<string | undefined> {
      const [row] = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, slug));
      return row?.id;
    },

    /** All merchants, or only those of one category when `categoryId` is given. */
    findMerchants(categoryId?: string) {
      return db
        .select({
          slug: merchants.slug,
          nameKa: merchants.nameKa,
          nameEn: merchants.nameEn,
          categorySlug: categories.slug,
          websiteUrl: merchants.websiteUrl,
          isSample: merchants.isSample,
        })
        .from(merchants)
        .innerJoin(categories, eq(merchants.categoryId, categories.id))
        .where(categoryId ? eq(merchants.categoryId, categoryId) : undefined)
        .orderBy(asc(merchants.nameEn), asc(merchants.slug));
    },
  };
}

export type MerchantsRepository = ReturnType<typeof createMerchantsRepository>;
