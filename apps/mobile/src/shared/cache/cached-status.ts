export type CachedStatus =
  | "loading" // nothing to show yet
  | "fresh" // from the server, just now
  | "updating" // from the phone's saved copy while the server is being asked
  | "offline" // the server could not be reached; showing an older list
  | "error"; // the server could not be reached and there is nothing saved

/**
 * Which list to show, and with which notice (ADR 0005, cache first).
 * - Data from the server wins. If a later try fails, that data stays on screen but is "offline"
 *   (the screen then shows when it was fetched).
 * - Otherwise the saved copy is shown, "updating" while the server is asked, "offline" once the
 *   server could not be reached.
 * - With neither: "error" only when the server failed AND the saved copy has finished loading
 *   (it may still be on its way, and a saved list beats an error); otherwise "loading".
 */
export function decideStatus(input: {
  hasLive: boolean;
  liveFailed: boolean;
  hasSaved: boolean;
  savedPending: boolean;
}): CachedStatus {
  if (input.hasLive) return input.liveFailed ? "offline" : "fresh";
  if (input.hasSaved) return input.liveFailed ? "offline" : "updating";
  if (input.liveFailed && !input.savedPending) return "error";
  return "loading";
}
