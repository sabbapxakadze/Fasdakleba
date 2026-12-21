/**
 * The rules that decide which offers may be shown. Pure functions: no database, no clock of
 * their own, nothing read from the environment. That is what makes them easy to test, and
 * every rule here has a test that fails if the rule is broken.
 *
 * Dates are calendar dates written YYYY-MM-DD. Comparing two such strings alphabetically
 * gives the same answer as comparing the dates, which keeps the rules simple.
 */

/** Georgia's time zone (UTC+4, no daylight saving). "Today" for an offer is the Tbilisi day. */
const TBILISI_TIME_ZONE = "Asia/Tbilisi";

const tbilisiDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: TBILISI_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * The calendar date in Tbilisi at the moment `now`. Not the UTC date: at 20:00 UTC it is
 * already midnight in Tbilisi, and an offer that ended "yesterday" must be gone by then.
 * The "en-CA" locale is used only because it prints dates as YYYY-MM-DD.
 */
export function todayInTbilisi(now: Date): string {
  return tbilisiDate.format(now);
}

/** A calendar date plus (or minus) a number of days, as YYYY-MM-DD. */
export function addDays(isoDate: string, days: number): string {
  const moment = new Date(`${isoDate}T00:00:00Z`);
  moment.setUTCDate(moment.getUTCDate() + days);
  return moment.toISOString().slice(0, 10);
}

export type OfferStatus = "upcoming" | "active" | "expired";

/**
 * Where an offer is in its life, on the day `today`.
 * - The end date is the LAST day the offer works: on that day it is still active.
 * - A missing start date means "already started"; a missing end date means "end unknown",
 *   which is still active (the offer is shown with its end marked as unknown).
 */
export function getOfferStatus(
  dates: { startsOn: string | null; endsOn: string | null },
  today: string,
): OfferStatus {
  if (dates.endsOn !== null && dates.endsOn < today) return "expired";
  if (dates.startsOn !== null && dates.startsOn > today) return "upcoming";
  return "active";
}

/**
 * ADR 0003: a bank's real offers are published only when that bank has granted permission.
 * Obviously fake sample offers are always allowed (they are labelled as samples).
 */
export function isPublishable(
  offer: { isSample: boolean },
  bank: { dataPermission: string },
): boolean {
  return offer.isSample || bank.dataPermission === "granted";
}
