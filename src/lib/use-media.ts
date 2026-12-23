"use client";

import { useCallback, useSyncExternalStore } from "react";

export const REDUCED = "(prefers-reduced-motion: reduce)";
export const PHONE = "(max-width: 760px)";

/** A small tick under the thumb where the phone supports it. Browsers refuse it before the first tap. */
export const tick = () => void (navigator.userActivation?.hasBeenActive && navigator.vibrate?.(6));

/** False on the server and during hydration, then live. */
export function useMedia(query: string) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
