import {
  cardNetworkSchema,
  type Eligibility,
  type Offer,
  type OffersQuery,
  type OffersResponse,
} from "@fasdakleba/contracts";
import { matchingCardSlugs, type SelectedCard } from "./offer-matching.js";
import { todayInTbilisi } from "./offer-rules.js";
import type { OffersRepository } from "./offers.repository.js";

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
    /**
     * One page of the offers that may be shown today, optionally only those that apply to the
     * caller's cards. The database picks the page (see offer-conditions.ts); this function
     * resolves the cards, fetches the page's rules, and shapes the answer.
     */
    async listOffers(query: OffersQuery): Promise<OffersResponse> {
      const { limit, offset } = query;
      const today = todayInTbilisi(clock());

      // Resolve the caller's cards, in the order they were given. Unknown slugs are reported,
      // not fatal: one stale saved card must not block everything else.
      let cards: (SelectedCard & { id: string })[] | undefined;
      let unknownCards: string[] = [];
      if (query.cards) {
        const found = await repository.findCardsBySlugs(query.cards);
        const bySlug = new Map(found.map((card) => [card.slug, card]));
        unknownCards = query.cards.filter((slug) => !bySlug.has(slug));
        cards = query.cards.flatMap((slug) => {
          const card = bySlug.get(slug);
          return card
            ? [{ ...card, network: cardNetworkSchema.parse(card.network) }]
            : [];
        });
        // Asking only for offers of cards that do not exist matches nothing: no point querying.
        // (With scope "all" the caller still wants every offer, so the query goes on.)
        if (cards.length === 0 && query.scope !== "all")
          return { offers: [], total: 0, limit, offset, unknownCards };
      }

      // scope "all" does not filter by card: every current offer comes back, and the cards are
      // only used below to say which offers match.
      const filter = {
        today,
        cardIds: query.scope !== "all" ? cards?.map((card) => card.id) : undefined,
      };
      const [rows, total] = await Promise.all([
        repository.findOfferPage(filter, { limit, offset }),
        repository.countOffers(filter),
      ]);

      const eligibilityRows =
        rows.length > 0
          ? await repository.findEligibilityRows(rows.map((row) => row.id))
          : [];
      const rulesByOffer = new Map<string, Eligibility[]>();
      for (const row of eligibilityRows) {
        const list = rulesByOffer.get(row.offerId) ?? [];
        list.push(toEligibility(row));
        rulesByOffer.set(row.offerId, list);
      }

      const offers: Offer[] = rows.map((row) => {
        const eligibility = rulesByOffer.get(row.id) ?? [];
        // Fields are listed one by one so a column added later never reaches the client by accident.
        return {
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
          eligibility,
          matchedCards: cards ? matchingCardSlugs(eligibility, row.bankSlug, cards) : [],
          isSample: row.isSample,
        };
      });

      return { offers, total, limit, offset, unknownCards };
    },
  };
}

export type OffersService = ReturnType<typeof createOffersService>;
