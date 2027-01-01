"use client";

import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Emoji } from "@/components/shared/emoji";
import { PetAvatar } from "@/features/pet/pet-avatar";
import { getStory, pageDuration, STORY_VOICE } from "@/lib/bedtime/stories";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { cn } from "@/lib/utils";
import { usePetStore } from "@/store/pet-store";

const ROUND_BUTTON =
  "panel-3d flex size-14 items-center justify-center rounded-full transition-transform active:scale-95 disabled:opacity-30";

/**
 * Reads a story aloud and turns its own pages. There are no coins, stars, or
 * sound effects here: nothing that would wake anyone up.
 */
export function StoryReader({ id }: { id: string }) {
  const story = getStory(id);
  const pages = story?.pages ?? [];
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const { speak, cancel } = useSpeechSynthesis();
  const t = useTranslation();
  const petHydrated = useStoreHydrated(usePetStore);
  const petKind = usePetStore((state) => state.kind);
  const petName = usePetStore((state) => state.name);
  const page = pages[index];
  const finished = index >= pages.length;

  // Kept in refs so turning the sound on or off doesn't restart the page.
  const speakRef = useRef(speak);
  const cancelRef = useRef(cancel);
  useEffect(() => {
    speakRef.current = speak;
    cancelRef.current = cancel;
  }, [speak, cancel]);

  useEffect(() => {
    if (!playing) return;
    const text = page?.text ?? "Good night. Sleep tight.";
    const start = setTimeout(() => void speakRef.current(text, STORY_VOICE), 500);
    const turn = page ? setTimeout(() => setIndex((current) => current + 1), pageDuration(page.text)) : undefined;
    return () => {
      clearTimeout(start);
      clearTimeout(turn);
      cancelRef.current();
    };
  }, [page, playing]);

  // Don't keep talking, or turning pages, after the phone has been put down.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []);

  if (finished) {
    return (
      <div data-activity-done className="mx-auto flex w-full max-w-md flex-col items-center gap-5 pt-6 text-center">
        <span aria-hidden="true" className="animate-breathe text-[9rem] leading-none">
          {petHydrated && petKind ? <PetAvatar kind={petKind} wearing={null} asleep /> : <Emoji>🌙</Emoji>}
        </span>
        <p className="font-display text-3xl font-bold">{t("bedtime.goodNight")}</p>
        {petHydrated && petKind && (
          <p className="text-lg font-bold text-muted-foreground">{t("bedtime.petAsleep", { name: petName })}</p>
        )}
        <button
          type="button"
          data-own-sound
          onClick={() => {
            setIndex(0);
            setPlaying(true);
          }}
          className="panel-3d mt-2 inline-flex h-12 items-center gap-2 rounded-full px-5 font-extrabold active:scale-95"
        >
          <RotateCcw className="size-5" aria-hidden="true" />
          {t("bedtime.again")}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5">
      <div key={index} className="animate-in fade-in flex flex-col gap-5 duration-1000">
        <div className="flex h-60 items-center justify-center gap-2 rounded-3xl bg-gradient-to-b from-[#1b2358] to-[#3a3f86] shadow-inner">
          {page?.art.map((art, position) => (
            <span
              key={position}
              aria-hidden="true"
              className={cn("leading-none", position === 1 ? "animate-breathe text-[7rem]" : "text-[3.5rem]")}
            >
              <Emoji>{art}</Emoji>
            </span>
          ))}
        </div>
        <p className="min-h-32 text-center font-display text-2xl font-bold leading-snug">{page?.text}</p>
      </div>

      <div aria-hidden="true" className="flex justify-center gap-2">
        {pages.map((_, position) => (
          <span key={position} className={cn("size-2.5 rounded-full", position <= index ? "bg-accent" : "bg-muted-foreground/40")} />
        ))}
      </div>

      <div className="flex items-center justify-center gap-5">
        <button
          type="button"
          data-own-sound
          aria-label={t("bedtime.previous")}
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
          className={ROUND_BUTTON}
        >
          <ChevronLeft className="size-7" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-own-sound
          aria-label={playing ? t("bedtime.pause") : t("bedtime.play")}
          onClick={() => setPlaying(!playing)}
          className={cn(ROUND_BUTTON, "size-18")}
        >
          {playing ? (
            <Pause className="size-8 fill-current" aria-hidden="true" />
          ) : (
            <Play className="size-8 translate-x-0.5 fill-current" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          data-own-sound
          aria-label={t("bedtime.next")}
          onClick={() => setIndex(index + 1)}
          className={ROUND_BUTTON}
        >
          <ChevronRight className="size-7" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
