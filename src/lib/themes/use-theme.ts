"use client";

import { useEffect, useState } from "react";
import { localDateKey } from "@/lib/date/local-date-key";
import { themeFor, type AppTheme } from "./themes";

/** Today's theme, or `null` until the page is running on the child's own device and knows the date. */
export function useAppTheme(): AppTheme | null {
  const [theme, setTheme] = useState<AppTheme | null>(null);
  useEffect(() => {
    const update = () => setTheme(themeFor(localDateKey()));
    update();
    // The app may have been left open overnight.
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return theme;
}
