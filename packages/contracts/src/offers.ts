import { z } from "zod";
import { cardNetworkSchema } from "./banks.js";
import { slugSchema } from "./categories.js";

/**
 * Only the benefit kinds we have a reason to believe exist. More (points, fixed amounts)
 * are added when real offers show what they look like, not guessed now.
 */
export const benefitTypeSchema = z.enum([
  "cashback_percent",
  "discount_percent",
  "other",
]);
export const offerChannelSchema = z.enum(["in_store", "online", "both", "unknown"]);

/** The three ways an offer says which cards it is for. */
export const eligibilityTypeSchema = z.enum(["card_product", "bank_cards", "network"]);

export type BenefitType = z.infer<typeof benefitTypeSchema>;
export type OfferChannel = z.infer<typeof offerChannelSchema>;

export const eligibilitySchema = z.discriminatedUnion("type", [
  // One specific card product.
  z.object({ type: z.literal("card_product"), cardProductSlug: z.string().min(1) }),
  // Every card of the offer's own bank.
  z.object({ type: z.literal("bank_cards") }),
  // Every card of that network issued by the offer's own bank (for example its Visa cards).
  z.object({ type: z.literal("network"), network: cardNetworkSchema }),
]);

/** A calendar date, YYYY-MM-DD, with no time and no time zone (Tbilisi days, see ADR 0004). */
const calendarDateSchema = z.iso.date();

export const offerSchema = z.object({
  slug: z.string().min(1),
  titleKa: z.string().min(1),
  // Optional: a source may be Georgian only. The app falls back to Georgian.
  titleEn: z.string().min(1).nullable(),
  conditionsKa: z.string().min(1).nullable(),
  conditionsEn: z.string().min(1).nullable(),
  bank: z.object({
    slug: z.string().min(1),
    nameKa: z.string().min(1),
    nameEn: z.string().min(1),
  }),
  merchant: z.object({
    slug: z.string().min(1),
    nameKa: z.string().min(1),
    nameEn: z.string().min(1),
    categorySlug: z.string().min(1),
  }),
  benefitType: benefitTypeSchema,
  // A percent (0 to 100) for the percent types, null for "other".
  benefitValue: z.number().positive().max(100).nullable(),
  maxBenefitGel: z.number().positive().nullable(),
  minSpendGel: z.number().nonnegative().nullable(),
  channel: offerChannelSchema,
  startsOn: calendarDateSchema.nullable(),
  // null means the end date is unknown. The app must say so; it must not imply "forever".
  endsOn: calendarDateSchema.nullable(),
  sourceUrl: z.url(),
  lastVerifiedAt: z.iso.datetime(),
  eligibility: z.array(eligibilitySchema),
  // The slugs of the cards the caller sent that this offer applies to. Empty when the caller
  // sent no `cards` (an empty list then means "not filtered", not "no match").
  matchedCards: z.array(z.string().min(1)),
  isSample: z.boolean(),
});

export const offersResponseSchema = z.object({
  offers: z.array(offerSchema),
  // How many offers match in total, before paging, so the app knows how many pages exist.
  total: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
  // Card slugs the caller sent that do not exist (for example a saved card that was removed).
  // They are ignored for matching and reported here instead of failing the whole request.
  unknownCards: z.array(z.string().min(1)),
});

/**
 * What `cards` is used for. "mine" (the default) returns only the offers that apply to the
 * cards. "all" returns every current offer and still fills `matchedCards`, so an app can show
 * everything and mark the offers that fit the user's cards.
 */
export const offersScopeSchema = z.enum(["mine", "all"]);
export type OffersScope = z.infer<typeof offersScopeSchema>;

export const MAX_CARDS_PER_REQUEST = 50;
/** Longest search text accepted. A shop or offer name is short; a long text is never a real search. */
export const MAX_SEARCH_LENGTH = 60;
export const DEFAULT_PAGE_SIZE = 50;
export const MAX_PAGE_SIZE = 100;

const wholeNumber = (min: number, max: number) =>
  z
    .string()
    .regex(/^\d+$/, "Must be a whole number.")
    .transform(Number)
    .pipe(z.number().min(min).max(max));

/** `cards` in a query string: a comma-separated list of card product slugs, each listed once. */
const cardsParamSchema = z
  .string()
  .transform((value) => value.split(","))
  .pipe(
    z
      .array(slugSchema)
      .min(1)
      .max(MAX_CARDS_PER_REQUEST)
      .refine(
        (slugs) => new Set(slugs).size === slugs.length,
        "List each card only once.",
      ),
  );

/** A parsed offers query: defaults filled in; `q` and `category` stay optional. */
export interface OffersQueryResolved {
  cards: string[] | undefined;
  q?: string | undefined;
  category?: string | undefined;
  scope: OffersScope;
  limit: number;
  offset: number;
}

/**
 * The query string of GET /api/v1/offers. `cards` is a comma-separated list of card product
 * slugs, for example `?cards=sample-bank-1-sample-basic,sample-bank-2-sample-gold`.
 * Unknown parameters are ignored. Defaults are filled in, so the service always gets
 * concrete numbers.
 */
export const offersQuerySchema = z
  .object({
    cards: cardsParamSchema.optional(),
    scope: offersScopeSchema.optional(),
    // Search text: matched (any letter case) against the merchant, the offer title and the
    // category name, in Georgian and English. Trimmed; empty or too long is a 400.
    q: z.string().trim().min(1).max(MAX_SEARCH_LENGTH).optional(),
    // A category slug from GET /categories.
    category: slugSchema.optional(),
    limit: wholeNumber(1, MAX_PAGE_SIZE).optional(),
    offset: wholeNumber(0, 1_000_000).optional(),
  })
  .transform((query): OffersQueryResolved => ({
    cards: query.cards,
    q: query.q,
    category: query.category,
    scope: query.scope ?? ("mine" as const),
    limit: query.limit ?? DEFAULT_PAGE_SIZE,
    offset: query.offset ?? 0,
  }));

/** The path of GET /api/v1/offers/:slug. A slug is checked before it goes near the database. */
export const offerParamsSchema = z.object({ slug: slugSchema });

/** The query string of GET /api/v1/offers/:slug. `cards` only fills `matchedCards`. */
export const offerDetailQuerySchema = z
  .object({ cards: cardsParamSchema.optional() })
  .transform((query) => ({ cards: query.cards }));

/** One current offer. An expired or unknown offer is a 404 error, never an empty answer. */
export const offerResponseSchema = z.object({ offer: offerSchema });

export type Eligibility = z.infer<typeof eligibilitySchema>;
export type Offer = z.infer<typeof offerSchema>;
export type OffersResponse = z.infer<typeof offersResponseSchema>;
export type OffersQuery = z.infer<typeof offersQuerySchema>;
export type OfferDetailQuery = z.infer<typeof offerDetailQuerySchema>;
export type OfferResponse = z.infer<typeof offerResponseSchema>;
