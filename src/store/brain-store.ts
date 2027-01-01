"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { childStorage } from "@/lib/children/child-storage";
import { nextLevel, todaysWorkout, type BrainGameId } from "@/lib/brain/brain-games";
import { localDateKey } from "@/lib/date/local-date-key";
import { useActivityStore } from "./activity-store";
import { useProgressStore } from "./progress-store";

/** Extra coins for finishing all of today's workout. */
export const WORKOUT_BONUS_COINS = 15;
const COINS_PER_POINT = 2;

export interface BrainResult {
  readonly score: number;
  readonly rounds: number;
  readonly coins: number;
  readonly levelBefore: number;
  readonly levelAfter: number;
  /** True only on the game that completes today's workout. */
  readonly finishedWorkout: boolean;
}

interface BrainStore {
  readonly levels: Partial<Record<BrainGameId, number>>;
  /** The local day `doneToday` belongs to. */
  readonly day: string | null;
  readonly doneToday: readonly BrainGameId[];
  readonly workoutsCompleted: number;
  /** Saves a finished set: adjusts the level, pays coins, and ticks it off today's workout. */
  recordResult: (game: BrainGameId, score: number, rounds: number) => BrainResult;
  resetAll: () => void;
}

const INITIAL = { levels: {}, day: null, doneToday: [], workoutsCompleted: 0 } as const;

export const useBrainStore = create<BrainStore>()(
  persist(
    (set, get) => ({
      ...INITIAL,
      recordResult: (game, score, rounds) => {
        const today = localDateKey();
        const { levels, day, doneToday, workoutsCompleted } = get();
        const before = day === today ? doneToday : [];
        const after = before.includes(game) ? before : [...before, game];
        const isComplete = (done: readonly BrainGameId[]) => todaysWorkout(today).every(({ id }) => done.includes(id));
        const finishedWorkout = isComplete(after) && !isComplete(before);

        const levelBefore = levels[game] ?? 1;
        const levelAfter = nextLevel(levelBefore, score, rounds);
        const coins = score * COINS_PER_POINT + (finishedWorkout ? WORKOUT_BONUS_COINS : 0);

        set({
          levels: { ...levels, [game]: levelAfter },
          day: today,
          doneToday: after,
          workoutsCompleted: workoutsCompleted + (finishedWorkout ? 1 : 0),
        });
        useActivityStore.getState().recordActivity("think", game);
        if (coins > 0) useProgressStore.getState().addCoins(coins);
        return { score, rounds, coins, levelBefore, levelAfter, finishedWorkout };
      },
      resetAll: () => set({ ...INITIAL }),
    }),
    { ...childStorage("hka-brain") },
  ),
);

/** Which games have been finished today; empty again once the day changes. */
export function useDoneToday(): readonly BrainGameId[] {
  const day = useBrainStore((state) => state.day);
  const doneToday = useBrainStore((state) => state.doneToday);
  return day === localDateKey() ? doneToday : [];
}
