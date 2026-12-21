import { z } from "zod";

/**
 * The body of every error response from the API. One shape, so the mobile app never has
 * to guess what an error looks like. `code` is machine-readable (the app can react to it),
 * `message` is safe to show to a person, `requestId` ties a bug report to the server logs,
 * and `details` carries field-level problems for bad input.
 */
export const apiErrorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    requestId: z.string(),
    details: z.record(z.string(), z.string()).optional(),
  }),
});

export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;
