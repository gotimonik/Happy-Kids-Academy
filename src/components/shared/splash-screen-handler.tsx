"use client";

import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { SplashScreen } from "@capacitor/splash-screen";
import { LogoOpening, loadOpeningPictures } from "./logo-opening";

/** Set once the opening has played. Survives a page reload, and clears when the app is closed. */
const OPENING_PLAYED_KEY = "hka:openingPlayed";

/** True the first time it's asked after the app opens, unless the device asks for less motion. */
function shouldPlayOpening(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (sessionStorage.getItem(OPENING_PLAYED_KEY) === "1") return false;
    sessionStorage.setItem(OPENING_PLAYED_KEY, "1");
    return true;
  } catch {
    return false;
  }
}

/**
 * Native apps only: keeps the still launch screen up until the first page is
 * really painted, then lifts it. When the app has just been opened, the same
 * logo is already waiting underneath in the same place, and comes to life
 * (see `LogoOpening`).
 */
export function SplashScreenHandler() {
  const [opening, setOpening] = useState<"off" | "waiting" | "playing">("off");

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const hide = async () => {
      // Without its pictures the opening is skipped, never shown half-drawn.
      const play = shouldPlayOpening() && (await loadOpeningPictures());
      if (play) setOpening("waiting");

      // Wait for the Baloo_2/Nunito web fonts to finish loading — hiding the
      // splash before they're in would swap them for fallback fonts right as
      // the first screen appears, which reads the same as a blank flash.
      if ("fonts" in document) {
        await document.fonts.ready.catch(() => {});
      }

      // Wait until everything has been painted
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await new Promise((resolve) => requestAnimationFrame(resolve));

      // Small extra delay helps slower devices actually finish hydrating
      // (e.g. the home page's HomeHero skeleton-to-real swap, which
      // needs one more render pass after mount) before the splash lifts.
      setTimeout(() => {
        // Not awaited: the opening holds still while the launch screen fades
        // (`launchFadeOutDuration`), and must play even if hiding it fails.
        void SplashScreen.hide().catch(() => {});
        if (play) setOpening("playing");
      }, 200);
    };

    void hide();
  }, []);

  if (opening === "off") return null;
  return <LogoOpening playing={opening === "playing"} onDone={() => setOpening("off")} />;
}
