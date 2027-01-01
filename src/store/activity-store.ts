"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { childStorage } from "@/lib/children/child-storage";
import { localDateKey } from "@/lib/date/local-date-key";

/** The three kinds of thing a child can do, matching the stops in Today's Adventure. */
export const ACTIVITY_KINDS = ["learn", "play", "think"] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

interface ActivityStore {
  /** The local day `today` belongs to. */
  readonly day: string | null;
  /** What's been finished today, e.g. `{ learn: ["animals"], play: ["memory"] }`. */
  readonly today: Partial<Record<ActivityKind, readonly string[]>>;
  /** Everything ever finished. This is what makes the pet grow. */
  readonly total: number;
  /** Call when a child finishes something: a quiz, a game, a puzzle set, a stretch of a lesson. */
  recordActivity: (kind: ActivityKind, id: string) => void;
  resetAll: () => void;
}

const INITIAL = { day: null, today: {}, total: 0 } as const;

export const useActivityStore = create<ActivityStore>()(
  persist(
    (set, get) => ({
      ...INITIAL,
      recordActivity: (kind, id) => {
        const now = localDateKey();
        const { day, today, total } = get();
        const current = day === now ? today : {};
        const list = current[kind] ?? [];
        set({
          day: now,
          today: { ...current, [kind]: list.includes(id) ? list : [...list, id] },
          total: total + 1,
        });
      },
      resetAll: () => set({ ...INITIAL }),
    }),
    { ...childStorage("hka-activity") },
  ),
);

const NOTHING: ActivityStore["today"] = {};

/** What's been finished today; empty again once the day changes. */
export function useTodaysActivity(): ActivityStore["today"] {
  const day = useActivityStore((state) => state.day);
  const today = useActivityStore((state) => state.today);
  return day === localDateKey() ? today : NOTHING;
}
