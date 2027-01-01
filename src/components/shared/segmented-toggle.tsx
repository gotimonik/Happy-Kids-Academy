"use client";

import { cn } from "@/lib/utils";

export interface SegmentedToggleOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

/**
 * A 2+ option pill switcher; the active option fills with the accent color.
 */
export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  color,
  "aria-label": ariaLabel,
}: {
  options: readonly SegmentedToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  color: string;
  "aria-label": string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex gap-1 rounded-full bg-card p-1.5 shadow-sm"
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={isActive}
            className={cn(
              "h-9 min-w-14 rounded-full px-4 text-base font-extrabold transition-colors",
              isActive ? "text-white" : "text-muted-foreground",
            )}
            style={isActive ? { backgroundColor: color } : undefined}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
