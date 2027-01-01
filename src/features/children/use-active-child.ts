"use client";

import { activeChildId } from "@/lib/children/child-storage";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useChildrenStore, type Child } from "@/store/children-store";

/** The child who's playing, or `null` until saved data has loaded. */
export function useActiveChild(): Child | null {
  const hydrated = useStoreHydrated(useChildrenStore);
  const children = useChildrenStore((state) => state.children);
  if (!hydrated) return null;
  return children.find((child) => child.id === activeChildId()) ?? children[0] ?? null;
}
