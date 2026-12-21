import {
  cardKindSchema,
  cardNetworkSchema,
  type BanksResponse,
} from "@fasdakleba/contracts";
import type { BanksRepository } from "./banks.repository.js";

/**
 * Builds the response: every bank with its card products nested, cards in tier order.
 * There is almost no business logic in this slice; the work is grouping the flat rows.
 * Rules (what is shown to whom, expiry) arrive with offers in slice 1.3.
 */
export function createBanksService(repository: BanksRepository) {
  return {
    async listBanksWithCardProducts(): Promise<BanksResponse> {
      const [bankRows, cardRows] = await Promise.all([
        repository.findAllBanks(),
        repository.findAllCardProducts(),
      ]);

      return {
        // Fields are listed one by one on purpose: a column added to the table later
        // (an internal note, a permission flag) never reaches the client by accident.
        banks: bankRows.map((bank) => ({
          slug: bank.slug,
          nameKa: bank.nameKa,
          nameEn: bank.nameEn,
          isSample: bank.isSample,
          cardProducts: cardRows
            .filter((card) => card.bankId === bank.id)
            .map((card) => ({
              slug: card.slug,
              nameKa: card.nameKa,
              nameEn: card.nameEn,
              // The database CHECK keeps these valid; parsing narrows the type and fails
              // loudly if the database ever held a value the contract does not know.
              network: cardNetworkSchema.parse(card.network),
              kind: cardKindSchema.parse(card.kind),
              tierRank: card.tierRank,
              isSample: card.isSample,
            })),
        })),
      };
    },
  };
}

export type BanksService = ReturnType<typeof createBanksService>;
