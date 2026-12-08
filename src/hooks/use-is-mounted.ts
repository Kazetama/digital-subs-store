"use client";

import * as React from "react";

const emptySubscribe = () => () => {};

/**
 * Returns true on the client after hydration and false during SSR,
 * avoiding cascading renders from setState inside useEffect.
 */
export function useIsMounted(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
