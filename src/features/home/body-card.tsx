"use client";

import { ChevronRight } from "lucide-react";
import type { CSSProperties } from "react";
import { StaticLink as Link } from "@/components/shared/static-link";
import { useTranslation } from "@/lib/i18n/use-translation";

/** The way in to the 3D body. Fills the rest of the last row of lessons, however many fit across. */
export function BodyCard() {
  const t = useTranslation();
  return (
    <Link
      href="/games/body-3d"
      className="tilt-3d block-3d relative col-span-2 flex h-full min-h-28 items-center gap-1 overflow-hidden rounded-[1.4rem] pl-3.5 pr-1.5 sm:col-span-3 lg:col-span-5 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:gap-3 sm:pl-6 sm:pr-4"
      style={{ "--block": "#0984E3" } as CSSProperties}
    >
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-bold leading-tight sm:text-2xl">{t("body.title")}</span>
        <span className="block text-xs font-bold leading-snug text-white sm:text-base">{t("body.subtitle")}</span>
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/body-3d-card.webp"
        alt=""
        width={720}
        height={400}
        loading="lazy"
        decoding="async"
        className="h-28 w-auto max-w-[56%] shrink-0 self-end object-contain object-bottom"
      />
      <ChevronRight className="hidden size-7 shrink-0 sm:block" strokeWidth={3} aria-hidden="true" />
    </Link>
  );
}
