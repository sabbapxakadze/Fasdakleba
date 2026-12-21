import { and, asc, count, eq, inArray, sql, type SQL } from "drizzle-orm";
import type { Database } from "../../db/client.js";
import {
  banks,
  cardProducts,
  categories,
  merchants,
  offerEligibility,
  offers,
} from "../../db/schema.js";
import { isCurrent, isPermitted, matchesAnyCard } from "./offer-conditions.js";

/** What narrows the list of offers. `cardIds` is omitted for "all offers", never empty. */
export interface OfferFilter {
  today: string;
  cardIds?: string[];
}

function whereFor(filter: OfferFilter): SQL | undefined {
  return and(
    isPermitted(),
    isCurrent(filter.today),
    filter.cardIds ? matchesAnyCard(filter.cardIds) : undefined,
  );
}

/**
 * Drizzle queries only. The database applies the filter, the order and the page, so the
 * work per request depends on the page size, not on how many offers exist.
 */
export function createOffersRepository(db: Database) {
  return {
    /** The cards with these slugs that exist, with the bank slug and network matching needs. */
    async findCardsBySlugs(slugs: string[]) {
      return db
        .select({
          id: cardProducts.id,
          slug: cardProducts.slug,
          bankSlug: banks.slug,
          network: cardProducts.network,
        })
        .from(cardProducts)
        .innerJoin(banks, eq(cardProducts.bankId, banks.id))
        .where(inArray(cardProducts.slug, slugs));
    },

    /** One page of offers that pass the filter, ending soonest first. */
    async findOfferPage(filter: OfferFilter, page: { limit: number; offset: number }) {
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
            merchantSlug: merchants.slug,
            merchantNameKa: merchants.nameKa,
            merchantNameEn: merchants.nameEn,
            categorySlug: categories.slug,
          })
          .from(offers)
          .innerJoin(banks, eq(offers.bankId, banks.id))
          .innerJoin(merchants, eq(offers.merchantId, merchants.id))
          .innerJoin(categories, eq(merchants.categoryId, categories.id))
          .where(whereFor(filter))
          // Ending soonest first; offers with an unknown end last; slug breaks ties.
          .orderBy(sql`${offers.validTo} asc nulls last`, asc(offers.slug))
          .limit(page.limit)
          .offset(page.offset)
      );
    },

    /** How many offers pass the filter in total (the count behind the pages). */
    async countOffers(filter: OfferFilter): Promise<number> {
      const [row] = await db
        .select({ total: count() })
        .from(offers)
        .innerJoin(banks, eq(offers.bankId, banks.id))
        .where(whereFor(filter));
      return row?.total ?? 0;
    },

    /** The eligibility rules of just these offers (the current page), not of every offer. */
    async findEligibilityRows(offerIds: string[]) {
      return db
        .select({
          offerId: offerEligibility.offerId,
          ruleType: offerEligibility.ruleType,
          network: offerEligibility.network,
          cardProductSlug: cardProducts.slug,
        })
        .from(offerEligibility)
        .leftJoin(cardProducts, eq(offerEligibility.cardProductId, cardProducts.id))
        .where(inArray(offerEligibility.offerId, offerIds))
        .orderBy(
          asc(offerEligibility.ruleType),
          asc(cardProducts.slug),
          asc(offerEligibility.network),
        );
    },
  };
}

export type OffersRepository = ReturnType<typeof createOffersRepository>;
