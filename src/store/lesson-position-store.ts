"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { childStorage } from "@/lib/children/child-storage";
import type { CategorySlug } from "@/types/category";

interface LessonPositionStore {
  /** The card each lesson was left on, so a child picks up where they stopped instead of at card 1. */
  readonly positions: Partial<Record<CategorySlug, number>>;
  setPosition: (category: CategorySlug, index: number) => void;
  resetAll: () => void;
}

export const useLessonPositionStore = create<LessonPositionStore>()(
  persist(
    (set) => ({
      positions: {},
      setPosition: (category, index) => set((state) => ({ positions: { ...state.positions, [category]: index } })),
      resetAll: () => set({ positions: {} }),
    }),
    { ...childStorage("hka-lesson-position") },
  ),
);
