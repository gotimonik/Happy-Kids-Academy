"use client";

import { Capacitor } from "@capacitor/core";
import { Download, X } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { Emoji } from "@/components/shared/emoji";
import { Button } from "@/components/ui/button";
import { StaticLink } from "@/components/shared/static-link";
import { useTranslation } from "@/lib/i18n/use-translation";

/** Store names stay as they are in every language. */
const STORES = [
  { name: "App Store", url: "https://apps.apple.com/app/id6820455448" },
  { name: "Google Play", url: "https://play.google.com/store/apps/details?id=com.happykids.academy" },
] as const;

/** `localStorage` key remembering a dismissal — a one-off cosmetic flag with
 * nothing else in the app that needs to read or react to it, so a plain
 * direct key is used here rather than adding a whole new Zustand `persist`
 * store just for this. */
const DISMISSED_KEY = "hka:installBannerDismissed";

/** Dark enough for white text to read clearly. */
const BANNER_GREEN = "#1B8A50";

/**
 * A big "get the app" banner on the Home page, with a button for each store —
 * shown only to visitors on the web build. Someone already inside the iPhone or Android app has
 * nothing to install, so `Capacitor.isNativePlatform()` hides this there
 * entirely. Dismissing it is remembered in `localStorage` so a visitor who's
 * already seen it (or already has the app) isn't asked again on every visit.
 *
 * Renders `null` until mounted — the static export serves the *exact same*
 * HTML/JS to both the web site and the native WebView, so whether this
 * should show at all is a client-only decision that can't be known from the
 * server-rendered markup itself. Same pattern `ThemeToggle`/`HomeHero`
 * already use to avoid a hydration mismatch.
 */
export function InstallAppBanner() {
  const [visible, setVisible] = useState(false);
  const t = useTranslation();

  useEffect(() => {
    if (Capacitor.isNativePlatform()) return;
    const dismissed = window.localStorage.getItem(DISMISSED_KEY) === "1";
    if (!dismissed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot client-only visibility check, see comment above
      setVisible(true);
    }
  }, []);

  function dismiss() {
    setVisible(false);
    window.localStorage.setItem(DISMISSED_KEY, "1");
  }

  if (!visible) return null;

  return (
    <section
      className="block-3d relative flex flex-col items-center gap-3 rounded-3xl p-5 text-center text-white md:flex-row md:gap-4 md:py-4 md:pl-4 md:pr-14 md:text-left"
      style={{ "--block": BANNER_GREEN } as CSSProperties}
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label={t("home.installBanner.dismiss")}
        className="absolute right-2 top-2 z-10 flex size-10 items-center justify-center rounded-full text-white transition-colors hover:bg-black/10 hover:text-white"
      >
        <X className="size-4" aria-hidden="true" />
      </button>

      <span aria-hidden="true" className="flex w-12 shrink-0 justify-center text-5xl leading-none">
        <Emoji className="drop-3d">📲</Emoji>
      </span>

      <div className="relative min-w-0 flex-1">
        <h2 className="font-display text-lg font-bold sm:text-xl">{t("home.installBanner.title")}</h2>
        <p className="mt-0.5 text-sm font-semibold text-white">{t("home.installBanner.description")}</p>
      </div>

      <div className="relative grid w-full shrink-0 gap-3 min-[360px]:grid-cols-2 md:w-auto">
        {STORES.map((store) => (
          <Button
            key={store.name}
            asChild
            accentColor="#FFFFFF"
            className="px-3 text-[#1B7A43] hover:brightness-105 md:px-5"
          >
            <StaticLink href={store.url} target="_blank" rel="noopener noreferrer">
              <Download className="size-5" aria-hidden="true" />
              {store.name}
            </StaticLink>
          </Button>
        ))}
      </div>
    </section>
  );
}
