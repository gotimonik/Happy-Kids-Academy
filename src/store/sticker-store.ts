"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { localDateKey } from "@/lib/date/local-date-key";
import { nextSticker, type Sticker } from "@/lib/stickers/albums";
import { useTodaysActivity } from "./activity-store";
import { useProgressStore } from "./progress-store";

const BOX_COINS = 5;
/** Given instead of a sticker once the book is full. */
const FULL_BOOK_COINS = 20;

export interface BoxPrize {
  readonly sticker: Sticker | null;
  readonly coins: number;
}

interface StickerStore {
  readonly stickers: readonly string[];
  readonly openedDay: string | null;
  readonly openedCount: number;
  openBox: () => BoxPrize;
  resetAll: () => void;
}

const INITIAL = { stickers: [], openedDay: null, openedCount: 0 } as const;

export const useStickerStore = create<StickerStore>()(
  persist(
    (set, get) => ({
      ...INITIAL,
      openBox: () => {
        const today = localDateKey();
        const { stickers, openedDay, openedCount } = get();
        const sticker = nextSticker(stickers);
        const coins = sticker ? BOX_COINS : FULL_BOOK_COINS;
        set({
          stickers: sticker ? [...stickers, sticker.art] : stickers,
          openedDay: today,
          openedCount: openedDay === today ? openedCount + 1 : 1,
        });
        useProgressStore.getState().addCoins(coins);
        return { sticker, coins };
      },
      resetAll: () => set({ ...INITIAL }),
    }),
    { name: "hka-stickers" },
  ),
);

export type BoxState = "locked" | "ready" | "opened";

/** Today's box: locked until something is finished, then ready, then opened until tomorrow. */
export function useBoxState(): BoxState {
  const activity = useTodaysActivity();
  const openedDay = useStickerStore((state) => state.openedDay);
  const openedCount = useStickerStore((state) => state.openedCount);
  const openedToday = openedDay === localDateKey() ? openedCount : 0;
  const earned = Object.values(activity).some((list) => list.length > 0) ? 1 : 0;
  if (openedToday < earned) return "ready";
  return earned === 0 ? "locked" : "opened";
}
