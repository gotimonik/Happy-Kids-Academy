"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n/use-translation";
import { pageTitle } from "@/lib/navigation/page-title";
import { TAB_ROOTS } from "@/lib/navigation/trail";
import { useGoBack } from "@/lib/navigation/use-go-back";
import { SoundToggle } from "./sound-toggle";
import { StarsPill } from "./stars-pill";
import { normalizePathname, StaticLink as Link } from "./static-link";

/**
 * The bar at the top of every screen. Tab screens show the app's logo;
 * every other screen shows a big Back button and where you are.
 */
export function AppHeader() {
  const pathname = normalizePathname(usePathname());
  const t = useTranslation();
  const goBack = useGoBack();
  const title = pageTitle(pathname, t);
  const isRoot = (TAB_ROOTS as readonly string[]).includes(pathname);

  return (
    <header
      className="sticky top-0 z-30 bg-[#6C5CE7] text-white shadow-[0_4px_0_0_#5546c4] dark:bg-[#4b3fb0] dark:shadow-[0_4px_0_0_#392f8a]"
      // The color runs up behind the status bar / notch while the controls stay below it.
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-3 sm:px-4 md:px-8">
        {isRoot ? (
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5 font-display text-xl font-bold">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer */}
            <img src="/icons/icon-192.png" alt="" className="size-10 shrink-0 rounded-xl bg-white object-contain" />
            <span className="truncate">{title ?? "Happy Kids"}</span>
          </Link>
        ) : (
          <>
            <button
              type="button"
              onClick={goBack}
              aria-label={t("learn.back")}
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-[#6C5CE7] shadow-[0_3px_0_0_rgba(0,0,0,0.2)] transition-transform active:translate-y-[3px] active:shadow-none"
            >
              <ArrowLeft className="size-7" strokeWidth={3} aria-hidden="true" />
            </button>
            <span className="min-w-0 flex-1 truncate font-display text-xl font-bold">{title}</span>
          </>
        )}
        <StarsPill />
        <SoundToggle />
      </div>
    </header>
  );
}
