"use client";

import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { useTranslation } from "@/lib/i18n/use-translation";
import { isActivityRoute } from "@/lib/navigation/page-title";
import { cn } from "@/lib/utils";
import { Emoji } from "./emoji";
import { isNavItemActive, NAV_ITEMS } from "./nav-items";
import { normalizePathname, StaticLink as Link } from "./static-link";

/**
 * Phone navigation: four big tabs that are always in reach, so a child who
 * can't read a menu can still get around by picture. `SideNav` takes over
 * from `md` up. Hidden inside activities (see `isActivityRoute`).
 *
 * The bar is its own in-flow spacer plus a fixed bar, so page content can
 * always scroll clear of it.
 */
export function BottomNav() {
  const pathname = normalizePathname(usePathname());
  const t = useTranslation();

  if (isActivityRoute(pathname)) return null;

  return (
    <>
      <div aria-hidden="true" className="h-[calc(4.9rem+env(safe-area-inset-bottom))] shrink-0 md:hidden" />
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-30 rounded-t-3xl bg-card shadow-[inset_0_2px_1px_rgba(255,255,255,0.7),0_-6px_20px_-4px_rgba(30,50,90,0.25)] md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid max-w-lg grid-cols-4 px-1">
          {NAV_ITEMS.map((item) => {
            const { href, labelKey, art, color } = item;
            const active = isNavItemActive(item, pathname);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="flex h-[3.9rem] flex-col items-center justify-center gap-0.5 transition-transform active:scale-90"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex items-center justify-center rounded-full leading-none transition-all duration-300 ease-[cubic-bezier(0.2,1.8,0.4,1)]",
                      active ? "block-3d -mt-5 size-12 text-3xl" : "size-7 text-[1.65rem] opacity-75 grayscale-[0.5]",
                    )}
                    style={active ? ({ "--block": color } as CSSProperties) : undefined}
                  >
                    <Emoji>{art}</Emoji>
                  </span>
                  <span
                    className={cn(
                      "max-w-full truncate px-0.5 text-xs font-extrabold",
                      active ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {t(labelKey)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
