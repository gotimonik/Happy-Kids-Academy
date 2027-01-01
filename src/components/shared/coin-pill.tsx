"use client";

import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useProgressStore } from "@/store/progress-store";
import { Emoji } from "./emoji";

/** How many coins the child has, shown wherever they can be spent. */
export function CoinPill() {
  const coins = useProgressStore((state) => state.coins);
  const hydrated = useStoreHydrated(useProgressStore);
  return (
    <span
      aria-label={`${coins} coins`}
      className="panel-3d inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-base font-extrabold"
    >
      <span aria-hidden="true" className="text-xl leading-none">
        <Emoji>🪙</Emoji>
      </span>
      {hydrated ? coins : "–"}
    </span>
  );
}
