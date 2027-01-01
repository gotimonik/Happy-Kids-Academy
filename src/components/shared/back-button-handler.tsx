"use client";

import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { useGoBack } from "@/lib/navigation/use-go-back";

/** Closes the top open popup, if there is one. Radix closes the top layer on Escape. */
function closeOpenDialog(): boolean {
  if (!document.querySelector('[role="dialog"][data-state="open"]')) return false;
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  return true;
}

/**
 * The Android hardware/gesture Back button, doing what people expect of a
 * real app, in this order:
 *
 *  1. a popup is open → close it;
 *  2. otherwise → go back one screen (the same as the on-screen Back button,
 *     see `lib/navigation/trail.ts`), however many cards or questions were
 *     stepped through on this one;
 *  3. on Home → send the app to the background.
 */
export function BackButtonHandler() {
  const goBack = useGoBack();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const listenerPromise = App.addListener("backButton", () => {
      if (closeOpenDialog()) return;
      if (!goBack()) void App.minimizeApp();
    });

    return () => {
      void listenerPromise.then((listener) => listener.remove());
    };
  }, [goBack]);

  return null;
}
