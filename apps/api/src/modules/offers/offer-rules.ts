/**
 * Date helpers for offers. Pure functions: no database, no clock of their own, nothing read
 * from the environment, so they are easy to test. The rules that use these dates (an offer is
 * current when it has started and not ended) are SQL conditions in offer-conditions.ts.
 *
 * Dates are calendar dates written YYYY-MM-DD.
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
