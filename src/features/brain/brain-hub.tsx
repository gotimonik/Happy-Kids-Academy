"use client";

import { Check } from "lucide-react";
import { KidTile } from "@/components/shared/kid-tile";
import { Skeleton } from "@/components/shared/skeleton-card";
import { StaticLink } from "@/components/shared/static-link";
import { Button } from "@/components/ui/button";
import { BRAIN_GAMES, todaysWorkout } from "@/lib/brain/brain-games";
import { localDateKey } from "@/lib/date/local-date-key";
import { useTranslation } from "@/lib/i18n/use-translation";
import { tileGradient } from "@/lib/ui/tile-gradient";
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
        className="flex flex-col items-center gap-4 rounded-[2rem] bg-card p-5 text-center shadow-[0_6px_0_0_rgba(40,80,130,0.14)]"
      >
        <div>
          <h2 id="workout-heading" className="font-display text-2xl font-bold">
            {next ? t("brain.todaysWorkout") : t("brain.workoutDone")}
          </h2>
          <p className="text-base font-bold text-muted-foreground">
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
                  className="relative flex size-20 items-center justify-center rounded-3xl text-5xl leading-none transition-transform active:scale-95"
                  style={tileGradient(game.color)}
                >
                  <span aria-hidden="true">{game.icon}</span>
                  {isDone && (
                    <span className="absolute -bottom-2 -right-2 flex size-9 items-center justify-center rounded-full border-4 border-card bg-[#168A50] text-white">
                      <Check className="size-5" strokeWidth={4} aria-hidden="true" />
                    </span>
                  )}
                </StaticLink>
              </li>
            );
          })}
        </ol>

        {next && (
          <Button asChild size="kid" accentColor={next.color} className="w-full max-w-sm">
            <StaticLink href={`/brain/${next.id}`}>{t("streak.welcomeButton")}</StaticLink>
          </Button>
        )}
      </section>

      <section aria-labelledby="all-brain-heading" className="flex flex-col gap-3">
        <h2 id="all-brain-heading" className="font-display text-2xl font-bold">
          {t("home.allGames")}
        </h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3">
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
