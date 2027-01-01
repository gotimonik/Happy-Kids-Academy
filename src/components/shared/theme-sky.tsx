"use client";

import { usePathname } from "next/navigation";
import { useAppTheme } from "@/lib/themes/use-theme";
import { Emoji } from "./emoji";

const SPOTS = [
  { left: "3%", top: "24%", size: "2.5rem", delay: "0s" },
  { left: "86%", top: "44%", size: "2.75rem", delay: "-1.1s" },
  { left: "12%", top: "60%", size: "2.25rem", delay: "-2s" },
] as const;

/**
 * This week's theme (or today's festival) floating in the sky. Not on Home or
 * phones, where the cards fill the width and these would only peek out from
 * behind them. Home names the theme in its own badge instead.
 */
export function ThemeSky() {
  const theme = useAppTheme();
  const pathname = usePathname();
  if (!theme || pathname === "/") return null;
  return SPOTS.map((spot, index) => (
    <span
      key={`${theme.id}-${index}`}
      className="animate-float absolute leading-none max-md:hidden dark:opacity-25"
      style={{ left: spot.left, top: spot.top, fontSize: spot.size, animationDelay: spot.delay }}
    >
      <Emoji>{theme.sky[index] ?? ""}</Emoji>
    </span>
  ));
}
