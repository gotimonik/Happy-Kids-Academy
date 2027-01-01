"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { useSettingsStore } from "@/store/settings-store";

/** One tap to silence (or bring back) both the voice and the sound effects. */
export function SoundToggle() {
  const on = useSettingsStore((state) => state.voiceOn || state.musicOn);
  const setSound = useSettingsStore((state) => state.setSound);
  const { cancel } = useSpeechSynthesis();
  const t = useTranslation();
  const Icon = on ? Volume2 : VolumeX;

  return (
    <button
      type="button"
      aria-label={t("nav.sound")}
      aria-pressed={on}
      onClick={() => {
        if (on) cancel();
        setSound(!on);
      }}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/20 transition-transform active:scale-90"
    >
      <Icon className="size-6" aria-hidden="true" />
    </button>
  );
}
