import type { CardNetwork, Eligibility } from "@fasdakleba/contracts";

/** A card the caller has, with what matching needs to know about it. */
export interface SelectedCard {
  slug: string;
  bankSlug: string;
  network: CardNetwork;
}

/**
 * Which of the caller's cards an offer applies to, in the order the cards were given.
 * This is the plain-code version of the rule: the page's offers use it to fill
 * `matchedCards`. The database does the same job in SQL (matchesAnyCard in
 * offer-conditions.ts) to pick the page in the first place; a test proves the two agree.
 *
 * - card_product: that exact card.
 * - bank_cards:   any card of the offer's own bank.
 * - network:      a card of the offer's own bank with that network. A Visa card of ANOTHER
 *                 bank does not match, because the rule means "this bank's Visa cards".
 * An offer with no rules matches no card.
 */
export function matchingCardSlugs(
  rules: Eligibility[],
  offerBankSlug: string,
  cards: SelectedCard[],
): string[] {
  const matched: string[] = [];
  for (const card of cards) {
    const applies = rules.some((rule) => {
      switch (rule.type) {
        case "card_product":
          return rule.cardProductSlug === card.slug;
        case "bank_cards":
          return card.bankSlug === offerBankSlug;
        case "network":
          return card.bankSlug === offerBankSlug && card.network === rule.network;
      }
    });
    if (applies) matched.push(card.slug);
  }
  return matched;
}
