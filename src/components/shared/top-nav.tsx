"use client";

import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n/use-translation";
import { cn } from "@/lib/utils";
import { Emoji } from "./emoji";
import { isNavItemActive, NAV_ITEMS } from "./nav-items";
import { normalizePathname, StaticLink as Link } from "./static-link";

/** The phone's four bottom tabs, in the top bar from `md` up. The page you're on is a raised white button. */
export function TopNav() {
  const pathname = normalizePathname(usePathname());
  const t = useTranslation();

  return (
    <nav aria-label="Primary" className="hidden shrink-0 md:block">
      <ul className="flex items-center gap-1 lg:gap-2">
        {NAV_ITEMS.map((item) => {
          const isActive = isNavItemActive(item, pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3 font-display text-base font-bold lg:gap-2 lg:px-4",
                  "transition-transform focus-visible:outline-2 focus-visible:outline-white active:scale-95",
                  isActive
                    ? "bg-white text-[#4b3fb0] shadow-[0_3px_0_0_rgba(0,0,0,0.2)]"
                    : "text-white hover:bg-white/20",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "text-2xl leading-none transition-transform duration-200",
                    !isActive && "group-hover:-rotate-6 group-hover:scale-115",
                  )}
                >
                  <Emoji className="drop-3d">{item.art}</Emoji>
                </span>
                {t(item.labelKey)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
