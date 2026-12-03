import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** True after hydration on the client, false during server rendering. */
export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
