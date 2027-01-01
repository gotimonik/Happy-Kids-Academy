"use client";

import { Emoji } from "@/components/shared/emoji";
import { getWorldItem, sizeInWorld } from "@/lib/world/world-items";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useWorldStore } from "@/store/world-store";

/** What the child has built, standing on the hills behind every screen. */
export function WorldInBackground() {
  const placed = useWorldStore((state) => state.placed);
  const hydrated = useStoreHydrated(useWorldStore);
  if (!hydrated) return null;
  return placed.map((item) => (
    <span
      key={item.id}
      className="absolute -translate-x-1/2 leading-none dark:brightness-[0.35]"
      style={{
        left: `${item.x}%`,
        bottom: `${item.y}%`,
        fontSize: `${sizeInWorld(item.kind, item.y)}rem`,
        zIndex: 100 - Math.round(item.y),
      }}
    >
      <Emoji>{getWorldItem(item.kind)?.art ?? ""}</Emoji>
    </span>
  ));
}
