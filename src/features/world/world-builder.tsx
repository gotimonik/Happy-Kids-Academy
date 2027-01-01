"use client";

import { Archive } from "lucide-react";
import { useRef, useState } from "react";
import { CoinPill } from "@/components/shared/coin-pill";
import { Emoji } from "@/components/shared/emoji";
import { Hills } from "@/components/shared/hills";
import { ShopGrid } from "@/components/shared/shop-grid";
import { Skeleton } from "@/components/shared/skeleton-card";
import { playOops, playPop } from "@/lib/audio/sounds";
import { useTranslation } from "@/lib/i18n/use-translation";
import type { ShopItem } from "@/lib/pet/pets";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { cn } from "@/lib/utils";
import { clampToWorld, getWorldItem, sizeInWorld, WORLD_ITEMS } from "@/lib/world/world-items";
import { useProgressStore } from "@/store/progress-store";
import { useWorldStore, type PlacedItem } from "@/store/world-store";

/** The hills fill the lower part of the picture; the rest is sky. */
const HILLS_HEIGHT = 0.72;
const ARROWS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-3, 0],
  ArrowRight: [3, 0],
  ArrowUp: [0, 3],
  ArrowDown: [0, -3],
};

function WorldPiece({
  item,
  selected,
  toWorld,
  onSelect,
}: {
  item: PlacedItem;
  selected: boolean;
  toWorld: (clientX: number, clientY: number) => { x: number; y: number };
  onSelect: () => void;
}) {
  const move = useWorldStore((state) => state.move);
  // Dragging stays local and is saved once on letting go, so storage isn't written on every pixel.
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const grab = useRef({ x: 0, y: 0 });
  const info = getWorldItem(item.kind);
  const { x, y } = drag ?? item;

  function finish() {
    if (drag) move(item.id, drag.x, drag.y);
    setDrag(null);
  }

  return (
    <button
      type="button"
      data-own-sound
      aria-label={info?.name ?? item.kind}
      aria-pressed={selected}
      className={cn(
        "absolute -translate-x-1/2 touch-none select-none rounded-2xl leading-none",
        "focus-visible:outline-2 focus-visible:outline-ring",
        selected && "bg-white/50 ring-4 ring-white",
      )}
      style={{
        left: `${x}%`,
        bottom: `${y}%`,
        fontSize: `${sizeInWorld(item.kind, y)}rem`,
        zIndex: drag ? 200 : 100 - Math.round(y),
      }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        const at = toWorld(event.clientX, event.clientY);
        grab.current = { x: at.x - item.x, y: at.y - item.y };
        setDrag({ x: item.x, y: item.y });
        playPop();
        onSelect();
      }}
      onPointerMove={(event) => {
        if (!drag) return;
        const at = toWorld(event.clientX, event.clientY);
        setDrag(clampToWorld(at.x - grab.current.x, at.y - grab.current.y));
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onFocus={onSelect}
      onKeyDown={(event) => {
        const step = ARROWS[event.key];
        if (!step) return;
        event.preventDefault();
        move(item.id, item.x + step[0], item.y + step[1]);
      }}
    >
      <Emoji className="drop-3d pointer-events-none">{info?.art ?? ""}</Emoji>
    </button>
  );
}

export function WorldBuilder() {
  const placed = useWorldStore((state) => state.placed);
  const box = useWorldStore((state) => state.box);
  const place = useWorldStore((state) => state.place);
  const putAway = useWorldStore((state) => state.putAway);
  const coins = useProgressStore((state) => state.coins);
  const worldHydrated = useStoreHydrated(useWorldStore);
  const progressHydrated = useStoreHydrated(useProgressStore);
  const { speak } = useSpeechSynthesis();
  const t = useTranslation();
  const hillsRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [message, setMessage] = useState<"noCoins" | "full" | null>(null);

  if (!worldHydrated || !progressHydrated) {
    return <Skeleton className="mx-auto h-96 w-full max-w-2xl rounded-3xl" />;
  }

  function toWorld(clientX: number, clientY: number) {
    const rect = hillsRef.current?.getBoundingClientRect();
    if (!rect) return { x: 50, y: 20 };
    return { x: ((clientX - rect.left) / rect.width) * 100, y: ((rect.bottom - clientY) / rect.height) * 100 };
  }

  function pick(item: ShopItem) {
    const result = place(item);
    if (result !== "placed") {
      playOops();
      setMessage(result === "full" ? "full" : "noCoins");
      return;
    }
    setMessage(null);
    playPop();
    // On small phones the shelf can push the hills off screen: bring them back to see where it landed.
    hillsRef.current?.parentElement?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    void speak(item.name);
    setSelected(useWorldStore.getState().placed.at(-1)?.id ?? null);
  }

  const hint = message ? t(`world.${message}`) : placed.length > 0 ? t("world.drag") : t("world.start");

  return (
    // On wide screens the shelf sits beside the hills, so both are always in view.
    <div className="mx-auto grid w-full max-w-2xl items-start gap-4 lg:max-w-none lg:grid-cols-[1fr_22rem] lg:gap-6">
      <div className="flex flex-col gap-4">
        <div
          className="panel-3d relative h-64 scroll-mt-20 overflow-hidden sm:h-80 lg:h-[28rem] rounded-3xl bg-gradient-to-b from-[#bfe3ff] to-[#eaf6ff] dark:from-[#17204a] dark:to-[#2b3a75]"
          onPointerDown={(event) => {
            if (!(event.target as HTMLElement).closest("button")) setSelected(null);
          }}
        >
          <div ref={hillsRef} className="absolute inset-x-0 bottom-0" style={{ height: `${HILLS_HEIGHT * 100}%` }}>
            <Hills id="world-hill" />
            {placed.map((item) => (
              <WorldPiece
                key={item.id}
                item={item}
                selected={selected === item.id}
                toWorld={toWorld}
                onSelect={() => {
                  setSelected(item.id);
                  setMessage(null);
                }}
              />
            ))}
          </div>
          <span className="absolute right-3 top-3">
            <CoinPill />
          </span>
          {selected !== null && (
            <button
              type="button"
              onClick={() => {
                putAway(selected);
                setSelected(null);
              }}
              className="panel-3d absolute left-3 top-3 inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-extrabold active:scale-95"
            >
              <Archive className="size-5" aria-hidden="true" />
              {t("world.putAway")}
            </button>
          )}
        </div>

        <p role="status" className="text-center text-base font-extrabold">
          {hint}
        </p>
      </div>

      <ShopGrid items={WORLD_ITEMS} coins={coins} owned={box} onPick={pick} />
    </div>
  );
}
