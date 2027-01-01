"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { childStorage } from "@/lib/children/child-storage";
import type { ShopItem } from "@/lib/pet/pets";
import { useActivityStore } from "./activity-store";
import { useProgressStore } from "./progress-store";

interface PetStore {
  /** `null` until the child has chosen a pet. */
  readonly kind: string | null;
  readonly name: string;
  /** `total` in the activity store when the pet was adopted, so it starts out as a baby. */
  readonly adoptedAt: number;
  readonly meals: number;
  readonly outfits: readonly string[];
  readonly wearing: string | null;
  adopt: (kind: string, name: string) => void;
  /** Pays for a meal. `false` if there aren't enough coins. */
  feed: (food: ShopItem) => boolean;
  /** Puts an outfit on or takes it off, buying it first if needed. `false` if there aren't enough coins. */
  wear: (outfit: ShopItem) => boolean;
  resetAll: () => void;
}

const INITIAL = { kind: null, name: "", adoptedAt: 0, meals: 0, outfits: [], wearing: null } as const;

export const usePetStore = create<PetStore>()(
  persist(
    (set, get) => ({
      ...INITIAL,
      adopt: (kind, name) =>
        // Changing pets keeps what was bought and how much it has grown.
        set((state) => ({
          kind,
          name,
          adoptedAt: state.kind === null ? useActivityStore.getState().total : state.adoptedAt,
        })),
      feed: (food) => {
        if (!useProgressStore.getState().spendCoins(food.price)) return false;
        set((state) => ({ meals: state.meals + 1 }));
        return true;
      },
      wear: (outfit) => {
        const { outfits, wearing } = get();
        if (!outfits.includes(outfit.id)) {
          if (!useProgressStore.getState().spendCoins(outfit.price)) return false;
          set({ outfits: [...outfits, outfit.id], wearing: outfit.id });
          return true;
        }
        set({ wearing: wearing === outfit.id ? null : outfit.id });
        return true;
      },
      resetAll: () => set({ ...INITIAL }),
    }),
    { ...childStorage("hka-pet") },
  ),
);
