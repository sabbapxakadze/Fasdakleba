import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { toggleCard } from "../model/my-cards";
import { loadMyCards, saveMyCards } from "./my-cards-storage";

const KEY = ["my-cards"] as const;

// The saved cards live in the TanStack Query cache, loaded once from the phone. Every screen
// that calls useMyCards() sees the same list and updates when it changes, with no extra state
// library. staleTime/gcTime Infinity: this data never goes out of date by itself, because the
// phone is the only place that changes it.
export function useMyCards() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: KEY,
    queryFn: loadMyCards,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const toggle = useMutation<void, Error, string, { previous: string[] }>({
    // `scope` makes taps run one after another, so two quick taps cannot save out of order.
    scope: { id: "my-cards" },
    // The screen updates at once (optimistic); if saving fails, it goes back and says so.
    onMutate: (slug: string) => {
      const previous = queryClient.getQueryData<string[]>(KEY) ?? [];
      queryClient.setQueryData(KEY, toggleCard(previous, slug));
      return { previous };
    },
    mutationFn: async () => {
      await saveMyCards(queryClient.getQueryData<string[]>(KEY) ?? []);
    },
    onError: (_error, _slug, context) => {
      queryClient.setQueryData(KEY, context?.previous ?? []);
    },
  });

  return {
    cards: query.data ?? [],
    isLoaded: query.isSuccess,
    toggle: (slug: string) => toggle.mutate(slug),
    saveFailed: toggle.isError,
  };
}
