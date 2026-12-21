import { z } from "zod";
import { slugSchema } from "./categories.js";

/**
 * A merchant is a shop or brand an offer is for (ADR 0004). There is no logo field on
 * purpose: whether logos may be shown is an open legal question, so the app shows a text
 * tile for now.
 */
export const merchantSchema = z.object({
  slug: z.string().min(1),
  nameKa: z.string().min(1),
  nameEn: z.string().min(1),
  categorySlug: z.string().min(1),
  websiteUrl: z.url().nullable(),
  isSample: z.boolean(),
});

export const merchantsResponseSchema = z.object({
  merchants: z.array(merchantSchema),
});

/** The query string of GET /api/v1/merchants. Unknown parameters are ignored. */
export const merchantsQuerySchema = z.object({
  category: slugSchema.optional(),
});

export type Merchant = z.infer<typeof merchantSchema>;
export type MerchantsResponse = z.infer<typeof merchantsResponseSchema>;
export type MerchantsQuery = z.infer<typeof merchantsQuerySchema>;
