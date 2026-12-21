import { z } from "zod";
import { cardNetworkSchema } from "./banks.js";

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
  isSample: z.boolean(),
});

export const offersResponseSchema = z.object({
  offers: z.array(offerSchema),
});

export type Eligibility = z.infer<typeof eligibilitySchema>;
export type Offer = z.infer<typeof offerSchema>;
export type OffersResponse = z.infer<typeof offersResponseSchema>;
