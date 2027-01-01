"use client";

import { Emoji } from "@/components/shared/emoji";
import { useEffect } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfettiOverlay } from "@/components/shared/confetti-overlay";
import { playFanfare } from "@/lib/audio/sounds";
import { useTranslation } from "@/lib/i18n/use-translation";
import type { QuizResult } from "@/types/quiz";

export function CelebrateScreen({
  result,
  bonusLine,
  onPlayAgain,
  onDone,
}: {
  result: QuizResult;
  /** Extra pre-formatted line shown below the coin count — e.g. a Daily Challenge's bonus-coin callout. Omitted entirely when not passed, so every other quiz screen is unaffected. */
  bonusLine?: string;
  onPlayAgain: () => void;
  onDone: () => void;
}) {
    const t = useTranslation();

  useEffect(() => {
    playFanfare();
  }, []);

  return (
    <div
      data-activity-done
      className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-3xl panel-3d p-6 text-center">
      <ConfettiOverlay />
      <span aria-hidden="true" className="animate-float text-7xl leading-none">
        <Emoji className="drop-3d">{result.starsEarned === 3 ? "🏆" : "🌟"}</Emoji>
      </span>
      <h2 className="font-display text-3xl font-bold">
        {result.score >= result.totalRounds * 0.8 ? t("quiz.amazing") : t("quiz.wellDone")}
      </h2>
      <p className="text-lg font-bold text-primary">
        {t("quiz.scoreLine", { score: result.score, total: result.totalRounds })}
      </p>
      <div className="flex gap-1 text-[#FFB300]" aria-label={`${result.starsEarned} out of 3 stars`}>
        {Array.from({ length: 3 }, (_, i) => (
          <Star
            key={i}
            className="animate-pop size-11"
            style={{ animationDelay: `${i * 180}ms`, animationFillMode: "backwards" }}
            fill={i < result.starsEarned ? "currentColor" : "none"}
            aria-hidden="true"
          />
        ))}
      </div>
      <p className="text-lg font-extrabold text-[#C2410C] dark:text-[#FF9F68]">{t("quiz.coinsEarned", { count: result.coinsEarned })}</p>
      {bonusLine && <p className="text-base font-extrabold text-[#6F4EAA] dark:text-[#B79BE8]">{bonusLine}</p>}

      <div className="mt-3 flex w-full flex-col gap-4">
        <Button type="button" size="kid" onClick={onPlayAgain}>
          {t("common.playAgain")}
        </Button>
        <Button type="button" variant="outline" size="kid" onClick={onDone}>
          {t("common.done")}
        </Button>
      </div>
    </div>
  );
}
