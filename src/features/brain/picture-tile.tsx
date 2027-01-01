"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A tappable answer picture, shared by the Brain Gym games. */
export function PictureTile({
  label,
  onSelect,
  disabled,
  mark,
  className,
  children,
}: {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  /** Outlines the tile once it has been judged. */
  mark?: "correct" | "incorrect" | null;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      data-own-sound
      aria-label={label}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex aspect-square items-center justify-center rounded-3xl border-4 border-card bg-card leading-none shadow-[0_4px_0_0_rgba(40,80,130,0.16)] transition-transform active:scale-95",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        mark === "correct" && "scale-105 border-success",
        mark === "incorrect" && "animate-wiggle border-[#E8740C]",
        className,
      )}
    >
      {children}
    </button>
  );
}
