"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics/track-event";
import { cn } from "@/lib/utils";
import { GameCompleteModal } from "../game-complete-modal";
import { useMemoryGame } from "./use-memory-game";

export function MemoryGame() {
  const { deck, flipped, matchedPairs, moves, isComplete, flip, reset } = useMemoryGame();
  const pairCount = deck.length / 2;

  useEffect(() => {
    if (isComplete) trackEvent("game_complete", { game_id: "memory", moves });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once when isComplete flips true, not on every `moves` change
  }, [isComplete]);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      {/* One star per pair: progress a child can see without reading numbers. */}
      <p className="mx-auto rounded-full bg-card px-5 py-2.5 text-3xl leading-none" role="img" aria-label={`Pairs found: ${matchedPairs.size} of ${pairCount}`}>
        {Array.from({ length: pairCount }, (_, i) => (
          <span key={i} className={cn("transition-all", i >= matchedPairs.size && "opacity-50 grayscale")}>
            ⭐
          </span>
        ))}
      </p>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4" data-own-sound>
        {deck.map((card) => {
          const isMatched = matchedPairs.has(card.pairId);
          const isFaceUp = flipped.includes(card.id) || isMatched;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => flip(card.id)}
              aria-label={isFaceUp ? card.label : "Hidden card"}
              disabled={isMatched}
              className="aspect-square rounded-3xl transition-transform [perspective:600px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
            >
              <span
                className={cn(
                  "relative block size-full transition-transform duration-300 [transform-style:preserve-3d]",
                  isFaceUp && "[transform:rotateY(180deg)]",
                )}
              >
                <span className="absolute inset-0 flex items-center justify-center rounded-3xl border-4 border-white bg-[#6C5CE7] font-display text-5xl font-extrabold text-white/90 shadow-[0_4px_0_0_rgba(40,40,110,0.35)] [backface-visibility:hidden]">
                  ?
                </span>
                <span
                  className={cn(
                    "absolute inset-0 flex items-center justify-center rounded-3xl border-4 bg-card text-6xl leading-none shadow-[0_4px_0_0_rgba(40,80,130,0.14)] [backface-visibility:hidden] [transform:rotateY(180deg)]",
                    isMatched ? "border-success" : "border-white",
                  )}
                >
                  {/* Only in the page once turned over, so it can't be peeked at or read out early. */}
                  {isFaceUp && card.icon}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <GameCompleteModal trigger={isComplete} title="You found them all!" description={`${moves} moves`} onPlayAgain={reset} />
    </div>
  );
}
