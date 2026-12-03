import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** window.location.origin on the client, '' during server rendering. */
export const useOrigin = () =>
  useSyncExternalStore(subscribe, () => window.location.origin, () => '');
