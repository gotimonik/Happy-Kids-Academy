"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  INITIAL_SETTINGS,
  type AlphabetCase,
  type AppLanguage,
  type NumberScript,
  type SettingsState,
} from "@/types/settings";

interface SettingsActions {
  setLanguage: (language: AppLanguage) => void;
  toggleVoice: () => void;
  toggleMusic: () => void;
  /** Voice and sound effects together, for the header's mute button. */
  setSound: (on: boolean) => void;
  setAlphabetCase: (mode: AlphabetCase) => void;
  setNumberScript: (script: NumberScript) => void;
}

export type SettingsStore = SettingsState & SettingsActions;

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...INITIAL_SETTINGS,
      setLanguage: (language) => set(() => ({ language })),
      toggleVoice: () => set((state) => ({ voiceOn: !state.voiceOn })),
      toggleMusic: () => set((state) => ({ musicOn: !state.musicOn })),
      setSound: (on) => set(() => ({ voiceOn: on, musicOn: on })),
      setAlphabetCase: (mode) => set(() => ({ alphabetCase: mode })),
      setNumberScript: (script) => set(() => ({ numberScript: script })),
    }),
    { name: "hka-settings" },
  ),
);
