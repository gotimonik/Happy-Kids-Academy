"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n/use-translation";
import { isActivityRoute, pageTitle } from "@/lib/navigation/page-title";
import { TAB_ROOTS } from "@/lib/navigation/trail";
import { useBackButton } from "@/lib/navigation/use-go-back";
import { cn } from "@/lib/utils";
import { SoundToggle } from "./sound-toggle";
import { StarsPill } from "./stars-pill";
import { TopNav } from "./top-nav";
import { normalizePathname, StaticLink as Link } from "./static-link";

function Logo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer
    <img
      src="/images/logo-wide.webp"
      alt="Happy Kids Academy"
      width={722}
      height={168}
      className={cn("h-11 w-auto min-w-0 max-w-full object-contain object-left", className)}
    />
  );
}

/**
 * The bar at the top of every screen. Tab screens show the app's logo;
 * every other screen shows a big Back button and, on phones, where you are. From `md` up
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
            {title && (
              // Other tabs on phones: the icon and where you are. From `md` up the menu shows that.
              <span className="flex min-w-0 items-center gap-2.5 md:hidden">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer */}
                <img src="/icons/icon-192.png" alt="" width={36} height={36} className="size-9 shrink-0 rounded-xl" />
                <span className="truncate">{title}</span>
              </span>
            )}
            <Logo className={cn("md:max-lg:hidden", title && "max-md:hidden")} />
            {/* No room for the whole logo beside the menu on tablets. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer */}
            <img src="/icons/icon-192.png" alt="Happy Kids Academy" width={40} height={40} className="hidden size-10 rounded-xl md:max-lg:block" />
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
            <span className="min-w-0 flex-1 truncate font-display text-lg font-bold md:hidden">{title}</span>
            {/* From `md` up the page shows its own title, so there's room for the logo. */}
            <Link href="/" className="hidden min-w-0 flex-1 md:flex">
              <Logo className="max-lg:hidden" />
            </Link>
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
