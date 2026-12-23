// What went wrong when calling the API, as a small fixed set, so the screen can show a plain
// translated sentence instead of raw text such as "Fetch request has been cancelled".
export type ApiErrorKind = "timeout" | "network" | "http";

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    readonly status?: number,
  ) {
    super(kind === "http" ? `API answered HTTP ${status}` : `API ${kind}`);
    this.name = "ApiError";
  }
}

export type ErrorText =
  | { key: "errors.timeout" | "errors.network" | "errors.invalid" | "errors.unknown" }
  | { key: "errors.http"; status: number };

/** Picks the translation key for any error. The words live in the locale files. */
export function describeError(error: unknown): ErrorText {
  if (error instanceof ApiError) {
    if (error.kind === "timeout") return { key: "errors.timeout" };
    if (error.kind === "network") return { key: "errors.network" };
    return { key: "errors.http", status: error.status ?? 0 };
  }
  // A Zod parse failure means the server answered with data that breaks the contract.
  if (error instanceof Error && error.name === "ZodError")
    return { key: "errors.invalid" };
  return { key: "errors.unknown" };
}
