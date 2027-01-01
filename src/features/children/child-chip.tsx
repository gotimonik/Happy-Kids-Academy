"use client";

import { Emoji } from "@/components/shared/emoji";
import { StaticLink as Link } from "@/components/shared/static-link";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useActiveChild } from "./use-active-child";

/** Who's playing. Tap it to change. */
export function ChildChip() {
  const child = useActiveChild();
  const t = useTranslation();
  if (!child) return <span aria-hidden="true" className="h-8 w-24 animate-pulse rounded-full bg-white/60" />;
  const name = child.name || t("children.me");
  return (
    <Link
      href="/children"
      aria-label={`${name}. ${t("children.title")}`}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-bold text-primary shadow-sm active:scale-95"
    >
      <span aria-hidden="true" className="text-xl leading-none">
        <Emoji>{child.art}</Emoji>
      </span>
      <span className="max-w-28 truncate">{name}</span>
    </Link>
  );
}
