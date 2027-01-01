"use client";

import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { useTranslation } from "@/lib/i18n/use-translation";
import { cn } from "@/lib/utils";
import { Emoji } from "./emoji";
import { isNavItemActive, NAV_ITEMS } from "./nav-items";
import { StaticLink as Link } from "./static-link";

/**
 * The same four places as the phone's bottom tabs, from `md` up. The page
 * you're on is a raised button in its own color. Its height matches Home's
 * badges and banner beside it, so their edges line up.
 */
export function SideNav() {
  const pathname = usePathname();
  const t = useTranslation();

  return (
    <nav
      aria-label="Primary"
      className="panel-3d sticky top-21 hidden h-fit w-48 shrink-0 flex-col gap-2 rounded-3xl p-3 md:flex"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = isNavItemActive(item, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "group flex h-15 items-center gap-3 rounded-2xl px-3 font-display text-lg font-bold leading-tight",
              "transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95",
              isActive ? "block-3d text-white" : "hover:bg-secondary",
            )}
            style={isActive ? ({ "--block": item.color } as CSSProperties) : undefined}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex w-10 shrink-0 justify-center text-[2.5rem] leading-none transition-transform duration-200",
                isActive ? "animate-float" : "group-hover:-rotate-6 group-hover:scale-110",
              )}
            >
              <Emoji className="drop-3d">{item.art}</Emoji>
            </span>
            {t(item.labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
