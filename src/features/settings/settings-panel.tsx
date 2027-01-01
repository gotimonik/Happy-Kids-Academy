"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { ChevronRight, Globe, Moon, Music, RotateCcw, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/shared/skeleton-card";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { cn } from "@/lib/utils";
import { requestParentalGate } from "@/lib/parental-gate/request-parental-gate";
import { trackEvent } from "@/lib/analytics/track-event";
import { useBrainStore } from "@/store/brain-store";
import { useLessonPositionStore } from "@/store/lesson-position-store";
import { useProgressStore } from "@/store/progress-store";
import { useSettingsStore } from "@/store/settings-store";
import { useDailyChallengeStore } from "@/store/daily-challenge-store";
import { useDailyPickStore } from "@/store/daily-pick-store";
import { useStreakStore } from "@/store/streak-store";
import { useWritingPracticeStore } from "@/store/writing-practice-store";
import { LANGUAGE_LABELS, type AppLanguage } from "@/types/settings";

const LANGUAGES: readonly { value: AppLanguage; label: string }[] = [
  { value: "en", label: "ABC" },
  { value: "gu", label: "ગુ" },
  { value: "hi", label: "हि" },
];

function SettingRow({
  icon,
  label,
  control,
  accentColor,
}: {
  icon: React.ReactNode;
  label: string;
  control: React.ReactNode;
  accentColor: string;
}) {
  return (
    <div className="flex min-h-[4.5rem] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-3xl bg-card p-3 pr-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: `color-mix(in srgb, ${accentColor} 16%, transparent)`, color: accentColor }}
        >
          {icon}
        </span>
        <span className="font-display text-xl font-bold">{label}</span>
      </div>
      {control}
    </div>
  );
}

function SettingsPanelSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading settings" className="flex flex-col gap-3">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-[4.5rem] w-full rounded-3xl" />
      ))}
    </div>
  );
}

export function SettingsPanel() {
  const language = useSettingsStore((state) => state.language);
  const voiceOn = useSettingsStore((state) => state.voiceOn);
  const musicOn = useSettingsStore((state) => state.musicOn);
  const setLanguage = useSettingsStore((state) => state.setLanguage);
  const toggleVoice = useSettingsStore((state) => state.toggleVoice);
  const toggleMusic = useSettingsStore((state) => state.toggleMusic);
  const resetProgress = useProgressStore((state) => state.resetProgress);
  const resetWritingPractice = useWritingPracticeStore((state) => state.resetAll);
  const resetStreak = useStreakStore((state) => state.resetAll);
  const resetDailyChallenge = useDailyChallengeStore((state) => state.resetAll);
  const resetBrain = useBrainStore((state) => state.resetAll);
  const resetLessonPositions = useLessonPositionStore((state) => state.resetAll);
  const resetDailyPick = useDailyPickStore((state) => state.resetAll);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const hydrated = useStoreHydrated(useSettingsStore);
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslation();

  if (!hydrated) return <SettingsPanelSkeleton />;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
      <h1 className="font-display text-2xl font-bold max-md:sr-only">{t("settings.title")}</h1>

      <SettingRow
        accentColor="#45AAF2"
        icon={<Globe className="size-6" />}
        label={t("settings.language")}
        control={
          // Every language is visible and labelled in its own script, so
          // it can always be switched back by someone who can't read the current one.
          <div role="radiogroup" aria-label={t("settings.language")} className="flex gap-1.5">
            {LANGUAGES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={language === value}
                aria-label={LANGUAGE_LABELS[value]}
                onClick={() => {
                  setLanguage(value);
                  trackEvent("language_change");
                }}
                className={cn(
                  "flex size-12 items-center justify-center rounded-2xl text-lg font-extrabold transition-transform active:scale-95",
                  language === value ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        }
      />
      <SettingRow
        accentColor="#6C5CE7"
        icon={<Volume2 className="size-6" />}
        label={t("settings.voice")}
        control={<Switch checked={voiceOn} onCheckedChange={toggleVoice} aria-label="Toggle voice" />}
      />
      <SettingRow
        accentColor="#FF69B4"
        icon={<Music className="size-6" />}
        label={t("settings.music")}
        control={<Switch checked={musicOn} onCheckedChange={toggleMusic} aria-label="Toggle music" />}
      />

      <SettingRow
        accentColor="#4A5A8A"
        icon={<Moon className="size-6" />}
        label={t("settings.darkMode")}
        control={
          <Switch
            checked={resolvedTheme === "dark"}
            onCheckedChange={(dark) => setTheme(dark ? "dark" : "light")}
            aria-label={t("settings.darkMode")}
          />
        }
      />

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <button
          type="button"
          className="w-full text-left"
          onClick={async () => {
            if (await requestParentalGate("erase")) setConfirmOpen(true);
          }}
        >
          <SettingRow
            accentColor="#D63031"
            icon={<RotateCcw className="size-6" />}
            label={t("settings.resetProgress")}
            control={<ChevronRight className="size-6 text-muted-foreground" aria-hidden="true" />}
          />
        </button>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("settings.resetConfirmTitle")}</DialogTitle>
            <DialogDescription>{t("settings.resetConfirmDescription")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetProgress();
                resetWritingPractice();
                resetStreak();
                resetDailyChallenge();
                resetDailyPick();
                resetLessonPositions();
                resetBrain();
                trackEvent("reset_progress");
                setConfirmOpen(false);
              }}
            >
              {t("settings.resetConfirmButton")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <p className="mt-4 text-center text-sm text-muted-foreground">{t("settings.offlineNote")}</p>
      <p className="text-center text-xs text-muted-foreground">Happy Kids Academy</p>
    </div>
  );
}
