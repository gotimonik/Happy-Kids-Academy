"use client";

import { Emoji } from "@/components/shared/emoji";
import { useEffect, type CSSProperties } from "react";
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
    <div className="mx-auto flex w-full max-w-xs flex-col gap-4">
      <p className="text-center font-display text-xl font-bold">
        Tap the numbers in order!
      </p>

      <div className="stagger-in grid grid-cols-3 gap-3.5">
        {tiles.map((value) => {
          const isDone = value < next;
          return (
            <button
              key={value}
              type="button"
              data-own-sound
              style={!isDone && wrongTile !== value ? ({ "--block": TILE_COLORS[value - 1] } as CSSProperties) : undefined}
              onClick={() => select(value)}
              disabled={isDone}
              className={cn(
                "flex aspect-square items-center justify-center rounded-2xl font-display text-5xl font-extrabold text-white focus-visible:outline-2 focus-visible:outline-ring",
                isDone && "bg-white/50",
                !isDone && wrongTile === value && "animate-wiggle bg-[#C2570C]",
                !isDone && wrongTile !== value && "tilt-3d block-3d",
              )}
            >
              {isDone ? <Emoji>⭐</Emoji> : <span className="float-3d text-raised">{value}</span>}
            </button>
          );
        })}
      </div>

      <GameCompleteModal trigger={isComplete} title="You did it!" onPlayAgain={reset} />
    </div>
  );
}
