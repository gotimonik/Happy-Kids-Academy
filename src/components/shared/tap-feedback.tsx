"use client";

import { useEffect } from "react";
import { playTap } from "@/lib/audio/sounds";
import { vibrate } from "@/lib/haptics/vibrate";

/**
 * Gives every button and link in the app a small sound and buzz, so a child
 * always knows a tap worked. Controls that make their own sound (balloons,
 * memory cards, music pads…) opt out with `data-own-sound`.
 */
export function TapFeedback() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const control = (event.target as Element | null)?.closest?.("button, a[href]");
      if (!control || control.closest("[data-own-sound]")) return;
      playTap();
      vibrate(8);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
