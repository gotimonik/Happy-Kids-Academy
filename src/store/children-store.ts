"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { eraseChildData, FIRST_CHILD_ID } from "@/lib/children/child-storage";

export interface Child {
  readonly id: string;
  /** Empty until a grown-up fills it in. */
  readonly name: string;
  readonly art: string;
}

export const MAX_CHILDREN = 4;
export const CHILD_PICTURES = ["🧒", "👧", "👦", "👶", "🦁", "🐰", "🦄", "🐯", "🚀", "🌈"] as const;

interface ChildrenStore {
  readonly children: readonly Child[];
  readonly nextNumber: number;
  add: (name: string, art: string) => void;
  edit: (id: string, name: string, art: string) => void;
  /** Also erases everything that child has done. */
  remove: (id: string) => void;
}

/** Who uses the app on this phone. Shared by everyone, and never leaves the device. */
export const useChildrenStore = create<ChildrenStore>()(
  persist(
    (set) => ({
      children: [{ id: FIRST_CHILD_ID, name: "", art: CHILD_PICTURES[0] }],
      nextNumber: 2,
      add: (name, art) =>
        set((state) =>
          state.children.length >= MAX_CHILDREN
            ? state
            : {
                children: [...state.children, { id: `c${state.nextNumber}`, name, art }],
                nextNumber: state.nextNumber + 1,
              },
        ),
      edit: (id, name, art) =>
        set((state) => ({
          children: state.children.map((child) => (child.id === id ? { ...child, name, art } : child)),
        })),
      remove: (id) => {
        eraseChildData(id);
        set((state) => ({ children: state.children.filter((child) => child.id !== id) }));
      },
    }),
    { name: "hka-children" },
  ),
);
