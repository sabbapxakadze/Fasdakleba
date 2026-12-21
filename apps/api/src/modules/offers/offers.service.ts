import type { Eligibility, Offer, OffersResponse } from "@fasdakleba/contracts";
import { cardNetworkSchema } from "@fasdakleba/contracts";
import type { OffersRepository } from "./offers.repository.js";
import { getOfferStatus, isPublishable, todayInTbilisi } from "./offer-rules.js";

type EligibilityRow = Awaited<
  ReturnType<OffersRepository["findEligibilityRows"]>
>[number];

/** The database stores money and percentages as exact decimals, which the driver returns as text. */
function toNumber(value: string | null): number | null {
  return value === null ? null : Number(value);
}

function toEligibility(row: EligibilityRow): Eligibility {
  switch (row.ruleType) {
    case "card_product":
      if (row.cardProductSlug === null)
        throw new Error("card_product rule without a card");
      return { type: "card_product", cardProductSlug: row.cardProductSlug };
    case "bank_cards":
      return { type: "bank_cards" };
    case "network":
      return { type: "network", network: cardNetworkSchema.parse(row.network) };
    default:
      throw new Error(`Unknown eligibility rule type "${row.ruleType}"`);
  }
}

/**
 * @param clock returns "now". It is passed in so tests can pick the moment; production
 *   passes `() => new Date()`.
 */
export function createOffersService(repository: OffersRepository, clock: () => Date) {
  return {
    /** The offers that may be shown today: permitted, started and not yet ended. */
    async listCurrentOffers(): Promise<OffersResponse> {
      const today = todayInTbilisi(clock());
      const [offerRows, eligibilityRows] = await Promise.all([
        repository.findOfferRows(),
        repository.findEligibilityRows(),
      ]);

      const rulesByOffer = new Map<string, Eligibility[]>();
      for (const row of eligibilityRows) {
        const list = rulesByOffer.get(row.offerId) ?? [];
        list.push(toEligibility(row));
        rulesByOffer.set(row.offerId, list);
      }

      const current: Offer[] = offerRows
        .filter(
          (row) =>
            isPublishable(row, { dataPermission: row.bankDataPermission }) &&
            getOfferStatus(row, today) === "active",
        )
        // Fields are listed one by one so a column added later never reaches the client by accident.
        .map((row) => ({
          slug: row.slug,
          titleKa: row.titleKa,
          titleEn: row.titleEn,
          conditionsKa: row.conditionsKa,
          conditionsEn: row.conditionsEn,
          bank: { slug: row.bankSlug, nameKa: row.bankNameKa, nameEn: row.bankNameEn },
          merchant: {
            slug: row.merchantSlug,
            nameKa: row.merchantNameKa,
            nameEn: row.merchantNameEn,
            categorySlug: row.categorySlug,
          },
          benefitType: row.benefitType as Offer["benefitType"],
          benefitValue: toNumber(row.benefitValue),
          maxBenefitGel: toNumber(row.maxBenefitGel),
          minSpendGel: toNumber(row.minSpendGel),
          channel: row.channel as Offer["channel"],
          startsOn: row.startsOn,
          endsOn: row.endsOn,
          sourceUrl: row.sourceUrl,
          lastVerifiedAt: row.lastVerifiedAt.toISOString(),
          eligibility: rulesByOffer.get(row.id) ?? [],
          isSample: row.isSample,
        }));

      return { offers: current };
    },
  };
}

export type OffersService = ReturnType<typeof createOffersService>;
