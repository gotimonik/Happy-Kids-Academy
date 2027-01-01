"use client";

import { Check, Play } from "lucide-react";
import { StaticLink as Link } from "@/components/shared/static-link";
import { localDateKey } from "@/lib/date/local-date-key";
import { useTranslation } from "@/lib/i18n/use-translation";
import { tileGradient } from "@/lib/ui/tile-gradient";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useDailyChallengeStore } from "@/store/daily-challenge-store";

const COLOR = "#E0358B";

/** The first thing to play each day: one wide card at the top of Home. Shows a tick once it's done. */
export function DailyChallengeCard() {
  const lastCompletedDate = useDailyChallengeStore((state) => state.lastCompletedDate);
  const hydrated = useStoreHydrated(useDailyChallengeStore);
  const t = useTranslation();
  const done = hydrated && lastCompletedDate === localDateKey();

  return (
    <Link
      href="/daily-challenge"
      className="flex items-center gap-4 rounded-3xl p-4 text-white shadow-[0_6px_0_0_#a8245f] transition-transform duration-100 active:translate-y-[5px] active:shadow-[0_1px_0_0_#a8245f]"
      style={tileGradient(COLOR)}
    >
      <span aria-hidden="true" className="text-5xl leading-none">
        🎁
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl font-bold leading-tight">{t("home.tile.dailyChallengeTitle")}</span>
        <span className="block text-sm font-bold text-white/90">
          {done ? t("home.dailyChallengeDone") : t("home.tile.dailyChallengeSubtitle")}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white"
        style={{ color: COLOR }}
      >
        {done ? <Check className="size-7" strokeWidth={3.5} /> : <Play className="ml-0.5 size-6 fill-current" />}
      </span>
    </Link>
  );
}
