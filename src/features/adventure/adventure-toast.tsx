"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Emoji } from "@/components/shared/emoji";
import { playWin } from "@/lib/audio/sounds";
import { localDateKey } from "@/lib/date/local-date-key";
import { useTranslation } from "@/lib/i18n/use-translation";
import { ACTIVITY_KINDS, useActivityStore, type ActivityKind } from "@/store/activity-store";

const SHOW_MS = 2600;

/**
 * A small "Learn – done!" that drops in the moment an adventure stop is
 * completed, wherever the child is. Lessons especially have no finish line
 * nearby, so without this they wouldn't know.
 */
export function AdventureToast() {
  const [stop, setStop] = useState<ActivityKind | null>(null);
  const t = useTranslation();

  useEffect(
    () =>
      useActivityStore.subscribe((state, previous) => {
        // Only a real activity, not the saved state loading or a reset.
        if (state.total !== previous.total + 1 || state.day !== localDateKey()) return;
        const before = previous.day === state.day ? previous.today : {};
        const completed = ACTIVITY_KINDS.find((kind) => state.today[kind]?.length === 1 && !before[kind]?.length);
        if (!completed) return;
        setStop(completed);
        playWin();
      }),
    [],
  );

  useEffect(() => {
    if (!stop) return;
    const timer = setTimeout(() => setStop(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [stop]);

  return (
    <div className="pointer-events-none fixed inset-x-4 top-[calc(env(safe-area-inset-top)+4.25rem)] z-[60] flex justify-center">
      <AnimatePresence>
        {stop && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: -24, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className="panel-3d flex items-center gap-2 rounded-full px-5 py-2 text-base font-extrabold"
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              <Emoji>🎉</Emoji>
            </span>
            {t("adventure.stopDone", { stop: t(`adventure.${stop}`) })}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
