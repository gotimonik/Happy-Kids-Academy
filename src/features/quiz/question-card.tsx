"use client";

import { Volume2 } from "lucide-react";
import { useTranslation } from "@/lib/i18n/use-translation";
import { promptKind, spokenQuestion } from "@/lib/quiz/spoken";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import type { QuizQuestion } from "@/types/quiz";

/** Long questions need smaller type than a single letter or picture. */
function promptSize(prompt: string): string {
  const length = Array.from(prompt).length;
  if (length <= 3) return "text-8xl";
  if (length <= 9) return "text-5xl";
  return "text-3xl";
}

/**
 * The question, always big and always with a Listen button that reads it
 * and its answers aloud. Pass a `key` that changes every round so the
 * pop-in replays.
 */
export function QuestionCard({ question, accentColor }: { question: QuizQuestion; accentColor: string }) {
  const { speak } = useSpeechSynthesis();
  const t = useTranslation();
  const kind = promptKind(question);

  return (
    <div className="animate-pop relative flex min-h-48 flex-col items-center justify-center gap-3 rounded-[2rem] bg-card px-5 pb-5 pt-4 text-center shadow-[0_6px_0_0_rgba(40,80,130,0.14)]">
      <button
        type="button"
        data-own-sound
        aria-label={t("quiz.listen")}
        onClick={() => void speak(spokenQuestion(question))}
        className="absolute right-3 top-3 flex size-12 items-center justify-center rounded-full text-white transition-transform active:scale-90"
        style={{ backgroundColor: accentColor }}
      >
        <Volume2 className="size-6" aria-hidden="true" />
      </button>

      {kind !== "text" && (
        <p className="px-12 text-lg font-extrabold text-muted-foreground">
          {t(kind === "picture" ? "quiz.whatIsThis" : "quiz.findMatch")}
        </p>
      )}

      {question.promptColor ? (
        <>
          <p className="px-12 font-display text-2xl font-bold">{question.prompt}</p>
          <span
            aria-hidden="true"
            className="size-28 rounded-full border-4 border-black/10"
            style={{ backgroundColor: question.promptColor }}
          />
        </>
      ) : question.promptImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- small local SVG, static export
        <img src={question.promptImage} alt="" aria-hidden="true" className="size-28" />
      ) : (
        <p className={`font-display font-bold leading-tight ${promptSize(question.prompt)} ${kind === "text" ? "px-10" : ""}`}>
          {question.prompt}
        </p>
      )}
    </div>
  );
}
