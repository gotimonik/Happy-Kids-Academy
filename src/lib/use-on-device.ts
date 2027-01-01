"use client";

import { useSyncExternalStore } from "react";

const noSubscription = () => () => {};

/**
 * Reads something only the child's own device knows, like the date or time.
 * Pages are built ahead of time, so `before` is used until the app is running.
 */
export function useOnDevice<T extends string | number | boolean | null>(read: () => T, before: T): T {
  return useSyncExternalStore(noSubscription, read, () => before);
}
