"use client";

import { Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { FeedbackToast } from "@/components/shared/feedback-toast";
import { GameCompleteModal } from "@/features/games/game-complete-modal";
import type { BrainGameDefinition } from "@/lib/brain/brain-games";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { useTranslation } from "@/lib/i18n/use-translation";
import { cn } from "@/lib/utils";
import type { BrainRounds } from "./use-brain-rounds";

/** The frame every Brain Gym game sits in: progress, spoken instruction, and the finish popup. */
export function BrainBoard({
  game,
  rounds,
  children,
}: {
  game: BrainGameDefinition;
  rounds: BrainRounds<unknown>;
  children: ReactNode;
}) {
  const { speak } = useSpeechSynthesis();
  const t = useTranslation();
  const { round, level, status, result, restart } = rounds;
  const solved = round + (status === "correct" ? 1 : 0);

  const sayInstruction = useCallback(() => void speak(game.instruction), [speak, game.instruction]);
  const sayRef = useRef(sayInstruction);
  useEffect(() => {
    const timer = setTimeout(() => sayRef.current(), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <span
          className="rounded-full px-3 py-1 text-sm font-extrabold text-white"
          style={{ backgroundColor: game.color }}
        >
          {t("brain.level", { level })}
        </span>
        <span className="flex gap-2" role="img" aria-label={`Puzzle ${round + 1} of ${game.rounds}`}>
          {Array.from({ length: game.rounds }, (_, i) => (
            <span
              key={i}
              className={cn("size-4 rounded-full border-[3px] border-white transition-colors", i >= solved && "bg-white/50")}
              style={i < solved ? { backgroundColor: game.color } : undefined}
            />
          ))}
        </span>
      </div>

      <button
        type="button"
        data-own-sound
        onClick={sayInstruction}
        className="panel-3d flex min-h-12 items-center gap-2.5 rounded-2xl px-3 py-2 text-left font-display text-base font-bold leading-tight active:scale-[0.98]"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-white"
          style={{ backgroundColor: game.color }}
        >
          <Volume2 className="size-4" />
        </span>
        {game.instruction}
      </button>

      {!result && children}

      <GameCompleteModal
        trigger={result !== null}
        title={
          result?.finishedWorkout
            ? t("brain.workoutDone")
            : result && result.levelAfter > result.levelBefore
              ? t("brain.levelUp", { level: result.levelAfter })
              : t("quiz.wellDone")
        }
        description={
          result && (
            <>
              {t("quiz.scoreLine", { score: result.score, total: result.rounds })}
              {result.coins > 0 && ` • ${t("quiz.coinsEarned", { count: result.coins })}`}
            </>
          )
        }
        onPlayAgain={restart}
        accentColor={game.color}
        more={{ href: "/brain", label: t("brain.title") }}
      />
      <FeedbackToast
        status={result || status === "playing" ? null : status}
        message={status === "incorrect" ? t("brain.tryAgain") : t("quiz.wellDone")}
      />
    </div>
  );
}
