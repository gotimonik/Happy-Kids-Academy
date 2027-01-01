"use client";

import { Star } from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Emoji } from "./emoji";
import { StaticLink as Link } from "./static-link";

/** Short words like "ABC" or "1+2", drawn as chunky raised letters instead of a picture. */
const LETTER_COLORS = ["#F0506A", "#2E86F0", "#F59A0B"];

function TileArt({ art }: { art: string }) {
  if (/\p{Extended_Pictographic}/u.test(art)) return <Emoji className="drop-3d">{art}</Emoji>;
  const letters = /^[\x20-\x7e×]+$/.test(art) ? Array.from(art) : [art];
  return (
    <span className={cn("text-sticker font-display font-extrabold", letters.length > 1 ? "text-[0.66em]" : "text-[0.9em]")}>
      {letters.map((letter, index) => (
        <span key={index} style={{ color: LETTER_COLORS[letters.length > 1 ? index % 3 : 0] }}>
          {letter}
        </span>
      ))}
    </span>
  );
}

/**
 * The one picture button used for every category and game: a white-framed
 * picture card. The picture stands in a sunny window in a light shade of the
 * card's color, over a wavy name plate in the full color. It leans toward the
 * finger and squashes when pressed. Picture first, short name under it, so it works for children
 * who can't read yet.
 */
export function KidTile({
  href,
  title,
  art,
  color,
  stars,
  note,
}: {
  href: string;
  title: string;
  /** An emoji, or short text like "ABC". */
  art: string;
  color: string;
  /** 0–3 earned stars. Omit for tiles that don't collect stars. */
  stars?: number;
  /** A short line under the title, e.g. "Level 3". */
  note?: string;
}) {
  return (
    <Link
      href={href}
      className="tilt-3d kid-card flex flex-col rounded-[1.75rem] p-1 text-center text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      style={{ "--block": color } as CSSProperties}
    >
      <span aria-hidden="true" className="kid-card-window flex h-[5.25rem] items-center justify-center rounded-t-[1.5rem] pb-1.5">
        <span className="float-3d flex text-[3.6rem] leading-none">
          <TileArt art={art} />
        </span>
      </span>
      <span className="kid-card-plate relative flex flex-1 flex-col items-center justify-center gap-1 rounded-b-[1.5rem] px-1 pb-2 pt-0.5">
        {/* The wavy top edge, overlapping the window by a hair so no gap shows between them. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 12"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-[calc(100%-1px)] h-2.5 w-full"
        >
          <path fill="var(--plate)" d="M0 7C16 -1 32 -1 50 5S84 13 100 4V12H0Z" />
        </svg>
        <span className="font-display text-[0.95rem] font-bold leading-[1.1] max-[359px]:text-[0.82rem] [text-shadow:0_1px_2px_rgba(0,0,0,0.25)] sm:text-base">
          {title}
        </span>
        {note && <span className="rounded-full bg-black/20 px-2 text-xs font-extrabold leading-5">{note}</span>}
        {stars !== undefined && (
          <span className="flex gap-0.5" role="img" aria-label={`${stars} of 3 stars`}>
            {[0, 1, 2].map((i) => (
              <Star
                key={i}
                className={cn("size-3.5", i < stars ? "fill-[#FFE066] text-[#FFE066]" : "fill-black/25 text-transparent")}
              />
            ))}
          </span>
        )}
      </span>
    </Link>
  );
}

/** The grid tiles sit in: three across on a phone, more on bigger screens. Tiles hop in one after another. */
export const TILE_GRID =
  "stagger-in grid grid-cols-3 gap-x-2.5 gap-y-4 pt-1 sm:grid-cols-4 sm:gap-x-4 lg:grid-cols-6";
