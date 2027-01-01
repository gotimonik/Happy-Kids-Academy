"use client";

import { Check, Play } from "lucide-react";
import { Fragment, type CSSProperties } from "react";
import { Emoji } from "@/components/shared/emoji";
import { Skeleton } from "@/components/shared/skeleton-card";
import { StaticLink } from "@/components/shared/static-link";
import { Button } from "@/components/ui/button";
import { PetAvatar } from "@/features/pet/pet-avatar";
import { SurpriseBox } from "@/features/stickers/surprise-box";
import { adventureFor } from "@/lib/adventure/adventure";
import { localDateKey } from "@/lib/date/local-date-key";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { cn } from "@/lib/utils";
import { useActivityStore, useTodaysActivity } from "@/store/activity-store";
import { usePetStore } from "@/store/pet-store";

/**
 * Today's Adventure: learn something, play something, think about something,
 * then open the surprise box. One clear button for a child who doesn't know
 * what to choose. Any activity of the right kind completes a stop, so
 * wandering off the path still counts.
 */
export function AdventurePath() {
  const activityHydrated = useStoreHydrated(useActivityStore);
  const petHydrated = useStoreHydrated(usePetStore);
  const today = useTodaysActivity();
  const petKind = usePetStore((state) => state.kind);
  const wearing = usePetStore((state) => state.wearing);
  const t = useTranslation();

  // The stops depend on the child's own date, which the pre-built page can't know.
  if (!activityHydrated || !petHydrated) return <Skeleton className="h-44 rounded-3xl lg:h-auto" />;

  const stops = adventureFor(localDateKey());
  const isDone = (kind: (typeof stops)[number]["kind"]) => (today[kind]?.length ?? 0) > 0;
  const next = stops.find((stop) => !isDone(stop.kind));

  return (
    <section
      aria-labelledby="adventure-heading"
      className="panel-3d grid grid-cols-[1fr_auto] items-center gap-3 rounded-3xl p-4 lg:flex lg:flex-col lg:items-stretch lg:justify-between"
    >
      <h2 id="adventure-heading" className="font-display text-xl font-bold leading-tight lg:text-center">
        {next ? t("adventure.title") : t("adventure.done")}
      </h2>

      <div className="col-span-2 row-start-2 flex items-start justify-between pt-3">
        {stops.map((stop) => {
          const done = isDone(stop.kind);
          const isNext = stop === next;
          return (
            <Fragment key={stop.kind}>
              <StaticLink
                href={stop.href}
                aria-label={`${t(`adventure.${stop.kind}`)}${done ? " ✓" : ""}`}
                className="relative flex w-14 shrink-0 flex-col min-[360px]:w-16 items-center gap-1.5"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block-3d flex size-13 items-center justify-center rounded-full text-[2rem] min-[360px]:size-14 leading-none",
                    isNext && "animate-breathe ring-4 ring-[#FFCF4D]",
                  )}
                  style={{ "--block": stop.color } as CSSProperties}
                >
                  <Emoji className="drop-3d">{stop.art}</Emoji>
                </span>
                {done && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-8 flex size-7 items-center justify-center rounded-full border-[3px] border-card bg-[#168A50] text-white"
                  >
                    <Check className="size-4" strokeWidth={4} />
                  </span>
                )}
                {/* The pet waits at the next stop. */}
                {isNext && petKind && (
                  <span aria-hidden="true" className="absolute -left-3 -top-5 animate-float text-4xl leading-none">
                    <PetAvatar kind={petKind} wearing={wearing} />
                  </span>
                )}
                <span className="text-sm font-extrabold">{t(`adventure.${stop.kind}`)}</span>
              </StaticLink>
              <span
                aria-hidden="true"
                className={cn("mt-6 h-1.5 min-w-2 flex-1 rounded-full", done ? "bg-[#37C183]" : "bg-secondary")}
              />
            </Fragment>
          );
        })}
        <SurpriseBox compact />
      </div>

      {next && (
        <Button asChild accentColor={next.color} className="col-start-2 row-start-1">
          <StaticLink href={next.href}>
            <Play className="size-5 fill-current" aria-hidden="true" />
            {t("adventure.go")}
          </StaticLink>
        </Button>
      )}
    </section>
  );
}
