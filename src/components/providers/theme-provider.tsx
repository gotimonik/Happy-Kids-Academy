"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

type ThemeProviderProps = ComponentProps<typeof NextThemesProvider>;

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  // Bedtime is always night, without touching the theme chosen in Settings.
  const isBedtime = usePathname().startsWith("/bedtime");
  return (
    <NextThemesProvider {...props} forcedTheme={isBedtime ? "dark" : undefined}>
      {children}
    </NextThemesProvider>
  );
}
