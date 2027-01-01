"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics/track-event";
import { cn } from "@/lib/utils";
import { GameCompleteModal } from "../game-complete-modal";
import { usePuzzleGame } from "./use-puzzle-game";

const TILE_COLORS = ["#F0506A", "#2490E0", "#1FA866", "#8E4FD6", "#EE7F14", "#00959B"];

export function PuzzleGame() {
  const { tiles, next, wrongTile, isComplete, select, reset } = usePuzzleGame();

  useEffect(() => {
    if (isComplete) trackEvent("game_complete", { game_id: "puzzle" });
  }, [isComplete]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <p className="text-center font-display text-2xl font-bold">
        Tap the numbers in order!
      </p>

      <div className="grid grid-cols-3 gap-3">
        {tiles.map((value) => {
          const isDone = value < next;
          return (
            <button
              key={value}
              type="button"
              data-own-sound
              style={!isDone && wrongTile !== value ? { backgroundColor: TILE_COLORS[value - 1] } : undefined}
              onClick={() => select(value)}
              disabled={isDone}
              className={cn(
                "flex aspect-square items-center justify-center rounded-3xl font-display text-6xl font-extrabold text-white transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-ring",
                isDone && "scale-90 bg-success/25 text-success",
                !isDone && wrongTile === value && "animate-wiggle bg-[#C2570C]",
                !isDone && wrongTile !== value && "shadow-[0_6px_0_0_rgba(30,40,90,0.3)]",
              )}
            >
              {isDone ? "⭐" : value}
            </button>
          );
        })}
      </div>

      <GameCompleteModal trigger={isComplete} title="You did it!" onPlayAgain={reset} />
    </div>
  );
}
