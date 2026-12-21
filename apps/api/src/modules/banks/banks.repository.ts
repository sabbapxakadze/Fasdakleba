import { asc } from "drizzle-orm";
import type { Database } from "../../db/client.js";
import { banks, cardProducts } from "../../db/schema.js";

/**
 * Drizzle queries only, no business logic. The ORDER BY clauses make the result order
 * stable, so the same data always comes back in the same order.
 */
export function createBanksRepository(db: Database) {
  return {
    findAllBanks() {
      return db
        .select({
          id: banks.id,
          slug: banks.slug,
          nameKa: banks.nameKa,
          nameEn: banks.nameEn,
          isSample: banks.isSample,
        })
        .from(banks)
        .orderBy(asc(banks.nameEn), asc(banks.slug));
    },

    findAllCardProducts() {
      return db
        .select({
          bankId: cardProducts.bankId,
          slug: cardProducts.slug,
          nameKa: cardProducts.nameKa,
          nameEn: cardProducts.nameEn,
          network: cardProducts.network,
          kind: cardProducts.kind,
          tierRank: cardProducts.tierRank,
          isSample: cardProducts.isSample,
        })
        .from(cardProducts)
        .orderBy(asc(cardProducts.tierRank), asc(cardProducts.slug));
    },
  };
}

export type BanksRepository = ReturnType<typeof createBanksRepository>;
