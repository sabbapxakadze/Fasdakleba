import { useEffect, useState } from "react";

/**
 * The value, but only after it has stopped changing for `delayMs`. A search box uses it so the
 * app asks the server once when typing pauses, not on every key. The timer is cleared on every
 * change and on unmount, so no stale update arrives after the screen is gone. (It delays the
 * request, never the typing: the field itself always shows what was typed.)
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}
