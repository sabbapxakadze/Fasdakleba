import { offerSchema, type Offer } from "@fasdakleba/contracts";
import { z } from "zod";

// The offers the user saved, kept on the phone only. Each entry is a COPY of the public offer
// (so the Saved tab works offline) plus the moment it was saved. Nothing about the person is
// stored. Everything here is a pure function, so it is tested without a phone.

const STORAGE_VERSION = 1;

/** The most offers that can be saved. A copy is a few hundred bytes, so this is about size and
 *  sanity (a list nobody could scroll through), not a technical limit. */
export const MAX_SAVED_OFFERS = 100;

export type SavedOffer = { offer: Offer; savedAt: string };

const savedOfferSchema = z.object({ offer: offerSchema, savedAt: z.iso.datetime() });

/**
 * What is kept of an offer. `matchedCards` depends on the cards the user had when the offer was
 * fetched, and would go stale when they change them, so it is not stored (an empty list means
 * "not filtered", see the contract). The Saved tab does not show "for your card" lines.
 */
export function snapshotOf(offer: Offer): Offer {
  return { ...offer, matchedCards: [] };
}

function uniqueBySlug(list: readonly SavedOffer[]): SavedOffer[] {
  const seen = new Set<string>();
  return list.filter((entry) => {
    if (seen.has(entry.offer.slug)) return false;
    seen.add(entry.offer.slug);
    return true;
  });
}

/**
 * Reads what was saved. Anything unexpected (nothing saved, broken JSON, an old format, an entry
 * that no longer passes the offer contract) is ignored instead of crashing the app, and one bad
 * entry does not throw away the good ones (ADR 0005: saved data is checked on read).
 */
export function parseSavedOffers(raw: string | null): SavedOffer[] {
  if (raw === null) return [];
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return [];
  }
  if (typeof json !== "object" || json === null) return [];
  const { version, offers } = json as { version?: unknown; offers?: unknown };
  if (version !== STORAGE_VERSION || !Array.isArray(offers)) return [];
  const valid = offers.flatMap((entry) => {
    const parsed = savedOfferSchema.safeParse(entry);
    return parsed.success ? [parsed.data] : [];
  });
  return uniqueBySlug(valid).slice(0, MAX_SAVED_OFFERS);
}

export function serializeSavedOffers(list: readonly SavedOffer[]): string {
  return JSON.stringify({
    version: STORAGE_VERSION,
    offers: uniqueBySlug(list).slice(0, MAX_SAVED_OFFERS),
  });
}

export function isSavedSlug(list: readonly SavedOffer[], slug: string): boolean {
  return list.some((entry) => entry.offer.slug === slug);
}

export function isFull(list: readonly SavedOffer[]): boolean {
  return list.length >= MAX_SAVED_OFFERS;
}

/** Saves the offer if it is not saved, removes it if it is. A full list refuses a new one. */
export function toggleSaved(
  list: readonly SavedOffer[],
  offer: Offer,
  now: Date,
): SavedOffer[] {
  if (isSavedSlug(list, offer.slug)) {
    return list.filter((entry) => entry.offer.slug !== offer.slug);
  }
  if (isFull(list)) return [...list];
  return [{ offer: snapshotOf(offer), savedAt: now.toISOString() }, ...list];
}

/**
 * Replaces the saved copy of an offer with a newer one from the server, keeping the time it was
 * saved. Returns the same list object when the offer is not saved or nothing changed, so callers
 * can skip a pointless write.
 */
export function refreshSaved(
  list: readonly SavedOffer[],
  fresh: Offer,
): readonly SavedOffer[] {
  const snapshot = snapshotOf(fresh);
  let changed = false;
  const next = list.map((entry) => {
    if (entry.offer.slug !== snapshot.slug) return entry;
    if (JSON.stringify(entry.offer) === JSON.stringify(snapshot)) return entry;
    changed = true;
    return { ...entry, offer: snapshot };
  });
  return changed ? next : list;
}

/**
 * The offers to show on `today` (a Tbilisi date, YYYY-MM-DD): the ones that have not ended
 * (an offer ending today is kept, like on the server; an unknown end date is kept and the card
 * says so), soonest ending first, unknown end dates last, ties by slug.
 */
export function visibleSaved(list: readonly SavedOffer[], today: string): SavedOffer[] {
  return list
    .filter((entry) => entry.offer.endsOn === null || entry.offer.endsOn >= today)
    .sort((a, b) => {
      const ea = a.offer.endsOn;
      const eb = b.offer.endsOn;
      if (ea !== eb) {
        if (ea === null) return 1;
        if (eb === null) return -1;
        return ea < eb ? -1 : 1;
      }
      return a.offer.slug < b.offer.slug ? -1 : a.offer.slug > b.offer.slug ? 1 : 0;
    });
}

/** Removes the saved offers that have ended, so storage does not keep them for ever. */
export function pruneExpired(list: readonly SavedOffer[], today: string): SavedOffer[] {
  return list.filter(
    (entry) => entry.offer.endsOn === null || entry.offer.endsOn >= today,
  );
}
