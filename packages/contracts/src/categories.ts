import { z } from "zod";

/**
 * A slug is the stable public id of a thing (see ADR 0004): lowercase words joined by hyphens.
 * Used wherever a slug comes in from outside, for example a query parameter.
 */
export const slugSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    "Must be lowercase letters and digits joined by hyphens.",
  );

export const categorySchema = z.object({
  slug: z.string().min(1),
  nameKa: z.string().min(1),
  nameEn: z.string().min(1),
});

export const categoriesResponseSchema = z.object({
  categories: z.array(categorySchema),
});

export type Category = z.infer<typeof categorySchema>;
export type CategoriesResponse = z.infer<typeof categoriesResponseSchema>;
