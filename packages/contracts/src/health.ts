import { z } from "zod";

/**
 * Response shape for GET /api/health.
 *
 * The smallest possible proof that one Zod schema can be the source of truth on both
 * sides: the API validates its own response against it, and the mobile app infers its
 * TypeScript type from the same definition. Neither side hand-writes a duplicate type.
 * See docs/adr/0002-backend-api-and-postgres.md.
 */
export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("fasdakleba-api"),
  timestamp: z.iso.datetime(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
