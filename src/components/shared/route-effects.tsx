"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { consumeScrollTarget, rememberScroll } from "@/lib/navigation/scroll-memory";
import { recordVisit } from "@/lib/navigation/trail";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { normalizePathname } from "./static-link";

/**
 * Everything that has to happen when the screen changes: keep the Back
 * trail, stop the previous screen's voice, and set the scroll position (the
 * top for a new screen, where you left off when going Back).
 */
export function RouteEffects() {
  const path = normalizePathname(usePathname());
  const { cancel } = useSpeechSynthesis();

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    recordVisit(path);

    const top = consumeScrollTarget(path);
    const apply = () => window.scrollTo({ top, left: 0, behavior: "instant" });
    apply();
    const raf = requestAnimationFrame(apply);

    // Tracked live: by the time this effect cleans up, the new page is
    // already in place and the old scroll position is gone.
    const onScroll = () => {
      if (normalizePathname(window.location.pathname) === path) rememberScroll(path, window.scrollY);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [path]);

  // Separate from the effect above, and cleanup-only, so it silences the
  // screen being left without cutting off the new screen's first words.
  useEffect(() => cancel, [path, cancel]);

  return null;
}
