"use client";

import { useEffect, type CSSProperties } from "react";
import { trackEvent } from "@/lib/analytics/track-event";
import { cn } from "@/lib/utils";
import { GameCompleteModal } from "../game-complete-modal";
import { PAD_COUNT, useSimonPattern } from "./use-simon-pattern";

const PAD_COLORS = ["#EE6352", "#45AAF2", "#37C183", "#FFD166"];
const PAD_LABELS = ["Red", "Blue", "Green", "Yellow"];

export function SimonPatternGame() {
  const { phase, activePad, level, bestLevel, tapPad, start } = useSimonPattern();

  useEffect(() => {
    if (phase === "gameover") trackEvent("game_complete", { game_id: "simon-pattern", level_reached: level });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once when phase flips to gameover
  }, [phase]);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-center gap-6 text-base font-extrabold text-muted-foreground">
        <span>Level {level}</span>
        {bestLevel > 0 && <span>Best {bestLevel}</span>}
      </div>

      <p className="text-center font-display text-2xl font-bold" aria-live="polite">
        {phase === "playing" && "👀 Watch!"}
        {phase === "input" && "👆 Your turn!"}
        {phase === "idle" && "Get ready…"}
        {phase === "gameover" && "Good try!"}
      </p>

      <div className="grid w-full max-w-72 grid-cols-2 gap-4" data-own-sound>
        {Array.from({ length: PAD_COUNT }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tapPad(i)}
            disabled={phase !== "input"}
            aria-label={`${PAD_LABELS[i]} pad`}
            className={cn(
              "block-3d aspect-square rounded-3xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              activePad === i ? "scale-95 ring-8 ring-white brightness-110" : phase === "input" ? "" : "brightness-90",
            )}
            style={{ "--block": PAD_COLORS[i] } as CSSProperties}
          />
        ))}
      </div>

      <GameCompleteModal
        trigger={phase === "gameover"}
        title={`You reached level ${level}!`}
        description={bestLevel > level ? `Your best is still level ${bestLevel} — give it another go!` : undefined}
        onPlayAgain={start}
        accentColor="#E5533D"
        celebrate={false}
      />
    </div>
  );
}
