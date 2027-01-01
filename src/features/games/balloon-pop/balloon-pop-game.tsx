"use client";

import { Emoji } from "@/components/shared/emoji";
import { Volume2 } from "lucide-react";
import type { CSSProperties } from "react";
import { FeedbackToast } from "@/components/shared/feedback-toast";
import { useBalloonPop } from "./use-balloon-pop";

export function BalloonPopGame() {
  const { balloons, target, pops, feedback, pop, sayTarget } = useBalloonPop();

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          data-own-sound
          onClick={sayTarget}
          className="block-3d flex h-11 flex-1 items-center justify-center gap-3 rounded-2xl font-display text-base font-bold text-white transition-transform active:scale-95"
          style={{ "--block": "#E5533D" } as CSSProperties}
        >
          <Volume2 className="size-5" aria-hidden="true" />
          Pop
          <span className="flex size-9 items-center justify-center rounded-xl bg-white text-2xl font-extrabold text-[#E5533D]">
            {target}
          </span>
        </button>
        <p className="panel-3d flex h-11 items-center gap-1.5 rounded-2xl px-4 text-base font-extrabold" aria-label={`Popped: ${pops}`}>
          <Emoji>🎈</Emoji> {pops}
        </p>
      </div>

      <div
        data-own-sound
        className="relative h-[calc(100dvh-11rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-80 touch-manipulation overflow-hidden rounded-3xl border-4 border-white bg-gradient-to-b from-sky-300 to-sky-100 shadow-[inset_0_6px_18px_rgba(20,80,150,0.25),0_10px_18px_-6px_rgba(30,60,110,0.4)] md:h-[30rem] dark:border-white/20 dark:from-slate-800 dark:to-slate-700"
        aria-label="Balloon pop play area"
      >
        <svg className="absolute size-0" aria-hidden="true">
          <defs>
            <radialGradient id="balloon-shade" cx="0.35" cy="0.28" r="0.85">
              <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#00103a" stopOpacity="0.38" />
            </radialGradient>
          </defs>
        </svg>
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
            className="absolute h-20 w-16 -translate-x-1/2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            style={{ left: `${balloon.x}%`, top: `${balloon.y}%` }}
          >
            <svg viewBox="0 0 80 110" className="absolute inset-x-0 top-0 h-[5.5rem] w-16" aria-hidden="true">
              <path d="M40 88q-7 10 1 21" fill="none" stroke="rgba(30,50,90,.45)" strokeWidth="2" />
              <path d="M40 82l-7 9h14z" fill={balloon.color} />
              <ellipse cx="40" cy="43" rx="36" ry="42" fill={balloon.color} />
              {/* Light from the top left, shade at the bottom right: round, not flat. */}
              <ellipse cx="40" cy="43" rx="36" ry="42" fill="url(#balloon-shade)" />
              <ellipse cx="26" cy="24" rx="8" ry="12" fill="#fff" opacity=".4" transform="rotate(24 26 24)" />
            </svg>
            <span className="absolute inset-x-0 top-3.5 font-display text-4xl font-extrabold leading-none text-white [text-shadow:0_2px_0_rgba(0,0,0,.2)]">
              {balloon.letter}
            </span>
          </button>
        ))}
      </div>

      <FeedbackToast status={feedback?.status ?? null} message={feedback?.message ?? ""} />
    </div>
  );
}
