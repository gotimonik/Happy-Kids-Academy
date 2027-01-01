"use client";

import { ChevronRight, Settings, Sparkles } from "lucide-react";
import { StaticLink as Link } from "@/components/shared/static-link";
import { useTranslation } from "@/lib/i18n/use-translation";

const LEGAL_LINKS = [
  { href: "/privacy-policy", labelKey: "footer.privacyPolicy" },
  { href: "/terms", labelKey: "footer.termsOfUse" },
  { href: "/disclaimer", labelKey: "footer.disclaimer" },
  { href: "/accessibility", labelKey: "footer.accessibility" },
] as const;

const TOOLS = [
  { href: "/settings", titleKey: "settings.title", subtitleKey: "home.tile.settingsSubtitle", icon: Settings, color: "#4A5A8A" },
  { href: "/study-coach", titleKey: "home.tile.coachTitle", subtitleKey: "home.tile.coachSubtitle", icon: Sparkles, color: "#6F4EAA" },
] as const;

/** The grown-up screens, gathered here so they don't compete with the child's tiles on Home. */
export function ParentLinks() {
  const t = useTranslation();
  return (
    <nav aria-label={t("parents.tools")} className="grid gap-3 sm:grid-cols-2">
      {TOOLS.map(({ href, titleKey, subtitleKey, icon: Icon, color }) => (
        <Link key={href} href={href} className="flex min-h-[4.5rem] items-center gap-3 rounded-3xl bg-card p-3 pr-4 active:scale-[0.98]">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-white"
            style={{ backgroundColor: color }}
          >
            <Icon className="size-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-xl font-bold leading-tight">{t(titleKey)}</span>
            <span className="block text-sm font-semibold text-muted-foreground">{t(subtitleKey)}</span>
          </span>
          <ChevronRight className="size-6 text-muted-foreground" aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
}

/** Phones only: from `md` up the same links are in the site footer. */
export function LegalLinks() {
  const t = useTranslation();
  return (
    <ul className="flex flex-wrap justify-center gap-x-1 md:hidden">
      {LEGAL_LINKS.map(({ href, labelKey }) => (
        <li key={href}>
          <Link href={href} className="flex h-11 items-center px-3 text-sm font-bold text-muted-foreground underline underline-offset-4">
            {t(labelKey)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
