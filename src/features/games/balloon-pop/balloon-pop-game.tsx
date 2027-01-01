"use client";

import { Volume2 } from "lucide-react";
import { FeedbackToast } from "@/components/shared/feedback-toast";
import { useBalloonPop } from "./use-balloon-pop";

export function BalloonPopGame() {
  const { balloons, target, pops, feedback, pop, sayTarget } = useBalloonPop();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          data-own-sound
          onClick={sayTarget}
          className="flex h-16 flex-1 items-center justify-center gap-3 rounded-3xl bg-[#E5533D] font-display text-2xl font-bold text-white shadow-[0_5px_0_0_#a93a29] transition-transform active:translate-y-1 active:shadow-none"
        >
          <Volume2 className="size-6" aria-hidden="true" />
          Pop
          <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-4xl font-extrabold text-[#E5533D]">
            {target}
          </span>
        </button>
        <p className="flex h-16 items-center rounded-3xl bg-card px-5 text-2xl font-extrabold" aria-label={`Popped: ${pops}`}>
          🎈 {pops}
        </p>
      </div>

      <div
        data-own-sound
        className="relative h-[calc(100dvh-13rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-80 touch-manipulation overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-b from-sky-300 to-sky-100 md:h-[34rem] dark:border-white/20 dark:from-slate-800 dark:to-slate-700"
        aria-label="Balloon pop play area"
      >
        {balloons.map((balloon) => (
          <button
            key={balloon.id}
            type="button"
            // On touch-down, not click: the balloon is moving, so by the time
            // a small finger lifts it may have left the balloon.
            onPointerDown={() => pop(balloon.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") pop(balloon.id);
            }}
            aria-label={`Balloon with the letter ${balloon.letter}`}
            className="absolute h-24 w-20 -translate-x-1/2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            style={{ left: `${balloon.x}%`, top: `${balloon.y}%` }}
          >
            <svg viewBox="0 0 80 110" className="absolute inset-x-0 top-0 h-[6.875rem] w-20" aria-hidden="true">
              <path d="M40 88q-7 10 1 21" fill="none" stroke="rgba(30,50,90,.45)" strokeWidth="2" />
              <path d="M40 82l-7 9h14z" fill={balloon.color} />
              <ellipse cx="40" cy="43" rx="36" ry="42" fill={balloon.color} />
              <ellipse cx="26" cy="24" rx="8" ry="12" fill="#fff" opacity=".4" transform="rotate(24 26 24)" />
            </svg>
            <span className="absolute inset-x-0 top-4 font-display text-5xl font-extrabold leading-none text-white [text-shadow:0_2px_0_rgba(0,0,0,.2)]">
              {balloon.letter}
            </span>
          </button>
        ))}
      </div>

      <FeedbackToast status={feedback?.status ?? null} message={feedback?.message ?? ""} />
    </div>
  );
}
