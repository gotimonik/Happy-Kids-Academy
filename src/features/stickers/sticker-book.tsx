"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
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

/** Three rows of four: as many as fit on a phone without scrolling. */
const PER_PAGE = 12;
const pageCount = (album: StickerAlbum) => Math.ceil(album.stickers.length / PER_PAGE);
/** Every page in the book, so turning past the end of one album opens the next. */
const PAGES = BOOK.flatMap((album) => Array.from({ length: pageCount(album) }, (_, page) => ({ album, page })));
const firstPageOf = (album: StickerAlbum) => PAGES.findIndex((entry) => entry.album === album);
const SWIPE_DISTANCE = 45;

export function StickerBook() {
  const hydrated = useStoreHydrated(useStickerStore);
  const owned = useStickerStore((state) => state.stickers);
  const [pageIndex, setPageIndex] = useState(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const { speak } = useSpeechSynthesis();
  const t = useTranslation();

  if (!hydrated) return <Skeleton className="mx-auto h-96 w-full max-w-lg rounded-3xl" />;

  const current = PAGES[pageIndex];
  if (!current) return null;
  const { album, page } = current;
  const pages = pageCount(album);
  const turn = (by: number) => setPageIndex((index) => Math.min(PAGES.length - 1, Math.max(0, index + by)));
  const showSticker = (art: string) => {
    const index = PAGES.findIndex(
      (entry) => Math.floor(entry.album.stickers.findIndex((sticker) => sticker.art === art) / PER_PAGE) === entry.page,
    );
    if (index >= 0) setPageIndex(index);
  };
  const count = (stickers: readonly { art: string }[]) => stickers.filter(({ art }) => owned.includes(art)).length;

  return (
    // One column on phones, where the album turns like a book, a page at a time. On wide screens the albums sit beside the page, so a whole album fits without scrolling.
    <div className="mx-auto grid w-full max-w-lg items-start gap-4 lg:max-w-none lg:grid-cols-[17.5rem_1fr] lg:gap-6">
      <div className="flex flex-col gap-4">
        <SurpriseBox showBookLink={false} onWon={showSticker} />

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
              onClick={() => setPageIndex(firstPageOf(entry))}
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
        className="panel-3d touch-pan-y rounded-3xl border-4 p-3 sm:p-4"
        onTouchStart={(event) => {
          const touch = event.touches[0];
          swipeStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={(event) => {
          const start = swipeStart.current;
          const touch = event.changedTouches[0];
          swipeStart.current = null;
          // From `lg` the whole album is showing, so there's no page to turn.
          if (!start || !touch || window.matchMedia("(min-width: 64rem)").matches) return;
          const dx = touch.clientX - start.x;
          if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(touch.clientY - start.y)) turn(dx < 0 ? 1 : -1);
        }}
        style={{ borderColor: `color-mix(in srgb, ${album.color} 55%, var(--card))` }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{album.title}</h2>
          <span className="text-base font-extrabold text-muted-foreground">
            {count(album.stickers)} / {album.stickers.length}
          </span>
        </div>
        <div
          key={pageIndex}
          className={cn(
            "stagger-in mt-2.5 grid grid-cols-4 gap-2 sm:gap-2.5",
            pages > 1 ? "lg:grid-cols-7" : "lg:grid-cols-4 lg:gap-4",
          )}
        >
          {album.stickers.map((sticker, index) => {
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
                  pages > 1 ? "aspect-square" : "aspect-square lg:aspect-[1.35] lg:text-6xl",
                  Math.floor(index / PER_PAGE) !== page && "max-lg:hidden",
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
          {/* Empty places keep a short last page the same height, so the arrows stay put under the finger. */}
          {Array.from({ length: Math.max(0, (page + 1) * PER_PAGE - album.stickers.length) }, (_, index) => (
            <span key={`empty-${index}`} aria-hidden="true" className="aspect-square lg:hidden" />
          ))}
        </div>

        <div className="mt-2.5 flex items-center justify-between lg:hidden">
          <PageButton label={t("stickers.prevPage")} disabled={pageIndex === 0} onClick={() => turn(-1)}>
            <ChevronLeft className="size-6" strokeWidth={3.5} aria-hidden="true" />
          </PageButton>
          <span role="img" aria-label={`${page + 1} / ${pages}`} className="flex gap-2">
            {pages > 1 &&
              Array.from({ length: pages }, (_, index) => (
                <span
                  key={index}
                  className={cn("h-3 rounded-full", index === page ? "w-7" : "w-3 bg-border")}
                  style={index === page ? { backgroundColor: album.color } : undefined}
                />
              ))}
          </span>
          <PageButton label={t("stickers.nextPage")} disabled={pageIndex === PAGES.length - 1} onClick={() => turn(1)}>
            <ChevronRight className="size-6" strokeWidth={3.5} aria-hidden="true" />
          </PageButton>
        </div>
      </section>
    </div>
  );
}

function PageButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="block-3d flex h-11 w-16 items-center justify-center rounded-2xl text-white active:scale-90 disabled:invisible"
      style={{ "--block": "#6C5CE7" } as CSSProperties}
    >
      {children}
    </button>
  );
}
