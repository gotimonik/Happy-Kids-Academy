"use client";

import { Emoji } from "@/components/shared/emoji";
import { useEffect } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeedbackToast } from "@/components/shared/feedback-toast";
import { trackEvent } from "@/lib/analytics/track-event";
import { cn } from "@/lib/utils";
import { GameCompleteModal } from "../game-complete-modal";
import { useSoundSafari } from "./use-sound-safari";

const ACCENT = "#00877B";

export function SoundSafariGame() {
  const { round, totalRounds, score, current, status, answer, replay, restart } = useSoundSafari();

  useEffect(() => {
    if (status === "finished") {
      trackEvent("game_complete", { game_id: "sound-safari", score, total_rounds: totalRounds });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once when status flips to finished
  }, [status]);

  if (status === "finished") {
    return (
      <GameCompleteModal
        trigger
        title={score >= totalRounds * 0.8 ? "Amazing ears!" : "Well done!"}
        description={`You matched ${score} out of ${totalRounds} sounds.`}
        onPlayAgain={restart}
        accentColor={ACCENT}
      />
    );
  }

  if (!current) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading round"
        className="flex min-h-64 animate-pulse items-center justify-center rounded-3xl border border-border bg-card"
      />
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center justify-between text-base font-extrabold">
        <span className="text-muted-foreground">
          Round {round + 1} / {totalRounds}
        </span>
        <span className="text-lg"><Emoji>⭐</Emoji> {score}</span>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-3xl panel-3d p-4 text-center">
        <p className="font-display text-xl font-bold">Who says this?</p>
        <Button type="button" size="kid" data-own-sound accentColor={ACCENT} className="text-white hover:brightness-110" onClick={replay}>
          <Volume2 className="size-6" aria-hidden="true" />
          “{current.target.sound}”
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {current.options.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => answer(item.id)}
            disabled={status !== "answering"}
            aria-label={item.label}
            className={cn(
              "flex aspect-square flex-col items-center justify-center gap-1 rounded-3xl border-[3px] border-transparent tilt-3d panel-3d text-6xl transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60",
            )}
          >
            <span aria-hidden="true" className="float-3d">
              <Emoji className="drop-3d">{item.icon ?? "🐾"}</Emoji>
            </span>
          </button>
        ))}
      </div>

      <FeedbackToast
        status={status === "correct" ? "correct" : status === "incorrect" ? "incorrect" : null}
        message={status === "correct" ? "That's right!" : "Good try! Listen again."}
      />
    </div>
  );
}
