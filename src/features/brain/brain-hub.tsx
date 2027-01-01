"use client";

import { Check } from "lucide-react";
import type { CSSProperties } from "react";
import { Emoji } from "@/components/shared/emoji";
import { cn } from "@/lib/utils";
import { KidTile, TILE_GRID } from "@/components/shared/kid-tile";
import { Skeleton } from "@/components/shared/skeleton-card";
import { StaticLink } from "@/components/shared/static-link";
import { Button } from "@/components/ui/button";
import { BRAIN_GAMES, todaysWorkout } from "@/lib/brain/brain-games";
import { localDateKey } from "@/lib/date/local-date-key";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useBrainStore, useDoneToday, WORKOUT_BONUS_COINS } from "@/store/brain-store";

export function BrainHub() {
  const hydrated = useStoreHydrated(useBrainStore);
  const levels = useBrainStore((state) => state.levels);
  const done = useDoneToday();
  const t = useTranslation();

  if (!hydrated) {
    return (
      <div aria-busy="true" className="flex flex-col gap-4">
        <Skeleton className="h-64 rounded-[2rem]" />
        <Skeleton className="h-96 rounded-[2rem]" />
      </div>
    );
  }

  const workout = todaysWorkout(localDateKey());
  const next = workout.find((game) => !done.includes(game.id));

  return (
    <div className="flex flex-col gap-5">
      <section
        aria-labelledby="workout-heading"
        className="flex flex-col items-center gap-3.5 rounded-3xl panel-3d p-4 text-center sm:mx-auto sm:w-full sm:max-w-md"
      >
        <div>
          <h2 id="workout-heading" className="font-display text-xl font-bold">
            {next ? t("brain.todaysWorkout") : t("brain.workoutDone")}
          </h2>
          <p className="text-sm font-bold text-muted-foreground">
            {next ? t("brain.workoutBonus", { count: WORKOUT_BONUS_COINS }) : t("brain.comeBack")}
          </p>
        </div>

        <ol className="flex justify-center gap-4">
          {workout.map((game) => {
            const isDone = done.includes(game.id);
            return (
              <li key={game.id}>
                <StaticLink
                  href={`/brain/${game.id}`}
                  aria-label={isDone ? `${game.title}, done` : game.title}
                  className="tilt-3d block-3d relative flex size-16 items-center justify-center rounded-2xl text-[2.6rem] leading-none"
                  style={{ "--block": game.color } as CSSProperties}
                >
                  <span aria-hidden="true" className="float-3d -mt-2">
                    <Emoji className="drop-3d">{game.icon}</Emoji>
                  </span>
                  {isDone && (
                    <span className="absolute -bottom-2 -right-2 flex size-7 items-center justify-center rounded-full border-[3px] border-card bg-[#168A50] text-white">
                      <Check className="size-4" strokeWidth={4} aria-hidden="true" />
                    </span>
                  )}
                </StaticLink>
              </li>
            );
          })}
        </ol>

        {next && (
          <Button asChild size="kid" accentColor={next.color} className="w-full max-w-64">
            <StaticLink href={`/brain/${next.id}`}>{t("streak.welcomeButton")}</StaticLink>
          </Button>
        )}
      </section>

      <section aria-labelledby="all-brain-heading" className="flex flex-col gap-3">
        <h2 id="all-brain-heading" className="font-display text-xl font-bold">
          {t("home.allGames")}
        </h2>
        <div className={cn(TILE_GRID, "lg:grid-cols-6")}>
          {BRAIN_GAMES.map((game) => (
            <KidTile
              key={game.id}
              href={`/brain/${game.id}`}
              title={game.title}
              art={game.icon}
              color={game.color}
              note={t("brain.level", { level: levels[game.id] ?? 1 })}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
