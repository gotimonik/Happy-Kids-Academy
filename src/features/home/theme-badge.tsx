"use client";

import { Emoji } from "@/components/shared/emoji";
import { useAppTheme } from "@/lib/themes/use-theme";
import { useSettingsStore } from "@/store/settings-store";

/** The week's theme or today's festival, next to the level and streak. */
export function ThemeBadge() {
  const theme = useAppTheme();
  const language = useSettingsStore((state) => state.language);
  if (!theme) return <span aria-hidden="true" className="h-8 w-32 animate-pulse rounded-full bg-white/60" />;
  return (
    <span
      className="inline-flex min-w-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold text-white shadow-sm"
      style={{ backgroundColor: theme.color }}
    >
      <Emoji>{theme.sky[0] ?? "⭐"}</Emoji>
      <span className="truncate">{theme.name[language]}</span>
    </span>
  );
}
