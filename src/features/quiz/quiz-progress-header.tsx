"use client";

import { Star } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/lib/i18n/use-translation";

export function QuizProgressHeader({
  round,
  totalRounds,
  score,
  accentColor,
}: {
  round: number;
  totalRounds: number;
  score: number;
  accentColor: string;
}) {
  const t = useTranslation();
  const questionLabel = t("quiz.questionOf", {
    current: Math.min(round + 1, totalRounds),
    total: totalRounds,
  });

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-sm font-extrabold">
        <span
          className="rounded-full px-3 py-1 text-white shadow-sm"
          style={{ backgroundColor: accentColor }}
        >
          {questionLabel}
        </span>
        <span className="flex items-center gap-1 rounded-full bg-card px-3 py-1 text-base">
          <Star className="size-5 fill-[#FFB300] text-[#FFB300]" aria-hidden="true" />
          {score}
        </span>
      </div>
      <Progress
        className="h-3 bg-card"
        value={(round / totalRounds) * 100}
        indicatorStyle={{ backgroundColor: accentColor }}
        aria-label={questionLabel}
      />
    </div>
  );
}
