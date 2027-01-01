"use client";

import { Lightbulb, Music, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { LivingIcon } from "@/components/shared/living-icon";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { isLight } from "@/lib/ui/color";
import type { LearningItem } from "@/types/item";
import { LANGUAGE_LOCALES } from "@/types/settings";

/** A word long enough to need smaller type so it stays on the card. */
function symbolSize(symbol: string): string {
  if (symbol.length <= 2) return "text-[7.5rem] sm:text-[9rem]";
  if (symbol.length <= 4) return "text-[5.5rem] sm:text-[7rem]";
  return "text-5xl sm:text-6xl";
}

/**
 * One learning card: a very large picture, the word, and a big button to
 * hear it. The word is also spoken as soon as the card appears, since most
 * of the children using this can't read it yet.
 */
export function FlashCard({ item, accentColor }: { item: LearningItem; accentColor: string }) {
  const { speak } = useSpeechSynthesis();
  const t = useTranslation();
  const spoken = item.speech || item.label;

  const sayIt = useCallback(() => void speak(spoken), [speak, spoken]);

  const sayItRef = useRef(sayIt);
  useEffect(() => {
    // Once per card (the card is keyed by item), just after it settles.
    const timer = setTimeout(() => sayItRef.current(), 250);
    return () => clearTimeout(timer);
  }, []);

  const picture = item.image ? (
    // eslint-disable-next-line @next/next/no-img-element -- small local SVG, static export
    <img src={item.image} alt="" className="size-32 sm:size-40" draggable={false} />
  ) : item.icon ? (
    <span className="text-[7.5rem] leading-none sm:text-[9rem]">{item.icon}</span>
  ) : null;

  return (
    <div className="animate-pop flex min-h-[22rem] flex-col items-center justify-between gap-4 rounded-[2rem] bg-card p-5 text-center shadow-[0_6px_0_0_rgba(40,80,130,0.14)]">
      <div
        className="relative flex min-h-48 w-full flex-1 items-center justify-center rounded-3xl"
        style={{ backgroundColor: `color-mix(in srgb, ${item.visualColor ?? accentColor} 14%, var(--card))` }}
      >
        {item.visualColor ? (
          <LivingIcon label={item.label} onPlay={sayIt}>
            <span
              className="block size-40 rounded-full border-4 border-black/10"
              style={{ backgroundColor: item.visualColor }}
            />
          </LivingIcon>
        ) : picture ? (
          <LivingIcon label={item.label} onPlay={sayIt}>
            {picture}
          </LivingIcon>
        ) : (
          <LivingIcon label={item.label} onPlay={sayIt}>
            <span
              className={`font-display font-extrabold leading-none ${symbolSize(item.symbol ?? "")}`}
              style={{ color: accentColor }}
            >
              {item.symbol}
            </span>
          </LivingIcon>
        )}
        {picture && item.symbol && !item.visualColor && (
          <span
            className="absolute left-3 top-3 flex h-20 min-w-20 items-center justify-center rounded-2xl px-3 font-display text-5xl font-extrabold leading-none text-white"
            style={{ backgroundColor: accentColor, color: isLight(accentColor) ? "#1e293b" : "white" }}
          >
            {item.symbol}
          </span>
        )}
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-4xl font-bold leading-tight">{item.label}</h2>
        {item.fact ? (
          <p className="text-base font-semibold text-muted-foreground">
            <Lightbulb aria-hidden="true" className="-mt-1 mr-1 inline size-5 text-[#E08A00]" />
            {item.fact}
          </p>
        ) : (
          <p className="text-base font-semibold text-muted-foreground">{item.detail}</p>
        )}
      </div>

      <div className="flex w-full gap-3">
        <Button type="button" size="lg" accentColor={accentColor} className="flex-1 text-lg" onClick={sayIt} data-own-sound>
          <Volume2 className="size-6" aria-hidden="true" />
          {t("learn.pronounce")}
        </Button>
        {item.sound && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="min-w-0 flex-1 px-3 text-lg"
            data-own-sound
            onClick={() => void speak(item.sound ?? "", { locale: LANGUAGE_LOCALES.en, rate: 0.75, pitch: 0.85 })}
          >
            <Music className="size-6" aria-hidden="true" />
            <span className="truncate">{item.sound}</span>
          </Button>
        )}
      </div>
    </div>
  );
}
