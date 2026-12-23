import { useQuery, useQueryClient } from "@tanstack/react-query";

import { needsWelcome } from "../model/first-run";
import { loadCardsAsked, saveCardsAsked } from "./my-cards-storage";
import { useMyCards } from "./use-my-cards";

const KEY = ["cards-asked"] as const;

// First-run state: should the welcome screen show? Same pattern as useMyCards: read once from
// the phone, kept in the query cache.
export function useFirstRun() {
  const queryClient = useQueryClient();
  const mine = useMyCards();
  const asked = useQuery({
    queryKey: KEY,
    queryFn: loadCardsAsked,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  return {
    isLoaded: mine.isLoaded && asked.isSuccess,
    needsWelcome: needsWelcome({
      cardsLoaded: mine.isLoaded,
      askedLoaded: asked.isSuccess,
      asked: asked.data ?? false,
      cards: mine.cards,
    }),
    /** Chose cards or skipped: do not ask again. The app moves on even if saving fails. */
    finish: async () => {
      queryClient.setQueryData(KEY, true);
      try {
        await saveCardsAsked();
      } catch {
        // Not saved: the welcome screen may show once more after a restart. Not worth blocking.
      }
    },
  };
}
