"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { markBackNavigation } from "./scroll-memory";
import { backTarget } from "./trail";

/** Goes back one step. Returns `false` when there's nowhere to go (already on Home). */
export function useGoBack(): () => boolean {
  const router = useRouter();
  return useCallback(() => {
    const target = backTarget();
    if (target === null) return false;
    markBackNavigation();
    // `replace`, so history doesn't grow with every Back press.
    router.replace(target, { scroll: false });
    return true;
  }, [router]);
}
