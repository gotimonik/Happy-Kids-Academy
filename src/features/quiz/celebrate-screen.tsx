"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { ConfettiOverlay } from "@/components/shared/confetti-overlay";
import { Emoji } from "@/components/shared/emoji";
import { RewardRays } from "@/components/shared/reward-rays";
import { Button } from "@/components/ui/button";
import { playFanfare, playNote, playPop, playWin } from "@/lib/audio/sounds";
import { useTranslation } from "@/lib/i18n/use-translation";
import { cn } from "@/lib/utils";
import type { QuizResult } from "@/types/quiz";
import { BonusGift } from "./bonus-gift";
import { CoinCounter } from "./coin-counter";

/** C5, E5, G5: one higher note for each star. */
const STAR_NOTES = [523.25, 659.25, 783.99] as const;
const FIRST_STAR_MS = 550;
const STAR_GAP_MS = 380;
const COINS_MS = FIRST_STAR_MS + STAR_GAP_MS * 3 + 100;
const GIFT_MS = COINS_MS + 1700;

/**
 * The end of a quiz, told as a little show: the prize pops in, the stars land
 * one by one, the coins fly into the purse, and a bonus present bursts open.
 * The buttons are there from the start, so nobody has to sit through it.
 */
export function CelebrateScreen({
  result,
  bonusCoins = 0,
  onPlayAgain,
  onDone,
}: {
  result: QuizResult;
  /** The Daily Challenge's extra coins. They come in their own present. */
  bonusCoins?: number;
  onPlayAgain: () => void;
  onDone: () => void;
}) {
  const t = useTranslation();
  const { starsEarned, coinsEarned } = result;
  const [stars, setStars] = useState(0);
  const [step, setStep] = useState<"stars" | "coins" | "gift">("stars");

  useEffect(() => {
    playWin();
    const timers = STAR_NOTES.slice(0, starsEarned).map((note, index) =>
      setTimeout(() => {
        setStars(index + 1);
        playNote(note);
      }, FIRST_STAR_MS + STAR_GAP_MS * index),
    );
    timers.push(
      setTimeout(() => {
        setStep("coins");
        if (bonusCoins === 0) playFanfare();
      }, COINS_MS),
    );
    if (bonusCoins > 0) {
      timers.push(
        setTimeout(() => {
          setStep("gift");
          playPop();
          playFanfare();
        }, GIFT_MS),
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [starsEarned, bonusCoins]);

  const giftOpened = step === "gift";
  const coins = step === "stars" ? 0 : coinsEarned + (giftOpened ? bonusCoins : 0);

  return (
    <div
      data-activity-done
      className="panel-3d mx-auto flex w-full max-w-md flex-col items-center overflow-hidden rounded-3xl text-center"
    >
      {/* Saved for the last surprise, when there is one. */}
      {(bonusCoins === 0 || giftOpened) && <ConfettiOverlay count={48} />}

      <div className="relative flex w-full flex-col items-center overflow-hidden bg-gradient-to-br from-[#7C6CF0] via-[#A45EEA] to-[#EC5FA5] px-5 pb-5 pt-9 text-white">
        <span className="text-[5.5rem] leading-none">
          <RewardRays>
            <Emoji className="drop-3d">{starsEarned === 3 ? "🏆" : "🏅"}</Emoji>
          </RewardRays>
        </span>
        <h2 className="text-raised relative mt-3 font-display text-4xl font-extrabold">
          {result.score >= result.totalRounds * 0.8 ? t("quiz.amazing") : t("quiz.wellDone")}
        </h2>
        <p className="relative text-lg font-bold">
          {t("quiz.scoreLine", { score: result.score, total: result.totalRounds })}
        </p>
      </div>

      <div className="flex w-full flex-col items-center gap-4 px-5 pb-6 pt-4">
        <div role="img" aria-label={`${starsEarned} out of 3 stars`} className="flex items-end gap-1.5">
          {[0, 1, 2].map((index) => {
            const landed = index < stars;
            return (
              <span
                key={index}
                // The middle star stands a little taller, like a podium.
                className={cn("relative leading-none", index === 1 ? "mb-2 text-[4.5rem]" : "text-[3.5rem]")}
              >
                <span className="block opacity-20 grayscale">
                  <Emoji>⭐</Emoji>
                </span>
                {landed && (
                  <span className="animate-star-land absolute inset-0 block">
                    <Emoji className="drop-3d">⭐</Emoji>
                  </span>
                )}
              </span>
            );
          })}
        </div>

        <CoinCounter value={coins} label={t("quiz.coinsEarned", { count: coinsEarned + bonusCoins })} />
        {bonusCoins > 0 && (
          <BonusGift coins={bonusCoins} label={t("dailyChallenge.bonus")} opened={giftOpened} />
        )}

        <div className="mt-1 grid w-full grid-cols-2 gap-3">
          <Button type="button" variant="outline" className="px-2" onClick={onPlayAgain}>
            <RotateCcw className="size-5" aria-hidden="true" />
            {t("common.playAgain")}
          </Button>
          <Button type="button" variant="success" className="px-2" onClick={onDone}>
            {t("common.done")}
          </Button>
        </div>
      </div>
    </div>
  );
}
