"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CoinPill } from "@/components/shared/coin-pill";
import { Emoji } from "@/components/shared/emoji";
import { ShopGrid } from "@/components/shared/shop-grid";
import { Skeleton } from "@/components/shared/skeleton-card";
import { Progress } from "@/components/ui/progress";
import { playOops, playPop, playWin } from "@/lib/audio/sounds";
import { useTranslation } from "@/lib/i18n/use-translation";
import {
  FOODS,
  getPetKind,
  growthPoints,
  isPetBedtime,
  OUTFITS,
  PET_LINES,
  petStage,
  randomLine,
  type ShopItem,
} from "@/lib/pet/pets";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { cn } from "@/lib/utils";
import { useActivityStore } from "@/store/activity-store";
import { usePetStore } from "@/store/pet-store";
import { useProgressStore } from "@/store/progress-store";
import { AdoptPet } from "./adopt-pet";
import { PetAvatar } from "./pet-avatar";

const SLEEP_LINE = "Zzz… sweet dreams…";
const NO_COINS_LINE = "Let's play a game to get more coins!";

interface Reaction {
  readonly id: number;
  /** What floats up from the pet: hearts, or the food it just ate. */
  readonly art: string;
}

function PetHome({ onChangePet }: { onChangePet: () => void }) {
  const kind = usePetStore((state) => state.kind) as string;
  const name = usePetStore((state) => state.name);
  const adoptedAt = usePetStore((state) => state.adoptedAt);
  const meals = usePetStore((state) => state.meals);
  const outfits = usePetStore((state) => state.outfits);
  const wearing = usePetStore((state) => state.wearing);
  const feed = usePetStore((state) => state.feed);
  const wear = usePetStore((state) => state.wear);
  const total = useActivityStore((state) => state.total);
  const coins = useProgressStore((state) => state.coins);
  const { speak } = useSpeechSynthesis();
  const t = useTranslation();

  const [shelf, setShelf] = useState<"food" | "outfits">("food");
  // Asleep in the evening until tapped; then it stays up for this visit.
  const [asleep, setAsleep] = useState(() => isPetBedtime());
  const [line, setLine] = useState<string>(asleep ? SLEEP_LINE : (PET_LINES.hello[0] as string));
  const [reactions, setReactions] = useState<readonly Reaction[]>([]);
  const nextId = useRef(0);

  const { stage, next, progress } = petStage(growthPoints(total - adoptedAt, meals));
  const pet = getPetKind(kind);

  const say = useCallback(
    (text: string) => {
      setLine(text);
      void speak(text, { pitch: 1.35 });
    },
    [speak],
  );

  function react(art: string) {
    const id = nextId.current;
    nextId.current += 1;
    setReactions((current) => [...current.slice(-5), { id, art }]);
  }

  // Say hello once on arriving.
  const helloRef = useRef(() => say(asleep ? SLEEP_LINE : randomLine("hello")));
  useEffect(() => {
    const timer = setTimeout(() => helloRef.current(), 400);
    return () => clearTimeout(timer);
  }, []);

  function cantAfford() {
    playOops();
    say(NO_COINS_LINE);
  }

  function pickFood(food: ShopItem) {
    setAsleep(false);
    if (!feed(food)) return cantAfford();
    playPop();
    react(food.art);
    say(randomLine("yum"));
  }

  function pickOutfit(outfit: ShopItem) {
    setAsleep(false);
    const takingOff = wearing === outfit.id;
    if (!wear(outfit)) return cantAfford();
    playWin();
    if (!takingOff) {
      react("💖");
      say(randomLine("dressed"));
    }
  }

  return (
    // Side by side on wide screens, so the pet stays in view while it's fed and dressed.
    <div className="mx-auto grid w-full max-w-md items-start gap-4 lg:max-w-4xl lg:grid-cols-2 lg:gap-6">
      <div className="flex flex-col gap-4">
        <div
          className="panel-3d relative flex h-72 flex-col lg:h-96 items-center justify-end overflow-hidden rounded-3xl pb-6"
          style={{
            background: `radial-gradient(45% 10% at 50% 88%, rgb(20 30 70 / 0.2), transparent 75%), radial-gradient(circle at 50% 55%, var(--card), color-mix(in srgb, ${pet.color} 38%, var(--card)))`,
          }}
        >
          <p
            aria-live="polite"
            className="absolute left-3 top-3 max-w-[62%] rounded-2xl rounded-bl-sm bg-card px-3.5 py-2 text-base font-extrabold shadow-md"
          >
            {line}
          </p>
          <span className="absolute right-3 top-3">
            <CoinPill />
          </span>

          <button
            type="button"
            data-own-sound
            aria-label={`Pet ${name}`}
            onClick={() => {
              playPop();
              setAsleep(false);
              react("💖");
              say(randomLine("tapped"));
            }}
            className="tilt-3d relative rounded-full focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span
              // A new key replays the happy hop.
              key={reactions.length === 0 ? "still" : reactions[reactions.length - 1]?.id}
              className={cn("block leading-none", reactions.length > 0 ? "animate-pet-hop" : "animate-breathe")}
              style={{ fontSize: `${9.5 * stage.scale}rem` }}
            >
              <PetAvatar kind={kind} wearing={wearing} asleep={asleep} />
            </span>
            {reactions.map((reaction) => (
              <span
                key={reaction.id}
                aria-hidden="true"
                className="animate-float-away pointer-events-none absolute left-1/2 top-1/4 text-5xl leading-none"
                style={{ marginLeft: `${((reaction.id * 37) % 90) - 60}px` }}
              >
                <Emoji>{reaction.art}</Emoji>
              </span>
            ))}
          </button>
        </div>

        <div className="panel-3d flex items-center gap-3 rounded-2xl px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xl font-bold leading-tight">
              {name} <span className="text-base text-muted-foreground">• {stage.name}</span>
            </p>
            <Progress
              value={progress * 100}
              className="mt-1.5 h-3"
              indicatorStyle={{ backgroundColor: pet.color }}
              aria-label={next ? `Growing into ${next.name}` : "Fully grown"}
            />
          </div>
          <button
            type="button"
            onClick={onChangePet}
            className="h-10 shrink-0 rounded-full bg-secondary px-4 text-sm font-extrabold active:scale-95"
          >
            {t("pet.change")}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div role="radiogroup" aria-label={t("pet.title")} className="grid grid-cols-2 gap-3">
          {(
            [
              { id: "food", art: "🍎", label: t("pet.feed") },
              { id: "outfits", art: "🎩", label: t("pet.dress") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="radio"
              aria-checked={shelf === tab.id}
              onClick={() => setShelf(tab.id)}
              className={cn(
                "flex h-11 items-center justify-center gap-2 rounded-2xl font-display text-base font-bold transition-transform active:scale-95",
                shelf === tab.id ? "block-3d text-white" : "panel-3d",
              )}
              style={shelf === tab.id ? ({ "--block": pet.color } as React.CSSProperties) : undefined}
            >
              <span aria-hidden="true" className="text-2xl leading-none">
                <Emoji>{tab.art}</Emoji>
              </span>
              {tab.label}
            </button>
          ))}
        </div>

        {shelf === "food" ? (
          <ShopGrid key="food" items={FOODS} coins={coins} onPick={pickFood} />
        ) : (
          <ShopGrid
            key="outfits"
            items={OUTFITS}
            coins={coins}
            owned={outfits}
            selected={wearing}
            onPick={pickOutfit}
          />
        )}
      </div>
    </div>
  );
}

export function PetPageClient() {
  const petHydrated = useStoreHydrated(usePetStore);
  const progressHydrated = useStoreHydrated(useProgressStore);
  const activityHydrated = useStoreHydrated(useActivityStore);
  const kind = usePetStore((state) => state.kind);
  const [choosing, setChoosing] = useState(false);

  if (!petHydrated || !progressHydrated || !activityHydrated) {
    return <Skeleton className="mx-auto h-96 w-full max-w-md rounded-3xl" />;
  }
  if (kind === null || choosing) return <AdoptPet onDone={() => setChoosing(false)} />;
  return <PetHome onChangePet={() => setChoosing(true)} />;
}
