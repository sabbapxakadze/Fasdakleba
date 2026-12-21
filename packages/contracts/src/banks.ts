import { z } from "zod";

/**
 * The allowed values live here, once. The API database builds its CHECK constraints from
 * these same lists, so the app, the API and the database cannot drift apart.
 */
export const cardNetworkSchema = z.enum(["visa", "mastercard", "other"]);
export const cardKindSchema = z.enum(["debit", "credit"]);

export type CardNetwork = z.infer<typeof cardNetworkSchema>;
export type CardKind = z.infer<typeof cardKindSchema>;

export const cardProductSchema = z.object({
  // The slug is the public id. The app stores the user's chosen slugs on the device.
  slug: z.string().min(1),
  nameKa: z.string().min(1),
  nameEn: z.string().min(1),
  network: cardNetworkSchema,
  kind: cardKindSchema,
  // 1 is the most basic card of that bank, higher is more premium. For sorting only.
  tierRank: z.number().int().min(1),
  // True for fake development data, so the UI can label it.
  isSample: z.boolean(),
});

export const bankSchema = z.object({
  slug: z.string().min(1),
  nameKa: z.string().min(1),
  nameEn: z.string().min(1),
  isSample: z.boolean(),
  cardProducts: z.array(cardProductSchema),
});

export const banksResponseSchema = z.object({
  banks: z.array(bankSchema),
});

export type CardProduct = z.infer<typeof cardProductSchema>;
export type Bank = z.infer<typeof bankSchema>;
export type BanksResponse = z.infer<typeof banksResponseSchema>;
