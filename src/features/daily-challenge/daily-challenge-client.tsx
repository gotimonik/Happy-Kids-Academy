"use client";

import { Emoji } from "@/components/shared/emoji";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { RewardRays } from "@/components/shared/reward-rays";
import { StaticLink } from "@/components/shared/static-link";
import { categories } from "@/data/categories";
import { generalKnowledgeFacts } from "@/data/general-knowledge";
import { localDateKey } from "@/lib/date/local-date-key";
import { useTranslation } from "@/lib/i18n/use-translation";
import { createDailyChallengeGenerator } from "@/lib/quiz/generators";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { QuizSession } from "@/features/quiz/quiz-session";
import { useDailyChallengeStore } from "@/store/daily-challenge-store";
import { useProgressStore } from "@/store/progress-store";

const DAILY_CHALLENGE_ROUNDS = 7;
const DAILY_CHALLENGE_BONUS_COINS = 20;
const DAILY_CHALLENGE_COLOR = "#E84393";

/**
 * A special 7-question mixed quiz that's the same for everyone on a given
 * calendar day (see `createDailyChallengeGenerator`) — a blend of the usual
 * picture-identification questions plus a few general-knowledge trivia
 * questions for variety — and pays out an extra flat coin bonus on top of
 * the normal per-question reward — a reason to open the app once a day
 * beyond the streak itself, and available only once per day.
 */
export function DailyChallengeClient() {
  const lastCompletedDate = useDailyChallengeStore((state) => state.lastCompletedDate);
  const recordCompletion = useDailyChallengeStore((state) => state.recordCompletion);
  const addCoins = useProgressStore((state) => state.addCoins);
  const hydrated = useStoreHydrated(useDailyChallengeStore);
  const t = useTranslation();
  const [finishes, setFinishes] = useState(0);

  const today = useMemo(() => localDateKey(), []);
  const generateQuestion = useMemo(
    () => createDailyChallengeGenerator(categories, generalKnowledgeFacts, today, DAILY_CHALLENGE_ROUNDS),
    [today],
  );

  // Whether today's challenge was already done BEFORE this visit — decided
  // once, the instant hydration finishes, and pinned from then on. This
  // must NOT track `lastCompletedDate` live: finishing the challenge during
  // this very visit updates that same field (via `recordCompletion` below),
  // and re-deriving from it here would swap the "completed" screen in and
  // unmount the in-progress `QuizSession` — losing the celebration screen —
  // the instant the player answers the last question. Same one-shot
  // snapshot-at-hydration pattern `useStoreHydrated` itself uses.
  const [completedBeforeVisit, setCompletedBeforeVisit] = useState<boolean | null>(null);
  useEffect(() => {
    if (hydrated && completedBeforeVisit === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot snapshot at hydration, see comment above
      setCompletedBeforeVisit(lastCompletedDate === today);
    }
  }, [hydrated, completedBeforeVisit, lastCompletedDate, today]);

  if (completedBeforeVisit === null) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading"
        className="flex min-h-64 animate-pulse items-center justify-center rounded-3xl border border-border bg-card"
      />
    );
  }

  if (completedBeforeVisit) {
    return (
      <div
        data-activity-done
        className="panel-3d mx-auto flex w-full max-w-md flex-col items-center gap-3 overflow-hidden rounded-3xl pb-6 text-center"
      >
        <div className="flex w-full justify-center overflow-hidden bg-gradient-to-br from-[#7C6CF0] via-[#A45EEA] to-[#EC5FA5] py-9 text-[5.5rem] leading-none">
          <RewardRays>
            <Emoji className="drop-3d">🏆</Emoji>
          </RewardRays>
        </div>
        <h1 className="px-5 font-display text-2xl font-bold">{t("dailyChallenge.completedTitle")}</h1>
        <p className="px-5 font-semibold text-muted-foreground">{t("dailyChallenge.completedDescription")}</p>
        <Button asChild className="mt-2 w-full max-w-xs">
          <StaticLink href="/">{t("common.backToHome")}</StaticLink>
        </Button>
      </div>
    );
  }

  return (
    <QuizSession
      title={t("dailyChallenge.title")}
      accentColor={DAILY_CHALLENGE_COLOR}
      backHref="/"
      totalRounds={DAILY_CHALLENGE_ROUNDS}
      generateQuestion={generateQuestion}
      bonusCoins={finishes > 1 ? 0 : DAILY_CHALLENGE_BONUS_COINS}
      onQuizFinish={(result) => {
        // "Play Again" is welcome, but the bonus is once a day.
        addCoins(result.coinsEarned + (finishes === 0 ? DAILY_CHALLENGE_BONUS_COINS : 0));
        setFinishes(finishes + 1);
        recordCompletion();
      }}
    />
  );
}
