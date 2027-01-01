"use client";

import { Check } from "lucide-react";
import type { ShopItem } from "@/lib/pet/pets";
import { cn } from "@/lib/utils";
import { Emoji } from "./emoji";

/** A shelf of things to get with coins. Owned things show a tick instead of a price. */
export function ShopGrid({
  items,
  coins,
  owned = [],
  selected = null,
  onPick,
}: {
  items: readonly ShopItem[];
  coins: number;
  owned?: readonly string[];
  selected?: string | null;
  onPick: (item: ShopItem) => void;
}) {
  return (
    <div className="stagger-in grid grid-cols-4 gap-2.5">
      {items.map((item) => {
        const isOwned = owned.includes(item.id);
        const canAfford = isOwned || coins >= item.price;
        return (
          <button
            key={item.id}
            type="button"
            data-own-sound
            onClick={() => onPick(item)}
            aria-pressed={selected === item.id || undefined}
            aria-label={isOwned ? item.name : `${item.name}, ${item.price} coins`}
            className={cn(
              "tilt-3d panel-3d flex flex-col items-center gap-1 rounded-2xl border-[3px] border-transparent px-1 pb-1.5 pt-2",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              selected === item.id && "border-success",
            )}
          >
            <span className={cn("text-[2.6rem] leading-none", !canAfford && "opacity-45")}>
              <Emoji className="drop-3d">{item.art}</Emoji>
            </span>
            <span className="flex h-5 items-center gap-0.5 text-sm font-extrabold">
              {isOwned ? (
                <Check className="size-4 text-success" strokeWidth={4} aria-hidden="true" />
              ) : (
                <>
                  <Emoji>🪙</Emoji>
                  {item.price}
                </>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
