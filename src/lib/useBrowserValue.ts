import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// Reads something only the browser knows (URL, time zone). The server and the first render get
// serverValue, so the HTML matches. read must return a string, number or boolean.
export function useBrowserValue<T extends string | number | boolean>(read: () => T, serverValue: T): T {
  return useSyncExternalStore(subscribe, read, () => serverValue);
}
