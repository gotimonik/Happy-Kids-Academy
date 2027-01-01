"use client";

import { Check, Lock } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { ConfettiOverlay } from "@/components/shared/confetti-overlay";
import { Emoji } from "@/components/shared/emoji";
import { StaticLink } from "@/components/shared/static-link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { playFanfare, playPop } from "@/lib/audio/sounds";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { cn } from "@/lib/utils";
import { useActivityStore, useTodaysActivity } from "@/store/activity-store";
import { useBoxState, useStickerStore, type BoxPrize } from "@/store/sticker-store";

const COLOR = "#00959B";

/**
 * The daily surprise box. Finishing any activity unlocks one, and finishing
 * the whole adventure unlocks another; each gives a sticker the child
 * doesn't have yet. Free, at most two a day, and the same
 * kind of prize every time: a small thank-you, not a game of chance.
 */
export function SurpriseBox({
  showBookLink = true,
  compact = false,
  onWon,
}: {
  showBookLink?: boolean;
  /** Just the box, for the end of the adventure path. */
  compact?: boolean;
  /** Told which sticker came out, so the book can turn to its page. */
  onWon?: (art: string) => void;
}) {
  const stickersHydrated = useStoreHydrated(useStickerStore);
  const activityHydrated = useStoreHydrated(useActivityStore);
  const box = useBoxState();
  const openBox = useStickerStore((state) => state.openBox);
  const { speak } = useSpeechSynthesis();
  const t = useTranslation();
  const [open, setOpen] = useState(false);
  const [prize, setPrize] = useState<BoxPrize | null>(null);
  const state = stickersHydrated && activityHydrated ? box : "locked";

  const activity = useTodaysActivity();
  const startedToday = Object.values(activity).some((list) => list.length > 0);
  const message = {
    locked: startedToday ? t("box.lockedSecond") : t("box.locked"),
    ready: t("box.ready"),
    opened: t("box.opened"),
  }[state];

  function unwrap() {
    if (prize) return;
    const won = openBox();
    setPrize(won);
    playPop();
    playFanfare();
    if (won.sticker) {
      onWon?.(won.sticker.art);
      void speak(`${won.sticker.name}!`);
    }
  }

  function press() {
    if (state !== "ready") return void speak(message);
    playPop();
    setPrize(null);
    setOpen(true);
  }

  return (
    <>
      {compact ? (
        <button
          type="button"
          data-own-sound={state === "ready" ? true : undefined}
          onClick={press}
          aria-label={`${t("box.title")}. ${message}`}
          className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl text-[3rem] min-[360px]:size-16 min-[360px]:text-[3.5rem] leading-none focus-visible:outline-2 focus-visible:outline-ring active:scale-90"
        >
          <span aria-hidden="true" className={state === "ready" ? "animate-box-shake" : undefined}>
            <Emoji className={cn("drop-3d", state !== "ready" && "opacity-70 saturate-50")}>🎁</Emoji>
          </span>
          {state !== "ready" && (
            <span
              aria-hidden="true"
              className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full border-[3px] border-card text-white"
              style={{ backgroundColor: state === "opened" ? "#168A50" : COLOR }}
            >
              {state === "opened" ? <Check className="size-4" strokeWidth={4} /> : <Lock className="size-3.5" strokeWidth={3} />}
            </span>
          )}
        </button>
      ) : (
      <button
        type="button"
        data-own-sound={state === "ready" ? true : undefined}
        onClick={press}
        className="tilt-3d block-3d flex w-full items-center gap-3 rounded-3xl px-3.5 py-2.5 text-left text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        style={{ "--block": COLOR } as CSSProperties}
      >
        <span aria-hidden="true" className={cn("text-5xl leading-none", state === "ready" ? "animate-box-shake" : "float-3d")}>
          <Emoji className={cn("drop-3d", state === "locked" && "saturate-50")}>🎁</Emoji>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold leading-tight">{t("box.title")}</span>
          <span className="block text-sm font-bold text-white/90">{message}</span>
        </span>
        {state !== "ready" && (
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white"
            style={{ color: COLOR }}
          >
            {state === "opened" ? <Check className="size-6" strokeWidth={3.5} /> : <Lock className="size-5" strokeWidth={3} />}
          </span>
        )}
      </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        {open && prize && <ConfettiOverlay />}
        <DialogContent aria-describedby={undefined} className="max-w-xs rounded-3xl text-center">
          <DialogHeader className="items-center text-center sm:px-8 sm:text-center">
            <DialogTitle className="text-2xl">
              {prize ? (prize.sticker ? t("box.newSticker") : t("quiz.amazing")) : t("box.tapToOpen")}
            </DialogTitle>
          </DialogHeader>

          {prize ? (
            <div className="flex flex-col items-center gap-3">
              <span className="animate-card-in flex size-44 items-center justify-center rounded-3xl bg-linear-to-b from-[#FFF6D6] to-[#FFE08A] text-9xl leading-none">
                <Emoji className="drop-3d">{prize.sticker?.art ?? "🏆"}</Emoji>
              </span>
              {prize.sticker && <p className="font-display text-2xl font-bold">{prize.sticker.name}</p>}
              <p className="text-base font-extrabold">
                <Emoji>🪙</Emoji> +{prize.coins}
              </p>
              {showBookLink ? (
                <Button asChild accentColor={COLOR} className="w-full">
                  <StaticLink href="/stickers">{t("stickers.open")}</StaticLink>
                </Button>
              ) : (
                <Button type="button" accentColor={COLOR} className="w-full" onClick={() => setOpen(false)}>
                  {t("common.done")}
                </Button>
              )}
            </div>
          ) : (
            <button
              type="button"
              data-own-sound
              onClick={unwrap}
              aria-label={t("box.tapToOpen")}
              className="mx-auto block rounded-3xl p-4 text-[10rem] leading-none focus-visible:outline-2 focus-visible:outline-ring active:scale-90"
            >
              <span className="animate-box-shake block">
                <Emoji className="drop-3d">🎁</Emoji>
              </span>
            </button>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
