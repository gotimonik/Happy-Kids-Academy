"use client";

import { Star } from "lucide-react";
import type { ReactNode } from "react";
import { tileGradient } from "@/lib/ui/tile-gradient";
import { cn } from "@/lib/utils";
import { StaticLink as Link } from "./static-link";

/**
 * The one big picture button used for every category and game: a large
 * picture first, a short name under it, so it works for children who can't
 * read yet. Presses down when tapped, like the app's buttons.
 */
export function KidTile({
  href,
  title,
  art,
  color,
  stars,
  note,
  className,
}: {
  href: string;
  title: string;
  /** An emoji, or short text like "ABC". */
  art: ReactNode;
  color: string;
  /** 0–3 earned stars. Omit for tiles that don't collect stars. */
  stars?: number;
  /** A short line under the title, e.g. "Level 3". */
  note?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex min-h-36 flex-col items-center justify-center gap-2 rounded-3xl px-2 py-4 text-center text-white",
        "shadow-[0_6px_0_0_color-mix(in_srgb,var(--tile)_78%,black)] transition-transform duration-100 active:translate-y-[5px] active:shadow-[0_1px_0_0_color-mix(in_srgb,var(--tile)_78%,black)]",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:hover:brightness-105",
        className,
      )}
      style={{ ...tileGradient(color), ["--tile" as string]: color }}
    >
      <span
        aria-hidden="true"
        className="flex h-16 items-center justify-center font-display text-[3.5rem] font-extrabold leading-none"
      >
        {art}
      </span>
      <span className="font-display text-xl font-bold leading-tight">{title}</span>
      {note && <span className="rounded-full bg-black/20 px-3 py-0.5 text-sm font-extrabold">{note}</span>}
      {stars !== undefined && (
        <span className="flex gap-0.5" role="img" aria-label={`${stars} of 3 stars`}>
          {[0, 1, 2].map((i) => (
            <Star
              key={i}
              className={cn("size-4", i < stars ? "fill-[#FFE066] text-[#FFE066]" : "fill-black/20 text-transparent")}
            />
          ))}
        </span>
      )}
    </Link>
  );
}
