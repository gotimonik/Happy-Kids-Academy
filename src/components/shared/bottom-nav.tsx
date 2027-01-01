"use client";

import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n/use-translation";
import { isActivityRoute } from "@/lib/navigation/page-title";
import { cn } from "@/lib/utils";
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
      <div aria-hidden="true" className="h-[calc(5.25rem+env(safe-area-inset-bottom))] shrink-0 md:hidden" />
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card shadow-[0_-4px_20px_-6px_rgba(30,50,90,0.18)] md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid max-w-lg grid-cols-4 px-1">
          {NAV_ITEMS.map((item) => {
            const { href, labelKey, icon: Icon, color } = item;
            const active = isNavItemActive(item, pathname);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="flex h-[4.75rem] flex-col items-center justify-center gap-1 transition-transform active:scale-90"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-9 w-14 items-center justify-center rounded-full transition-colors",
                      !active && "text-muted-foreground",
                    )}
                    style={active ? { backgroundColor: color, color: "white" } : undefined}
                  >
                    <Icon className="size-6" strokeWidth={2.5} />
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
