import {
  cardNetworkSchema,
  type Eligibility,
  type Offer,
  type OfferDetailQuery,
  type OfferResponse,
  type OffersQuery,
  type OffersResponse,
} from "@fasdakleba/contracts";
import { AppError } from "../../lib/app-error.js";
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

type OfferRow = Awaited<ReturnType<OffersRepository["findOfferPage"]>>[number];

/**
 * @param clock returns "now". It is passed in so tests can pick the moment; production
 *   passes `() => new Date()`.
 */
export function createOffersService(repository: OffersRepository, clock: () => Date) {
  /** Turns database rows into offers: fetches the rules of just these offers and shapes each one.
   *  The list and the single-offer call both use it, so the two always say the same thing. */
  async function toOffers(
    rows: OfferRow[],
    cards: SelectedCard[] | undefined,
  ): Promise<Offer[]> {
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

    return rows.map((row) => {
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
  }

  /**
   * Resolves the caller's cards, in the order they were given. Unknown slugs are reported, not
   * fatal: one stale saved card must not block everything else.
   */
  async function resolveCards(slugs: string[]) {
    const found = await repository.findCardsBySlugs(slugs);
    const bySlug = new Map(found.map((card) => [card.slug, card]));
    const unknownCards = slugs.filter((slug) => !bySlug.has(slug));
    const cards = slugs.flatMap((slug) => {
      const card = bySlug.get(slug);
      return card ? [{ ...card, network: cardNetworkSchema.parse(card.network) }] : [];
    });
    return { cards, unknownCards };
  }

  return {
    /**
     * One page of the offers that may be shown today, optionally only those that apply to the
     * caller's cards. The database picks the page (see offer-conditions.ts); this function
     * resolves the cards, fetches the page's rules, and shapes the answer.
     */
    async listOffers(query: OffersQuery): Promise<OffersResponse> {
      const { limit, offset } = query;
      const today = todayInTbilisi(clock());

      let cards: (SelectedCard & { id: string })[] | undefined;
      let unknownCards: string[] = [];
      if (query.cards) {
        ({ cards, unknownCards } = await resolveCards(query.cards));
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
        search: query.q,
        categorySlug: query.category,
      };
      const [rows, total] = await Promise.all([
        repository.findOfferPage(filter, { limit, offset }),
        repository.countOffers(filter),
      ]);

      const offers = await toOffers(rows, cards);

      return { offers, total, limit, offset, unknownCards };
    },

    /**
     * One offer by slug, only if it may be shown today. `cards` (optional) only fills
     * `matchedCards`. Anything that may not be shown, or does not exist, is the same 404, so
     * the answer never says which of the two it was.
     */
    async getOffer(slug: string, query: OfferDetailQuery): Promise<OfferResponse> {
      const row = await repository.findOfferBySlug(slug, todayInTbilisi(clock()));
      if (!row) throw AppError.notFound("Offer not found.");
      const cards = query.cards ? (await resolveCards(query.cards)).cards : undefined;
      const [offer] = await toOffers([row], cards);
      if (!offer) throw AppError.notFound("Offer not found.");
      return { offer };
    },
  };
}

export type OffersService = ReturnType<typeof createOffersService>;
