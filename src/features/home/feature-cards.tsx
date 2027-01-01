"use client";

import { Check, Play } from "lucide-react";
import type { CSSProperties } from "react";
import { Emoji } from "@/components/shared/emoji";
import { StaticLink as Link } from "@/components/shared/static-link";
import { todaysWorkout } from "@/lib/brain/brain-games";
import { localDateKey } from "@/lib/date/local-date-key";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useBrainStore, useDoneToday } from "@/store/brain-store";
import { useDailyChallengeStore } from "@/store/daily-challenge-store";

/** A wide Home card for something new to play each day. Shows a tick once it's done. */
function FeatureCard({
  href,
  art,
  color,
  title,
  subtitle,
  done,
}: {
  href: string;
  art: string;
  color: string;
  title: string;
  subtitle: string;
  done: boolean;
}) {
  return (
    <Link
      href={href}
      className="tilt-3d block-3d flex items-center gap-3 rounded-3xl px-3.5 py-2.5 text-white"
      style={{ "--block": color } as CSSProperties}
    >
      <span aria-hidden="true" className="float-3d text-5xl leading-none">
        <Emoji className="drop-3d">{art}</Emoji>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-bold leading-tight">{title}</span>
        <span className="block text-sm font-bold text-white/90">{subtitle}</span>
      </span>
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white"
        style={{ color }}
      >
        {done ? <Check className="size-6" strokeWidth={3.5} /> : <Play className="ml-0.5 size-5 fill-current" />}
      </span>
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
      art="🎁"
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
