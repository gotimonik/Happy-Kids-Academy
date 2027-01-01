"use client";

import { Emoji } from "@/components/shared/emoji";
import { Lightbulb, Music, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { LivingIcon } from "@/components/shared/living-icon";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { isLight } from "@/lib/ui/color";
import type { LearningItem } from "@/types/item";
import { LANGUAGE_LOCALES } from "@/types/settings";

/** A word long enough to need smaller type so it stays on the card. */
function symbolSize(symbol: string): string {
  if (symbol.length <= 2) return "text-[6.5rem]";
  if (symbol.length <= 4) return "text-[4.5rem]";
  return "text-4xl";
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
    <img src={item.image} alt="" className="drop-3d size-28" draggable={false} />
  ) : item.icon ? (
    <span className="block text-[7.5rem] leading-none">
      <Emoji className="drop-3d">{item.icon}</Emoji>
    </span>
  ) : null;

  return (
    <div className="animate-card-in panel-3d flex flex-col items-center justify-between gap-3.5 rounded-3xl p-4 text-center">
      <div
        className="tilt-3d relative flex h-44 w-full items-center justify-center rounded-2xl shadow-[inset_0_3px_10px_rgba(30,60,110,0.14)]"
        // A soft spotlight in the item's color, with a shadow under the picture, like a little stage.
        style={{
          background: `radial-gradient(38% 9% at 50% 87%, rgb(20 30 70 / 0.18), transparent 75%), radial-gradient(circle at 50% 42%, var(--card), color-mix(in srgb, ${item.visualColor ?? accentColor} 30%, var(--card)))`,
        }}
      >
        {item.visualColor ? (
          <LivingIcon label={item.label} onPlay={sayIt}>
            <span
              className="block size-28 rounded-full shadow-[0_10px_14px_-4px_rgba(20,30,70,0.4)]"
              // Shaded like a ball; the middle is the exact color being taught.
              style={{
                background: `radial-gradient(circle at 32% 26%, rgb(255 255 255 / 0.75), transparent 24%), radial-gradient(circle at 50% 45%, ${item.visualColor} 62%, color-mix(in srgb, ${item.visualColor} 80%, black))`,
              }}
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
            className="block-3d absolute left-2.5 top-2.5 flex h-14 min-w-14 items-center justify-center rounded-2xl px-2 font-display text-4xl font-extrabold leading-none"
            style={{ "--block": accentColor, color: isLight(accentColor) ? "#1e293b" : "white" } as CSSProperties}
          >
            {item.symbol}
          </span>
        )}
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-3xl font-bold leading-tight">{item.label}</h2>
        {item.fact ? (
          <p className="text-sm font-semibold text-muted-foreground">
            <Lightbulb aria-hidden="true" className="-mt-1 mr-1 inline size-4 text-[#E08A00]" />
            {item.fact}
          </p>
        ) : (
          <p className="text-sm font-semibold text-muted-foreground">{item.detail}</p>
        )}
      </div>

      <div className="flex w-full gap-3">
        <Button type="button" size="lg" accentColor={accentColor} className="flex-1" onClick={sayIt} data-own-sound>
          <Volume2 className="size-5" aria-hidden="true" />
          {t("learn.pronounce")}
        </Button>
        {item.sound && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="min-w-0 flex-1 px-3"
            data-own-sound
            onClick={() => void speak(item.sound ?? "", { locale: LANGUAGE_LOCALES.en, rate: 0.75, pitch: 0.85 })}
          >
            <Music className="size-5" aria-hidden="true" />
            <span className="truncate">{item.sound}</span>
          </Button>
        )}
      </div>
    </div>
  );
}
