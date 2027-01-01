"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { childStorage } from "@/lib/children/child-storage";
import { localDateKey } from "@/lib/date/local-date-key";

interface PlayTimeStore {
  /** The local day the numbers below belong to. */
  readonly day: string | null;
  readonly seconds: number;
  /** Set when a grown-up gives more time: play is allowed up to this many seconds today, whatever the limit. */
  readonly allowedSeconds: number;
  addSeconds: (seconds: number) => void;
  giveExtra: (minutes: number) => void;
}

/**
 * How long this child has played today, for the grown-ups' daily limit.
 * "Reset Progress" leaves it alone on purpose, or it would be a way around the limit.
 */
export const usePlayTimeStore = create<PlayTimeStore>()(
  persist(
    (set) => {
      const today = (state: PlayTimeStore) => {
        const day = localDateKey();
        return state.day === day ? state : { day, seconds: 0, allowedSeconds: 0 };
      };
      return {
        day: null,
        seconds: 0,
        allowedSeconds: 0,
        addSeconds: (seconds) =>
          set((state) => {
            const now = today(state);
            return { day: now.day, seconds: now.seconds + seconds, allowedSeconds: now.allowedSeconds };
          }),
        giveExtra: (minutes) =>
          set((state) => {
            const now = today(state);
            return { day: now.day, seconds: now.seconds, allowedSeconds: now.seconds + minutes * 60 };
          }),
      };
    },
    { ...childStorage("hka-play-time") },
  ),
);
