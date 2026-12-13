import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/**
 * False on the server and during hydration, true afterwards. Text that depends on something only
 * the browser knows (a motion preference, say) must wait for this, or the first client render
 * disagrees with the server's HTML and React throws the page away.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
