import type { TFunction } from "i18next";

import type { ExpiryNote } from "../model/expiry";

/** The words for an "ending soon" note, in the current language. */
export function expiryText(t: TFunction, note: ExpiryNote): string {
  if (note.kind === "today") return t("offers.endsToday");
  if (note.kind === "tomorrow") return t("offers.endsTomorrow");
  return t("offers.daysLeft", { count: note.count });
}
