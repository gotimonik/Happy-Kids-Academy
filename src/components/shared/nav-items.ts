import type { TranslationKey } from "@/lib/i18n/translations";

export interface NavItem {
  readonly href: string;
  /** Resolved through `useTranslation()` by the nav components, not shown as-is. */
  readonly labelKey: TranslationKey;
  /** Drawn as a 3D picture, see `Emoji`. */
  readonly art: string;
  readonly color: string;
  /** Other route prefixes that belong to this item. */
  readonly alsoActiveOn?: readonly string[];
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", labelKey: "nav.home", art: "🏠", color: "#6C5CE7", alsoActiveOn: ["/learn", "/brain", "/pet", "/stickers", "/world", "/bedtime", "/children", "/quiz", "/daily-challenge"] },
  { href: "/games", labelKey: "nav.games", art: "🎮", color: "#E5533D" },
  { href: "/rewards", labelKey: "nav.rewards", art: "🏆", color: "#D97706" },
  {
    href: "/parents",
    labelKey: "nav.parents",
    art: "👪",
    color: "#0984E3",
    alsoActiveOn: ["/settings", "/study-coach", "/privacy-policy", "/terms", "/disclaimer", "/accessibility"],
  },
];

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  const under = (prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);
  return (item.href === "/" ? pathname === "/" : under(item.href)) || (item.alsoActiveOn ?? []).some(under);
}
