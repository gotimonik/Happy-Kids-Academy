"use client";

import { playWin } from "./sounds";

const CHIME = { playWinChime: playWin } as const;

/** The "correct!" chime. See `sounds.ts` for the rest of the app's sound effects. */
export function useChime() {
  return CHIME;
}
