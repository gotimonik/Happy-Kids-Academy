"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const DAILY_LIMITS = [0, 15, 30, 45, 60] as const;

interface ParentControlsStore {
  /** Minutes of play a day for each child; 0 is no limit. */
  readonly dailyLimit: number;
  setDailyLimit: (minutes: number) => void;
  readonly reminderOn: boolean;
  /** 24-hour `HH:MM`, on the phone's own clock. */
  readonly reminderTime: string;
  setReminder: (on: boolean, time: string) => void;
}

/** Choices only grown-ups make. Shared by every child on the phone. */
export const useParentControlsStore = create<ParentControlsStore>()(
  persist(
    (set) => ({
      dailyLimit: 0,
      setDailyLimit: (dailyLimit) => set({ dailyLimit }),
      reminderOn: false,
      reminderTime: "17:00",
      setReminder: (reminderOn, reminderTime) => set({ reminderOn, reminderTime }),
    }),
    { name: "hka-parent-controls" },
  ),
);
