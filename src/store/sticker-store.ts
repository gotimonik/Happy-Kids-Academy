"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { childStorage } from "@/lib/children/child-storage";
import { localDateKey } from "@/lib/date/local-date-key";
import { themeFor } from "@/lib/themes/themes";
import { nextSticker, type Sticker } from "@/lib/stickers/albums";
import { ACTIVITY_KINDS, useTodaysActivity } from "./activity-store";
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
        const sticker = nextSticker(stickers, themeFor(today).stickers);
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
    { ...childStorage("hka-stickers") },
  ),
);

export type BoxState = "locked" | "ready" | "opened";

/** Today's box: locked until the next one is earned, ready to open, or all opened until tomorrow. */
export function useBoxState(): BoxState {
  const activity = useTodaysActivity();
  const openedDay = useStickerStore((state) => state.openedDay);
  const openedCount = useStickerStore((state) => state.openedCount);
  const openedToday = openedDay === localDateKey() ? openedCount : 0;
  // One box for finishing anything at all, and a second for the whole of Today's Adventure.
  const kindsDone = ACTIVITY_KINDS.filter((kind) => (activity[kind]?.length ?? 0) > 0).length;
  const earned = kindsDone === 0 ? 0 : kindsDone < ACTIVITY_KINDS.length ? 1 : 2;
  if (openedToday < earned) return "ready";
  return earned === 2 ? "opened" : "locked";
}
