"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { childStorage } from "@/lib/children/child-storage";
import type { ShopItem } from "@/lib/pet/pets";
import { clampToWorld, MAX_PLACED } from "@/lib/world/world-items";
import { useProgressStore } from "./progress-store";

export interface PlacedItem {
  readonly id: number;
  readonly kind: string;
  readonly x: number;
  readonly y: number;
}

export type PlaceResult = "placed" | "full" | "no-coins";

interface WorldStore {
  readonly placed: readonly PlacedItem[];
  /** Kinds taken off the hills. They're still the child's, and free to put back. */
  readonly box: readonly string[];
  readonly nextId: number;
  /** Puts one on the hills, from the box if there's one there, otherwise buying it. */
  place: (item: ShopItem) => PlaceResult;
  move: (id: number, x: number, y: number) => void;
  putAway: (id: number) => void;
  resetAll: () => void;
}

const INITIAL = { placed: [], box: [], nextId: 1 } as const;

export const useWorldStore = create<WorldStore>()(
  persist(
    (set, get) => ({
      ...INITIAL,
      place: (item) => {
        const { placed, box, nextId } = get();
        if (placed.length >= MAX_PLACED) return "full";
        const inBox = box.indexOf(item.id);
        if (inBox < 0 && !useProgressStore.getState().spendCoins(item.price)) return "no-coins";
        // Spread new things out so they don't land on top of each other.
        const spot = clampToWorld(15 + ((nextId * 37) % 71), 10 + ((nextId * 17) % 31));
        set({
          placed: [...placed, { id: nextId, kind: item.id, ...spot }],
          box: box.filter((_, index) => index !== inBox),
          nextId: nextId + 1,
        });
        return "placed";
      },
      move: (id, x, y) =>
        set((state) => ({
          placed: state.placed.map((item) => (item.id === id ? { ...item, ...clampToWorld(x, y) } : item)),
        })),
      putAway: (id) =>
        set((state) => {
          const item = state.placed.find((entry) => entry.id === id);
          if (!item) return state;
          return { placed: state.placed.filter((entry) => entry.id !== id), box: [...state.box, item.kind] };
        }),
      resetAll: () => set({ ...INITIAL }),
    }),
    { ...childStorage("hka-world") },
  ),
);
