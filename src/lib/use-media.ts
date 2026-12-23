"use client";

import { useCallback, useSyncExternalStore } from "react";

export const REDUCED = "(prefers-reduced-motion: reduce)";
export const PHONE = "(max-width: 760px)";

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
