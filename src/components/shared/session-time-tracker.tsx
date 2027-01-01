"use client";

import { useEffect } from "react";
import { usePlayTimeStore } from "@/store/play-time-store";
import { useProgressStore } from "@/store/progress-store";

const FLUSH_INTERVAL_MS = 15_000;

/**
 * Counts time spent in the app, for the parents' summary and the daily
 * limit. Only while the app is on screen: a phone left locked overnight
 * adds nothing. Renders nothing.
 */
export function SessionTimeTracker() {
  useEffect(() => {
    /** When counting last caught up, or `null` while the app is hidden. */
    let since: number | null = document.hidden ? null : Date.now();

    function flush() {
      if (since === null) return;
      const now = Date.now();
      // A much longer gap means the phone was asleep, not that someone was playing.
      const seconds = Math.round(Math.min(now - since, FLUSH_INTERVAL_MS * 2) / 1000);
      if (seconds <= 0) return;
      useProgressStore.getState().addTimeSeconds(seconds);
      usePlayTimeStore.getState().addSeconds(seconds);
      since = now;
    }

    function onVisibilityChange() {
      flush();
      since = document.hidden ? null : Date.now();
    }

    const interval = setInterval(flush, FLUSH_INTERVAL_MS);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      flush();
      clearInterval(interval);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return null;
}
