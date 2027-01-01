"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n/use-translation";
import { isActivityRoute, pageTitle } from "@/lib/navigation/page-title";
import { TAB_ROOTS } from "@/lib/navigation/trail";
import { useBackButton } from "@/lib/navigation/use-go-back";
import { SoundToggle } from "./sound-toggle";
import { StarsPill } from "./stars-pill";
import { TopNav } from "./top-nav";
import { normalizePathname, StaticLink as Link } from "./static-link";

/**
 * The bar at the top of every screen. Tab screens show the app's logo;
 * every other screen shows a big Back button and where you are. From `md` up
 * the main menu sits in the middle.
 */
export function AppHeader() {
  const pathname = normalizePathname(usePathname());
  const t = useTranslation();
  const pressBack = useBackButton();
  const title = pageTitle(pathname, t);
  const isRoot = (TAB_ROOTS as readonly string[]).includes(pathname);

  return (
    <header
      className="sticky top-0 z-30 bg-linear-to-b from-[#8577F2] to-[#6450E0] text-white shadow-[inset_0_2px_1px_rgba(255,255,255,0.35),0_4px_0_0_#4d3cc0,0_10px_16px_-4px_rgba(50,40,130,0.35)] dark:from-[#5448b8] dark:to-[#3f3499] dark:shadow-[0_4px_0_0_#2f2675]"
      // The color runs up behind the status bar / notch while the controls stay below it.
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-3 sm:px-4 md:px-8">
        {isRoot ? (
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5 font-display text-lg font-bold">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer */}
            <img src="/icons/icon-192.png" alt="" className="size-9 shrink-0 rounded-xl bg-white object-contain" />
            <span className="truncate md:hidden">{title ?? "Happy Kids"}</span>
            {/* The menu beside it already shows which page this is. */}
            <span className="hidden truncate md:inline">Happy Kids</span>
          </Link>
        ) : (
          <>
            <button
              type="button"
              onClick={pressBack}
              aria-label={t("learn.back")}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-[#6C5CE7] shadow-[0_3px_0_0_rgba(0,0,0,0.2)] transition-transform active:translate-y-[3px] active:shadow-none"
            >
              <ArrowLeft className="size-6" strokeWidth={3} aria-hidden="true" />
            </button>
            {/* No room beside the menu on tablets, where the page shows its own title. */}
            <span className="min-w-0 flex-1 truncate font-display text-lg font-bold md:max-lg:invisible">{title}</span>
          </>
        )}
        <TopNav />
        {/* As wide as the title side, which keeps the menu in the middle. */}
        <div className="flex shrink-0 items-center justify-end gap-3 md:flex-1">
          <StarsPill asLink={!isActivityRoute(pathname)} />
          <SoundToggle />
        </div>
      </div>
    </header>
  );
}
