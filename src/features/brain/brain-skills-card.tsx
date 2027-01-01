"use client";

import { Progress } from "@/components/ui/progress";
import { BRAIN_GAMES, MAX_BRAIN_LEVEL } from "@/lib/brain/brain-games";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useBrainStore } from "@/store/brain-store";

/** Grown-ups' view of the Brain Gym: the level reached in each skill. */
export function BrainSkillsCard() {
  const hydrated = useStoreHydrated(useBrainStore);
  const levels = useBrainStore((state) => state.levels);
  const workouts = useBrainStore((state) => state.workoutsCompleted);
  if (!hydrated) return null;

  return (
    <section aria-labelledby="brain-skills-heading" className="rounded-3xl bg-card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="brain-skills-heading" className="font-display text-xl font-bold">
          Brain Gym
        </h2>
        <span className="text-sm font-bold text-muted-foreground">
          {workouts} {workouts === 1 ? "workout" : "workouts"} done
        </span>
      </div>
      <ul className="mt-3 flex flex-col gap-3">
        {BRAIN_GAMES.map((game) => {
          const level = levels[game.id];
          return (
            <li key={game.id} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3">
              <span className="text-sm font-extrabold">{game.skill}</span>
              <Progress
                value={((level ?? 0) / MAX_BRAIN_LEVEL) * 100}
                indicatorStyle={{ backgroundColor: game.color }}
                aria-label={`${game.skill}: ${level ? `level ${level} of ${MAX_BRAIN_LEVEL}` : "not played yet"}`}
              />
              <span className="w-16 text-right text-sm font-bold text-muted-foreground">
                {level ? `Level ${level}` : "Not yet"}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">
        Puzzles get harder when your child does well and easier when they struggle. Levels show practice in these games,
        not a measure of intelligence.
      </p>
    </section>
  );
}
