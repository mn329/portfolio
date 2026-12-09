import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** サーバーでは `server`、ブラウザでは `get()` の値を返す（effect 内の setState を避けるため） */
export function useClientValue<T>(get: () => T, server: T): T {
  return useSyncExternalStore(subscribe, get, () => server);
}
