"use client";

import { Emoji } from "@/components/shared/emoji";
import { useEffect, type CSSProperties } from "react";
import { trackEvent } from "@/lib/analytics/track-event";
import { cn } from "@/lib/utils";
import { GameCompleteModal } from "../game-complete-modal";
import { useMemoryGame } from "./use-memory-game";

const CARD_BACK = { "--block": "#6C5CE7" } as CSSProperties;

export function MemoryGame() {
  const { deck, flipped, matchedPairs, moves, isComplete, flip, reset } = useMemoryGame();
  const pairCount = deck.length / 2;

  useEffect(() => {
    if (isComplete) trackEvent("game_complete", { game_id: "memory", moves });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once when isComplete flips true, not on every `moves` change
  }, [isComplete]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      {/* One star per pair: progress a child can see without reading numbers. */}
      <p className="mx-auto rounded-full panel-3d px-4 py-1.5 text-2xl leading-none" role="img" aria-label={`Pairs found: ${matchedPairs.size} of ${pairCount}`}>
        {Array.from({ length: pairCount }, (_, i) => (
          <span key={i} className={cn("transition-all", i >= matchedPairs.size && "opacity-50 grayscale")}>
            <Emoji>⭐</Emoji>
          </span>
        ))}
      </p>

      <div className="stagger-in grid grid-cols-4 gap-2.5" data-own-sound>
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
              className="aspect-[4/5] rounded-2xl transition-transform [perspective:600px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
            >
              <span
                className={cn(
                  "relative block size-full transition-transform duration-300 [transform-style:preserve-3d]",
                  isFaceUp && "[transform:rotateY(180deg)]",
                )}
              >
                <span className="absolute inset-0 flex items-center justify-center block-3d rounded-2xl font-display text-4xl font-extrabold text-white [backface-visibility:hidden]" style={CARD_BACK}>
                  ?
                </span>
                <span
                  className={cn(
                    "absolute inset-0 flex items-center justify-center panel-3d rounded-2xl border-[3px] text-5xl leading-none [backface-visibility:hidden] [transform:rotateY(180deg)]",
                    isMatched ? "border-success" : "border-transparent",
                  )}
                >
                  {/* Only in the page once turned over, so it can't be peeked at or read out early. */}
                  {isFaceUp && <Emoji className="drop-3d">{card.icon}</Emoji>}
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
