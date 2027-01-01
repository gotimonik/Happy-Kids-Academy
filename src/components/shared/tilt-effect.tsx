"use client";

import { useEffect } from "react";

const MAX_TILT_DEG = 14;

/**
 * Makes anything with the `tilt-3d` class lean toward the finger or mouse,
 * like pressing on a real block. One listener for the whole app rather than
 * one per tile; the movement itself is CSS (see `.tilt-3d` in globals.css).
 */
export function TiltEffect() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let current: HTMLElement | null = null;

    function release() {
      current?.style.removeProperty("--tilt-x");
      current?.style.removeProperty("--tilt-y");
      current = null;
    }

    function lean(event: PointerEvent) {
      const tile = (event.target as Element | null)?.closest?.<HTMLElement>(".tilt-3d") ?? null;
      if (tile !== current) release();
      if (!tile) return;
      current = tile;
      const box = tile.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      tile.style.setProperty("--tilt-x", `${(-y * 2 * MAX_TILT_DEG).toFixed(1)}deg`);
      tile.style.setProperty("--tilt-y", `${(x * 2 * MAX_TILT_DEG).toFixed(1)}deg`);
    }

    function onMove(event: PointerEvent) {
      // A finger moving is a scroll; only a mouse hovers.
      if (event.pointerType === "mouse") lean(event);
    }
    function onEnd(event: PointerEvent) {
      if (event.pointerType !== "mouse") release();
    }

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", lean, { passive: true });
    document.addEventListener("pointerup", onEnd);
    document.addEventListener("pointercancel", onEnd);
    document.addEventListener("pointerleave", release);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", lean);
      document.removeEventListener("pointerup", onEnd);
      document.removeEventListener("pointercancel", onEnd);
      document.removeEventListener("pointerleave", release);
    };
  }, []);

  return null;
}
