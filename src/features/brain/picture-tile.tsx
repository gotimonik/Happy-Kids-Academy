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
        "flex aspect-square items-center justify-center tilt-3d panel-3d rounded-2xl border-[3px] border-transparent leading-none",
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
