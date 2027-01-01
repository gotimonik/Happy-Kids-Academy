"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useLeaveDialogStore } from "@/store/leave-dialog-store";
import { markBackNavigation } from "./scroll-memory";
import { backTarget, shouldAskBeforeLeaving } from "./trail";

/** Leaves the page straight away (see `backTarget`). Returns `false` when there's nowhere to go (already on Home). */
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

/** What a Back button does: asks first in the middle of an activity, otherwise goes back. */
export function useBackButton(): () => boolean {
  const goBack = useGoBack();
  const setOpen = useLeaveDialogStore((state) => state.setOpen);
  return useCallback(() => {
    if (!shouldAskBeforeLeaving()) return goBack();
    setOpen(true);
    return true;
  }, [goBack, setOpen]);
}
