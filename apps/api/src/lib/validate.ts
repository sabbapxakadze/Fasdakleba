import type { z } from "zod";
import { AppError } from "./app-error.js";

/**
 * Checks outside input (a query string, later a body) against a contract schema. On success
 * it returns the parsed, typed value. On failure it throws a 400 AppError whose `details`
 * name each bad field. The details hold Zod's messages only, never the values the caller
 * sent, so nothing a caller typed is echoed back.
 */
export function parseOrBadRequest<T extends z.ZodType>(
  schema: T,
  input: unknown,
): z.infer<T> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const details: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = issue.path.join(".") || "(request)";
    details[field] ??= issue.message;
  }
  throw AppError.badRequest("Some fields in the request are not valid.", details);
}
