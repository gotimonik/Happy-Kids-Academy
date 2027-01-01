"use client";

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
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <div className="text-center">
        <h2 className="font-display text-2xl font-bold">{title}</h2>
        <p className="text-base font-bold text-muted-foreground">Tap one on the left, then its friend on the right</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-3">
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
                  "flex h-28 items-center justify-center rounded-3xl border-4 p-3 text-6xl font-bold shadow-[0_4px_0_0_rgba(40,80,130,0.14)] transition-all active:scale-95",
                  matched[index]
                    ? "border-success bg-success/10 text-success"
                    : selectedLeft === index
                      ? "scale-105 border-[#FFB300] bg-[#FFF3CC] text-slate-900"
                      : "border-card bg-card",
                )}
              >
                {image ? <img src={image} alt="" aria-hidden="true" className="size-16" /> : leftValueFor(mode, item)}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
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
                  "flex h-28 items-center justify-center gap-2 rounded-3xl border-4 p-3 text-center text-xl font-extrabold shadow-[0_4px_0_0_rgba(40,80,130,0.14)] transition-all active:scale-95",
                  matched[itemIndex]
                    ? "border-success bg-success/10 text-success"
                    : "border-card bg-card",
                )}
              >
                {matched[itemIndex] && <Check className="size-5" aria-hidden="true" />}
                <span className={mode === "number" ? "max-w-[6rem] break-all text-2xl leading-tight" : undefined}>
                  {rightValueFor(mode, item)}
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
