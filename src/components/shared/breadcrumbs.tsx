"use client";

import type { Route } from "next";
import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n/use-translation";
import { pageTitle } from "@/lib/navigation/page-title";
import { Emoji } from "./emoji";
import { normalizePathname, StaticLink as Link } from "./static-link";

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: Route;
}

/** The pages a trail can pass through, with the picture children know them by. */
const PLACES = {
  "/": { labelKey: "nav.home", art: "🏠" },
  "/games": { labelKey: "nav.games", art: "🎮" },
  "/rewards": { labelKey: "nav.rewards", art: "🏆" },
  "/parents": { labelKey: "nav.parents", art: "👪" },
  "/study-coach": { labelKey: "home.tile.coachTitle", art: "✨" },
  "/brain": { labelKey: "brain.title", art: "🧠" },
  "/bedtime": { labelKey: "bedtime.title", art: "🌙" },
} as const;

/**
 * Where you are, from `md` up (phones have the header's Back button and
 * title). Its last step is also the page's visible title, so it sits in the
 * middle, right above the content, and `PageContainer` hides the `<h1>`
 * beside it. Pair with `breadcrumbJsonLd()` from `@/lib/seo/json-ld` on the
 * page for the matching structured data.
 */
export function Breadcrumbs({ items }: { items: readonly BreadcrumbItem[] }) {
  const pathname = normalizePathname(usePathname());
  const t = useTranslation();
  // The app's own (translated) name for the page. Lessons keep theirs: "Learn", "Quiz", "Practice".
  const here = pathname.startsWith("/learn/") ? null : pageTitle(pathname, t);

  return (
    <nav aria-label="Breadcrumb" className="hidden justify-center md:flex">
      <ol className="panel-3d flex max-w-full items-center gap-1 rounded-full p-1.5 font-display text-base font-bold">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const place = item.href ? PLACES[item.href as keyof typeof PLACES] : undefined;
          return (
            <li key={item.label} className="flex min-w-0 items-center gap-1">
              {index > 0 && (
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" strokeWidth={3} aria-hidden="true" />
              )}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="group flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 transition-transform hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring active:scale-95"
                >
                  {place && (
                    <span
                      aria-hidden="true"
                      className="text-xl leading-none transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-115"
                    >
                      <Emoji>{place.art}</Emoji>
                    </span>
                  )}
                  {place ? t(place.labelKey) : item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="flex h-9 min-w-0 items-center rounded-full bg-linear-to-b from-[#8577F2] to-[#6450E0] px-5 text-lg text-white shadow-[inset_0_2px_1px_rgba(255,255,255,0.35),0_2px_0_0_#4d3cc0]"
                >
                  <span className="truncate">{here || item.label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
