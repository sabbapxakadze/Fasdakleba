import type { OffersResponse } from "@fasdakleba/contracts";

/**
 * The calendar date in Tbilisi at the moment `now`, as YYYY-MM-DD. Georgia is UTC+4 all year
 * (no daylight saving since 2005), so a fixed shift is exact and does not depend on the phone's
 * time zone data. A test checks it against Intl for many moments. The server uses the same day.
 */
export function todayInTbilisi(now: Date): string {
  return new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * Removes the offers whose end date has passed (ADR 0003: an expired offer is never shown as
 * current; ADR 0005: a saved list is checked again on the phone). An offer ending today is kept,
 * like on the server. An unknown end date is kept and stays marked as unknown by the card.
 * `total` goes down by the number removed, so "showing X of Y" stays honest.
 */
export function dropExpired(response: OffersResponse, today: string): OffersResponse {
  const offers = response.offers.filter(
    (offer) => offer.endsOn === null || offer.endsOn >= today,
  );
  const removed = response.offers.length - offers.length;
  return removed === 0
    ? response
    : { ...response, offers, total: Math.max(offers.length, response.total - removed) };
}
