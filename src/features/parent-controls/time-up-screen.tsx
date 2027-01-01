"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Lock } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Emoji } from "@/components/shared/emoji";
import { PetAvatar } from "@/features/pet/pet-avatar";
import { localDateKey } from "@/lib/date/local-date-key";
import { useTranslation } from "@/lib/i18n/use-translation";
import { shouldAskBeforeLeaving } from "@/lib/navigation/trail";
import { requestParentalGate } from "@/lib/parental-gate/request-parental-gate";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useParentControlsStore } from "@/store/parent-controls-store";
import { usePetStore } from "@/store/pet-store";
import { usePlayTimeStore } from "@/store/play-time-store";

/** Long enough to finish a game that was already going when the time ran out. */
const FINISH_UP_SECONDS = 5 * 60;
const EXTRA_MINUTES = 15;
const ALL_DAY_MINUTES = 24 * 60;

/**
 * A friendly end to the day's play, when a grown-up has set a limit. It waits
 * for a lesson or game to finish rather than cutting it off, and only a
 * grown-up can give more time.
 */
export function TimeUpScreen() {
  const limitHydrated = useStoreHydrated(useParentControlsStore);
  const timeHydrated = useStoreHydrated(usePlayTimeStore);
  const limit = useParentControlsStore((state) => state.dailyLimit);
  const day = usePlayTimeStore((state) => state.day);
  const seconds = usePlayTimeStore((state) => state.seconds);
  const allowedSeconds = usePlayTimeStore((state) => state.allowedSeconds);
  const giveExtra = usePlayTimeStore((state) => state.giveExtra);
  const petKind = usePetStore((state) => state.kind);
  const pathname = usePathname();
  const { speak } = useSpeechSynthesis();
  const t = useTranslation();
  const [open, setOpen] = useState(false);

  const over =
    limitHydrated && timeHydrated && limit > 0 && day !== null ? seconds - Math.max(limit * 60, allowedSeconds) : -1;

  useEffect(() => {
    // Checked a moment after each page or time change, once the new page (or its result screen) is showing.
    const timer = setTimeout(() => {
      const isOver = over >= 0 && day === localDateKey();
      setOpen(isOver && (over >= FINISH_UP_SECONDS || !shouldAskBeforeLeaving()));
    }, 600);
    return () => clearTimeout(timer);
  }, [over, day, pathname]);

  useEffect(() => {
    if (open) void speak(t("limit.spoken"));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once each time it opens
  }, [open]);

  async function allow(minutes: number) {
    if (await requestParentalGate("settings")) giveExtra(minutes);
  }

  return (
    <DialogPrimitive.Root open={open}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          // Not on a button: these are for grown-ups, and a stray Enter shouldn't press one.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement | null)?.focus();
          }}
          onEscapeKeyDown={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          className="dark fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 overflow-y-auto bg-gradient-to-b from-[#1b2358] to-[#3a3f86] p-6 text-center text-white outline-none"
        >
          <span aria-hidden="true" className="animate-breathe text-[9rem] leading-none">
            {petKind ? <PetAvatar kind={petKind} wearing={null} asleep /> : <Emoji>🌙</Emoji>}
          </span>
          <DialogPrimitive.Title className="font-display text-3xl font-bold">{t("limit.title")}</DialogPrimitive.Title>
          <p className="max-w-xs text-lg font-bold text-white/85">{t("limit.message")}</p>
          <div className="mt-6 flex flex-col items-center gap-2">
            <p className="flex items-center gap-1.5 text-sm font-bold text-white/70">
              <Lock className="size-4" aria-hidden="true" />
              {t("limit.grownUps")}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {[
                { minutes: EXTRA_MINUTES, label: t("limit.more", { count: EXTRA_MINUTES }) },
                { minutes: ALL_DAY_MINUTES, label: t("limit.noneToday") },
              ].map(({ minutes, label }) => (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => void allow(minutes)}
                  className="h-11 rounded-full bg-white/15 px-5 text-sm font-extrabold active:scale-95"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
