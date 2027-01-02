import { useSyncExternalStore } from 'react';

/** Answers false in the HTML of the server, until React has taken it over. */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    (): boolean => true,
    (): boolean => false,
  );
}

function subscribeToNothing(): () => void {
  return (): void => {};
}
