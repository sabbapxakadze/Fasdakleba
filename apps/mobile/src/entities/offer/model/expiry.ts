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

/** An offer ending within this many days (counting today) is marked as ending soon. */
export const ENDING_SOON_DAYS = 7;

/** Whole days from `today` to `endsOn` (both YYYY-MM-DD). 0 means it ends today. */
export function daysLeft(endsOn: string, today: string): number {
  const toDay = (day: string) => {
    const [y, m, d] = day.split("-").map(Number);
    return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1) / 86_400_000;
  };
  return toDay(endsOn) - toDay(today);
}

/** True when the end date has passed. An unknown end date is never expired (it stays marked unknown). */
export function isExpired(endsOn: string | null, today: string): boolean {
  return endsOn !== null && endsOn < today;
}

export type ExpiryNote =
  { kind: "today" } | { kind: "tomorrow" } | { kind: "days"; count: number };

/**
 * The short "ending soon" note for an offer, or null when there is nothing to say: an unknown
 * end date (the card says so on its own line), an end date far away, or one that has passed.
 */
export function expiryNote(endsOn: string | null, today: string): ExpiryNote | null {
  if (endsOn === null || isExpired(endsOn, today)) return null;
  const left = daysLeft(endsOn, today);
  if (left === 0) return { kind: "today" };
  if (left === 1) return { kind: "tomorrow" };
  return left <= ENDING_SOON_DAYS ? { kind: "days", count: left } : null;
}
