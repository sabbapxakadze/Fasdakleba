import type { Offer } from "@fasdakleba/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  isFull,
  isSavedSlug,
  pruneExpired,
  refreshSaved,
  toggleSaved,
  type SavedOffer,
} from "../model/saved-offers";
import { loadSavedOffers, saveSavedOffers } from "./saved-offers-storage";

const KEY = ["saved-offers"] as const;

// Same pattern as useMyCards: the list lives in the TanStack Query cache, loaded once from the
// phone, so every screen that calls this hook sees the same list and updates together. The phone
// is the only place that changes it, so it never goes stale by itself.
export function useSavedOffers(today: string) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: KEY,
    queryFn: async () => pruneExpired(await loadSavedOffers(), today),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const read = () => queryClient.getQueryData<SavedOffer[]>(KEY) ?? [];

  // `scope` makes taps run one after another, so two quick taps cannot save out of order. The
  // screen updates at once; if writing fails, it goes back and `saveFailed` turns true.
  const toggle = useMutation<void, Error, Offer, { previous: SavedOffer[] }>({
    scope: { id: "saved-offers" },
    onMutate: (offer) => {
      const previous = read();
      queryClient.setQueryData(KEY, toggleSaved(previous, offer, new Date()));
      return { previous };
    },
    mutationFn: async () => saveSavedOffers(read()),
    onError: (_error, _offer, context) => {
      queryClient.setQueryData(KEY, context?.previous ?? []);
    },
  });

  // A newer copy from the server replaces the saved one. Quiet: no write when nothing changed.
  const refresh = useMutation<void, Error, Offer>({
    scope: { id: "saved-offers" },
    mutationFn: async (fresh) => {
      const current = read();
      const next = refreshSaved(current, fresh);
      if (next === current) return;
      queryClient.setQueryData(KEY, next);
      await saveSavedOffers(next);
    },
  });

  const list = query.data ?? [];
  return {
    saved: list,
    isLoaded: query.isSuccess,
    isSaved: (slug: string) => isSavedSlug(list, slug),
    /** The list is at its limit: a new offer cannot be saved until one is removed. */
    isFull: isFull(list),
    /** `onSaved` runs only after the change was written to the phone (not if it was undone). */
    toggle: (offer: Offer, onSaved?: () => void) =>
      toggle.mutate(offer, onSaved ? { onSuccess: onSaved } : undefined),
    refresh: (offer: Offer) => refresh.mutate(offer),
    saveFailed: toggle.isError,
    /** Closes the "could not save" state after the user has seen it. */
    clearSaveFailed: () => toggle.reset(),
  };
}
