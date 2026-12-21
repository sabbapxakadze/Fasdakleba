import { asc, eq, sql } from "drizzle-orm";
import type { Database } from "../../db/client.js";
import {
  banks,
  cardProducts,
  categories,
  merchants,
  offerEligibility,
  offers,
} from "../../db/schema.js";

/**
 * Drizzle queries only. It returns every offer, expired or not: which ones may be shown is
 * decided by the rules in offer-rules.ts, in one place, not repeated in SQL.
 * At the expected volume (hundreds of offers) that is cheap; revisit with pagination (1.4).
 */
export function createOffersRepository(db: Database) {
  return {
    findOfferRows() {
      return (
        db
          .select({
            id: offers.id,
            slug: offers.slug,
            titleKa: offers.titleKa,
            titleEn: offers.titleEn,
            conditionsKa: offers.conditionsKa,
            conditionsEn: offers.conditionsEn,
            benefitType: offers.benefitType,
            benefitValue: offers.benefitValue,
            maxBenefitGel: offers.maxBenefitGel,
            minSpendGel: offers.minSpendGel,
            channel: offers.channel,
            startsOn: offers.validFrom,
            endsOn: offers.validTo,
            sourceUrl: offers.sourceUrl,
            lastVerifiedAt: offers.lastVerifiedAt,
            isSample: offers.isSample,
            bankSlug: banks.slug,
            bankNameKa: banks.nameKa,
            bankNameEn: banks.nameEn,
            bankDataPermission: banks.dataPermission,
            merchantSlug: merchants.slug,
            merchantNameKa: merchants.nameKa,
            merchantNameEn: merchants.nameEn,
            categorySlug: categories.slug,
          })
          .from(offers)
          .innerJoin(banks, eq(offers.bankId, banks.id))
          .innerJoin(merchants, eq(offers.merchantId, merchants.id))
          .innerJoin(categories, eq(merchants.categoryId, categories.id))
          // Ending soonest first; offers with an unknown end last; slug breaks ties.
          .orderBy(sql`${offers.validTo} asc nulls last`, asc(offers.slug))
      );
    },

    findEligibilityRows() {
      return db
        .select({
          offerId: offerEligibility.offerId,
          ruleType: offerEligibility.ruleType,
          network: offerEligibility.network,
          cardProductSlug: cardProducts.slug,
        })
        .from(offerEligibility)
        .leftJoin(cardProducts, eq(offerEligibility.cardProductId, cardProducts.id))
        .orderBy(
          asc(offerEligibility.ruleType),
          asc(cardProducts.slug),
          asc(offerEligibility.network),
        );
    },
  };
}

export type OffersRepository = ReturnType<typeof createOffersRepository>;
