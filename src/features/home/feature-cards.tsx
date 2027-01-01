"use client";

import { Check } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Emoji } from "@/components/shared/emoji";
import { StaticLink as Link } from "@/components/shared/static-link";
import { todaysWorkout } from "@/lib/brain/brain-games";
import { localDateKey } from "@/lib/date/local-date-key";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useBrainStore, useDoneToday } from "@/store/brain-store";
import { useDailyChallengeStore } from "@/store/daily-challenge-store";

/** A Home card. Daily things show a tick once they're done. */
export function FeatureCard({
  href,
  art,
  color,
  title,
  subtitle,
  done,
}: {
  href: string;
  art: ReactNode;
  color: string;
  title: string;
  subtitle: string;
  /** Leave out for things that are never finished. */
  done?: boolean;
}) {
  return (
    <Link
      href={href}
      className="tilt-3d block-3d relative flex h-full min-h-20 items-center gap-3 rounded-3xl px-3 py-2.5 text-white"
      style={{ "--block": color } as CSSProperties}
    >
      {/* The same box for every picture, so the titles line up down the page. */}
      <span aria-hidden="true" className="float-3d flex w-12 shrink-0 justify-center text-5xl leading-none">
        {typeof art === "string" ? <Emoji className="drop-3d">{art}</Emoji> : art}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-bold leading-tight sm:text-lg">{title}</span>
        <span className="block text-xs font-bold leading-snug text-white/90 sm:text-sm">{subtitle}</span>
      </span>
      {done && (
        // On the corner, where it doesn't squeeze the words.
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 flex size-7 items-center justify-center rounded-full border-2 border-current bg-white shadow-md"
          style={{ color }}
        >
          <Check className="size-4" strokeWidth={4} />
        </span>
      )}
    </Link>
  );
}

export function DailyChallengeCard() {
  const lastCompletedDate = useDailyChallengeStore((state) => state.lastCompletedDate);
  const hydrated = useStoreHydrated(useDailyChallengeStore);
  const t = useTranslation();
  const done = hydrated && lastCompletedDate === localDateKey();
  return (
    <FeatureCard
      href="/daily-challenge"
      art="🎯"
      color="#E0358B"
      title={t("home.tile.dailyChallengeTitle")}
      subtitle={done ? t("home.dailyChallengeDone") : t("home.tile.dailyChallengeSubtitle")}
      done={done}
    />
  );
}

export function BrainGymCard() {
  const hydrated = useStoreHydrated(useBrainStore);
  const doneToday = useDoneToday();
  const t = useTranslation();
  const done = hydrated && todaysWorkout(localDateKey()).every(({ id }) => doneToday.includes(id));
  return (
    <FeatureCard
      href="/brain"
      art="🧠"
      color="#6C5CE7"
      title={t("brain.title")}
      subtitle={done ? t("brain.workoutDone") : t("brain.subtitle")}
      done={done}
    />
  );
}
