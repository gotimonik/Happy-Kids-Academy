"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const DAILY_LIMITS = [0, 15, 30, 45, 60] as const;

interface ParentControlsStore {
  /** Minutes of play a day for each child; 0 is no limit. */
  readonly dailyLimit: number;
  setDailyLimit: (minutes: number) => void;
}

/** Choices only grown-ups make. Shared by every child on the phone. */
export const useParentControlsStore = create<ParentControlsStore>()(
  persist(
    (set) => ({
      dailyLimit: 0,
      setDailyLimit: (dailyLimit) => set({ dailyLimit }),
    }),
    { name: "hka-parent-controls" },
  ),
);
