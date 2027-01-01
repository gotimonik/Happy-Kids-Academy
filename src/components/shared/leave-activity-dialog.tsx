"use client";

import { Play } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTranslation } from "@/lib/i18n/use-translation";
import { backTarget } from "@/lib/navigation/trail";
import { useGoBack } from "@/lib/navigation/use-go-back";
import { useSpeechSynthesis } from "@/lib/speech/use-speech-synthesis";
import { useLeaveDialogStore } from "@/store/leave-dialog-store";
import { Emoji } from "./emoji";

/** The lists a child can return to, each with the picture they know it by. */
const PLACES = {
  "/": { labelKey: "nav.home", art: "🏠" },
  "/games": { labelKey: "nav.games", art: "🎮" },
  "/games/times-tables": { labelKey: "nav.games", art: "🎮" },
  "/brain": { labelKey: "brain.title", art: "🧠" },
  "/bedtime": { labelKey: "bedtime.title", art: "🌙" },
  "/rewards": { labelKey: "nav.rewards", art: "🏆" },
  "/parents": { labelKey: "nav.parents", art: "👪" },
} as const;

/**
 * Shown when Back is pressed in the middle of a lesson, quiz or game, so a
 * stray tap doesn't lose it. The question is read aloud, and each choice has
 * a picture. Staying is the big green choice; closing the popup any other
 * way (X, outside, Back again) also stays.
 */
export function LeaveActivityDialog() {
  const open = useLeaveDialogStore((state) => state.open);
  const setOpen = useLeaveDialogStore((state) => state.setOpen);
  const pathname = usePathname();
  const goBack = useGoBack();
  const { speak } = useSpeechSynthesis();
  const t = useTranslation();

  // The page changed some other way (a link, the browser's own Back).
  useEffect(() => setOpen(false), [pathname, setOpen]);

  useEffect(() => {
    if (open) void speak(t("leave.spoken"));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once each time it opens
  }, [open]);

  const target = open ? (backTarget() ?? "/") : "/";
  const place = PLACES[target as keyof typeof PLACES] ?? PLACES["/"];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent aria-describedby={undefined} className="max-w-xs rounded-3xl text-center">
        <DialogHeader className="items-center text-center sm:px-8 sm:text-center">
          <span aria-hidden="true" className="animate-float text-7xl leading-none">
            <Emoji className="drop-3d">👋</Emoji>
          </span>
          <DialogTitle className="text-2xl">{t("leave.title")}</DialogTitle>
        </DialogHeader>
        <div className="mt-3 flex flex-col gap-3.5">
          <Button type="button" size="kid" accentColor="#1FA866" onClick={() => setOpen(false)}>
            <Play className="size-6 fill-current" aria-hidden="true" />
            {t("leave.stay")}
          </Button>
          <Button
            type="button"
            size="kid"
            variant="outline"
            className="px-3 text-base"
            onClick={() => {
              setOpen(false);
              goBack();
            }}
          >
            <span aria-hidden="true" className="text-3xl leading-none">
              <Emoji>{place.art}</Emoji>
            </span>
            {t("leave.go", { place: t(place.labelKey) })}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
