import type { TFunction } from "i18next";

import { describeError } from "./api-error";

/** The plain-language sentence for an error, in the current language. */
export function errorText(t: TFunction, error: unknown): string {
  const text = describeError(error);
  return text.key === "errors.http" ? t(text.key, { status: text.status }) : t(text.key);
}
