"use client";

import { Emoji } from "@/components/shared/emoji";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeedbackToast } from "@/components/shared/feedback-toast";
import { cn } from "@/lib/utils";
import { leftImageFor, leftValueFor, rightValueFor, useMatchingGame } from "./use-matching-game";

export function MatchingGame() {
  const {
    mode,
    title,
    items,
    rightOrder,
    selectedLeft,
    matched,
    feedback,
    allMatched,
    selectLeft,
    selectRight,
    nextRound,
  } = useMatchingGame();

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div className="text-center">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        <p className="text-sm font-bold text-muted-foreground">Tap one on the left, then its friend on the right</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-3.5">
          {items.map((item, index) => {
            const image = leftImageFor(mode, item);
            return (
              <button
                key={item.id}
                type="button"
                disabled={matched[index]}
                onClick={() => selectLeft(index)}
                aria-pressed={selectedLeft === index}
                className={cn(
                  "tilt-3d panel-3d flex h-22 items-center justify-center rounded-2xl border-[3px] p-2 font-display text-5xl font-extrabold",
                  matched[index]
                    ? "border-success bg-success/10 text-success"
                    : selectedLeft === index
                      ? "scale-105 border-[#FFB300] bg-[#FFF3CC] text-slate-900"
                      : "border-transparent",
                )}
              >
                {image ? <img src={image} alt="" aria-hidden="true" className="size-14" /> : <Emoji className="drop-3d">{leftValueFor(mode, item)}</Emoji>}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3.5">
          {rightOrder.map((itemIndex, rightPosition) => {
            const item = items[itemIndex];
            if (!item) return null;
            return (
              <button
                key={item.id}
                type="button"
                disabled={matched[itemIndex]}
                onClick={() => selectRight(rightPosition)}
                className={cn(
                  "tilt-3d panel-3d flex h-22 items-center justify-center gap-2 rounded-2xl border-[3px] p-2 text-center text-base font-extrabold",
                  matched[itemIndex]
                    ? "border-success bg-success/10 text-success"
                    : "border-transparent",
                )}
              >
                {matched[itemIndex] && <Check className="size-5" aria-hidden="true" />}
                <span className={mode === "number" ? "max-w-[5rem] break-all text-xl leading-tight" : undefined}>
                  <Emoji>{rightValueFor(mode, item)}</Emoji>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {allMatched && (
        <Button type="button" size="kid" variant="success" onClick={nextRound}>
          Next round
        </Button>
      )}

      <FeedbackToast status={feedback?.status ?? null} message={feedback?.message ?? ""} />
    </div>
  );
}
