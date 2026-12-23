/** What was saved for "the user has been asked about their cards". Only "1" counts. */
export function parseAsked(raw: string | null): boolean {
  return raw === "1";
}

/**
 * Show the welcome screen only when everything is loaded, the user was never asked, and no
 * card is saved. An existing user who already has cards (or who skipped) is never asked again.
 */
export function needsWelcome(state: {
  cardsLoaded: boolean;
  askedLoaded: boolean;
  asked: boolean;
  cards: readonly string[];
}): boolean {
  return (
    state.cardsLoaded && state.askedLoaded && !state.asked && state.cards.length === 0
  );
}
