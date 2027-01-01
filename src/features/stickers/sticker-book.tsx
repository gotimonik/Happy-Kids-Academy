"use client";

import { useState, type CSSProperties } from "react";
import { Emoji } from "@/components/shared/emoji";
import { Skeleton } from "@/components/shared/skeleton-card";
import { playPop } from "@/lib/audio/sounds";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { STICKER_ALBUMS, type StickerAlbum } from "@/lib/stickers/albums";
import { ALL_THEMES } from "@/lib/themes/themes";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { cn } from "@/lib/utils";
import { useStickerStore } from "@/store/sticker-store";
import { SurpriseBox } from "./surprise-box";

/** Festival and theme-week stickers, kept in their own album. */
const SPECIALS: StickerAlbum = {
  id: "specials",
  title: "Special Days",
  color: "#D97706",
  stickers: ALL_THEMES.flatMap((theme) => theme.stickers),
};
const BOOK: readonly StickerAlbum[] = [SPECIALS, ...STICKER_ALBUMS];

export function StickerBook() {
  const hydrated = useStoreHydrated(useStickerStore);
  const owned = useStickerStore((state) => state.stickers);
  const [albumId, setAlbumId] = useState(BOOK[0]?.id);
  const { speak } = useSpeechSynthesis();
  const t = useTranslation();

  if (!hydrated) return <Skeleton className="mx-auto h-96 w-full max-w-lg rounded-3xl" />;

  const album = BOOK.find((entry) => entry.id === albumId) ?? BOOK[0];
  if (!album) return null;
  const count = (stickers: readonly { art: string }[]) => stickers.filter(({ art }) => owned.includes(art)).length;

  return (
    // One column on phones. On wide screens the albums sit beside the page, so a whole album fits without scrolling.
    <div className="mx-auto grid w-full max-w-lg items-start gap-4 lg:max-w-none lg:grid-cols-[17.5rem_1fr] lg:gap-6">
      <div className="flex flex-col gap-4">
        <SurpriseBox showBookLink={false} />

        <div
          role="tablist"
          aria-label={t("stickers.title")}
          className="grid grid-cols-7 gap-1.5 lg:grid-cols-1 lg:gap-2.5"
        >
          {BOOK.map((entry) => (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={entry.id === album.id}
              aria-label={entry.title}
              onClick={() => setAlbumId(entry.id)}
              className={cn(
                "flex items-center justify-center gap-3 rounded-2xl transition-transform active:scale-90 max-lg:aspect-square lg:h-13 lg:justify-start lg:px-3.5",
                entry.id === album.id ? "block-3d text-white max-lg:scale-105" : "panel-3d",
              )}
              style={{ "--block": entry.color } as CSSProperties}
            >
              <span aria-hidden="true" className="text-[1.75rem] leading-none">
                <Emoji>{entry.stickers[0]?.art ?? "⭐"}</Emoji>
              </span>
              <span className="hidden min-w-0 flex-1 truncate text-left font-display text-base font-bold lg:block">
                {entry.title}
              </span>
              <span className="hidden text-sm font-extrabold opacity-80 lg:block">
                {count(entry.stickers)}/{entry.stickers.length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <section
        aria-label={album.title}
        className="panel-3d rounded-3xl border-4 p-4"
        style={{ borderColor: `color-mix(in srgb, ${album.color} 55%, var(--card))` }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{album.title}</h2>
          <span className="text-base font-extrabold text-muted-foreground">
            {count(album.stickers)} / {album.stickers.length}
          </span>
        </div>
        <div
          key={album.id}
          className={cn(
            "stagger-in mt-3 grid grid-cols-4 gap-2.5",
            album.stickers.length > 12 ? "sm:max-lg:grid-cols-5 lg:grid-cols-7" : "lg:grid-cols-4 lg:gap-4",
          )}
        >
          {album.stickers.map((sticker) => {
            const has = owned.includes(sticker.art);
            return (
              <button
                key={sticker.art}
                type="button"
                data-own-sound
                disabled={!has}
                aria-label={has ? sticker.name : `${sticker.name}. ${t("stickers.missing")}`}
                onClick={() => {
                  playPop();
                  void speak(sticker.name);
                }}
                className={cn(
                  "flex items-center justify-center rounded-2xl text-5xl leading-none focus-visible:outline-2 focus-visible:outline-ring",
                  album.stickers.length > 12 ? "aspect-square" : "aspect-square lg:aspect-[1.35] lg:text-6xl",
                  has
                    ? "tilt-3d bg-linear-to-b from-[#FFF6D6] to-[#FFE08A] shadow-md"
                    : "border-2 border-dashed border-border bg-secondary/40",
                )}
              >
                {/* Missing stickers are faded but still clear, so there's something to look forward to. */}
                <span className={has ? undefined : "opacity-65 saturate-[0.7]"}>
                  <Emoji className={has ? "drop-3d" : undefined}>{sticker.art}</Emoji>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
