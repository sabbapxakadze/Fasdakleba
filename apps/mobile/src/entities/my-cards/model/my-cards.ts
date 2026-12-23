import { MAX_CARDS_PER_REQUEST, slugSchema, type Bank } from "@fasdakleba/contracts";

// The user's cards, as a list of card product slugs (for example "sample-bank-1-sample-basic").
// ONLY slugs are stored: never a card number, a name, or anything that identifies a person.
// The list never leaves the phone except as the ?cards= filter of the offers request.
//
// Everything here is a pure function, so it is tested without a phone.

const STORAGE_VERSION = 1;

function unique(slugs: readonly string[]): string[] {
  return [...new Set(slugs)];
}

/**
 * Reads what was saved. Anything unexpected (nothing saved, broken JSON, an old format, a
 * value that is not a slug) is ignored instead of crashing the app. One bad entry does not
 * throw away the good ones. The list is capped at what the API accepts per request.
 */
export function parseStoredCards(raw: string | null): string[] {
  if (raw === null) return [];
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return [];
  }
  if (typeof json !== "object" || json === null) return [];
  const { version, cards } = json as { version?: unknown; cards?: unknown };
  if (version !== STORAGE_VERSION || !Array.isArray(cards)) return [];
  const valid = cards.filter(
    (card): card is string => slugSchema.safeParse(card).success,
  );
  return unique(valid).slice(0, MAX_CARDS_PER_REQUEST);
}

export function serializeCards(cards: readonly string[]): string {
  return JSON.stringify({
    version: STORAGE_VERSION,
    cards: unique(cards).slice(0, MAX_CARDS_PER_REQUEST),
  });
}

/** Adds the card if it is not chosen, removes it if it is. Never goes over the API's limit. */
export function toggleCard(current: readonly string[], slug: string): string[] {
  if (current.includes(slug)) return current.filter((card) => card !== slug);
  if (current.length >= MAX_CARDS_PER_REQUEST) return [...current];
  return [...current, slug];
}

/**
 * Drops saved cards that no bank offers any more (a card removed from the data). Without this
 * the app would keep asking the API about a card that does not exist.
 */
export function keepKnownCards(
  cards: readonly string[],
  banks: readonly Bank[],
): string[] {
  const known = new Set(
    banks.flatMap((bank) => bank.cardProducts.map((card) => card.slug)),
  );
  return cards.filter((card) => known.has(card));
}
