"use client";

import { Emoji } from "@/components/shared/emoji";
import { Award, CheckCircle2, ChevronRight, Coins, Star } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/shared/skeleton-card";
import { StaticLink as Link } from "@/components/shared/static-link";
import { useTranslation } from "@/lib/i18n/use-translation";
import { CERTIFICATE_STARS } from "@/lib/rewards/certificate";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { tileGradient } from "@/lib/ui/tile-gradient";
import { cn } from "@/lib/utils";
import { selectBadges, selectLevel, selectTotalStars, useProgressStore } from "@/store/progress-store";
import { RewardStatCard } from "./reward-stat-card";
import { ShareProgressButton } from "./share-progress-button";
import { StreakCard } from "./streak-card";

const LEVEL_STARS = 8;
const TROPHY_COLOR = "#D97706";
const CERTIFICATE_COLOR = "#00877B";

function RewardsDashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading your rewards" className="flex w-full flex-col items-center gap-4">
      <div className="w-full rounded-3xl p-6 sm:p-8" style={tileGradient(TROPHY_COLOR)}>
        <Skeleton className="mx-auto h-14 w-14 rounded-full bg-white/30" />
        <Skeleton className="mx-auto mt-3 h-6 w-28 rounded-full bg-white/30" />
        <Skeleton className="mx-auto mt-2 h-4 w-40 rounded-full bg-white/25" />
        <Skeleton className="mx-auto mt-4 h-3 w-full max-w-xs rounded-full bg-white/25" />
      </div>
      <Skeleton className="h-40 w-full rounded-3xl" />
      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-16 w-full rounded-2xl" />
    </div>
  );
}

export function RewardsDashboard() {
  const stars = useProgressStore(selectTotalStars);
  const level = useProgressStore(selectLevel);
  const badges = useProgressStore(selectBadges);
  const coins = useProgressStore((state) => state.coins);
  const lessonsCompleted = useProgressStore((state) => state.lessonsCompleted);
  const hydrated = useStoreHydrated(useProgressStore);

  const t = useTranslation();

  const starsIntoLevel = stars % LEVEL_STARS;
  const starsToNextLevel = LEVEL_STARS - starsIntoLevel;
  const certificateUnlocked = stars >= CERTIFICATE_STARS;

  if (!hydrated) return <RewardsDashboardSkeleton />;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="grid w-full gap-4 lg:grid-cols-2">
        <div
          className="relative flex w-full flex-col justify-center overflow-hidden rounded-3xl p-6 text-center text-white shadow-lg sm:p-8"
          style={tileGradient(TROPHY_COLOR)}
        >
          <p aria-hidden="true" className="animate-float relative text-7xl">
            <Emoji className="drop-3d">🏆</Emoji>
          </p>
          <h1 className="relative mt-2 font-display text-2xl font-bold">Level {level}</h1>
          <p className="relative mt-1 text-base font-bold">
            {starsToNextLevel} more {starsToNextLevel === 1 ? "star" : "stars"} to Level {level + 1}
          </p>
          <div className="relative mx-auto mt-4 w-full max-w-xs">
            <Progress
              value={(starsIntoLevel / LEVEL_STARS) * 100}
              className="h-4 bg-black/20"
              indicatorStyle={{ backgroundColor: "white" }}
              aria-label={`${starsIntoLevel} of ${LEVEL_STARS} stars toward Level ${level + 1}`}
            />
          </div>
        </div>

        <StreakCard />
      </div>

      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
        <RewardStatCard icon={<Star className="fill-current" />} label="Stars" value={stars} accentColor="#D97706" />
        <RewardStatCard icon={<Coins />} label="Coins" value={coins} accentColor="#D1553A" />
        <RewardStatCard icon={<Award />} label="Badges" value={badges} accentColor="#6C5CE7" />
        <RewardStatCard icon={<CheckCircle2 />} label="Lessons" value={lessonsCompleted} accentColor="#1FA866" />
      </div>

      <Link
        href="/rewards/certificate"
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl p-4 font-bold shadow-sm active:scale-[0.98]",
          certificateUnlocked ? "text-white" : "bg-muted text-muted-foreground",
        )}
        style={certificateUnlocked ? tileGradient(CERTIFICATE_COLOR) : undefined}
      >
        <span aria-hidden="true" className={cn("text-4xl leading-none", !certificateUnlocked && "opacity-50")}>
          <Emoji className="drop-3d">🎓</Emoji>
        </span>
        <span className="flex-1 text-left">
          {certificateUnlocked ? t("certificate.ready") : t("certificate.locked", { count: CERTIFICATE_STARS - stars })}
        </span>
        <ChevronRight className="size-6 shrink-0" aria-hidden="true" />
      </Link>

      <ShareProgressButton
        level={level}
        stars={stars}
        coins={coins}
        badges={badges}
        lessonsCompleted={lessonsCompleted}
      />
    </div>
  );
}
