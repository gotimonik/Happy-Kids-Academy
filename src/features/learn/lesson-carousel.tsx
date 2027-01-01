"use client";

import { Emoji } from "@/components/shared/emoji";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { ConfettiOverlay } from "@/components/shared/confetti-overlay";
import { StaticLink } from "@/components/shared/static-link";
import { Button } from "@/components/ui/button";
import { playFanfare } from "@/lib/audio/sounds";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/lib/i18n/use-translation";
import { trackEvent } from "@/lib/analytics/track-event";
import { cn } from "@/lib/utils";
import { useActivityStore } from "@/store/activity-store";
import { useLessonPositionStore } from "@/store/lesson-position-store";
import { useProgressStore } from "@/store/progress-store";
import type { LearningCategory } from "@/types/category";
import { FlashCard } from "./flash-card";

/**
 * The "More about X" paragraph, collapsed by default. It's genuinely useful
 * reading content (see `LearningItem.longDescription`'s doc), but at 5-7
 * sentences it's also the single biggest thing pushing this page below the
 * fold — collapsing it behind a tap keeps that content available without
 * forcing everyone to scroll past it just to reach Back/Next. `key={item.id}`
 * on the call site remounts this fresh per item, so flipping to the next
 * letter/item always starts collapsed again rather than carrying over
 * whatever the previous item's toggle was left at.
 */
function ItemLongDescription({
  text,
  label,
  accentColor,
}: {
  text: string;
  label: string;
  accentColor: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const t = useTranslation();

  return (
    <div className="rounded-3xl bg-card p-4 text-left sm:p-5">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <span className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
          <BookOpen aria-hidden="true" className="size-4" style={{ color: accentColor }} />
          {t("learn.moreAbout", { label })}
        </span>
        <span
          className="flex shrink-0 items-center gap-1 text-xs font-bold"
          style={{ color: accentColor }}
        >
          {expanded ? t("common.showLess") : t("common.readMore")}
          <ChevronDown
            aria-hidden="true"
            className={cn("size-4 transition-transform", expanded && "rotate-180")}
          />
        </span>
      </button>
      {expanded && (
        <p className="mt-3 text-sm leading-relaxed text-foreground/90 sm:text-base">{text}</p>
      )}
    </div>
  );
}

/** How far a finger has to travel sideways to count as a page turn. */
const SWIPE_PX = 50;

/** Turning this many cards in one visit counts as an activity. */
export const CARDS_PER_ACTIVITY = 5;

export function LessonCarousel({ category }: { category: LearningCategory }) {
  const total = category.items.length;
  const savePosition = useLessonPositionStore((state) => state.setPosition);
  const [index, setIndex] = useState(() => {
    const saved = useLessonPositionStore.getState().positions[category.slug] ?? 0;
    return saved < total ? saved : 0;
  });
  const [finished, setFinished] = useState(false);
  const incrementLessonsCompleted = useProgressStore((state) => state.incrementLessonsCompleted);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const t = useTranslation();
  const item = category.items[index];

  const goTo = useCallback(
    (next: number) => {
      setIndex(next);
      savePosition(category.slug, next);
    },
    [category.slug, savePosition],
  );

  // Whole lessons are long (up to 100 cards), so a good stretch counts as an activity.
  const cardsSeen = useRef(0);

  const goNext = useCallback(() => {
    if (finished) return;
    cardsSeen.current += 1;
    if (cardsSeen.current === CARDS_PER_ACTIVITY || (index === total - 1 && cardsSeen.current < CARDS_PER_ACTIVITY)) {
      useActivityStore.getState().recordActivity("learn", category.slug);
    }
    if (index < total - 1) {
      goTo(index + 1);
      return;
    }
    savePosition(category.slug, 0);
    setFinished(true);
    incrementLessonsCompleted();
    playFanfare();
    trackEvent("lesson_complete", { category: category.slug, items_count: total });
  }, [finished, index, total, goTo, savePosition, category.slug, incrementLessonsCompleted]);

  const goBack = useCallback(() => {
    if (!finished && index > 0) goTo(index - 1);
  }, [finished, index, goTo]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goBack();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goBack]);

  if (finished) {
    return (
      <div
        data-activity-done
        className="mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-3xl panel-3d p-6 text-center">
        <ConfettiOverlay />
        <span aria-hidden="true" className="animate-float text-7xl leading-none">
          <Emoji className="drop-3d">🏅</Emoji>
        </span>
        <h2 className="font-display text-3xl font-bold">{t("learn.finishedTitle")}</h2>
        <p className="text-lg font-bold text-muted-foreground">{t("learn.finishedDescription", { count: total })}</p>
        <div className="mt-2 flex w-full flex-col gap-4">
          <Button asChild size="kid" accentColor={category.color}>
            <StaticLink href={`/learn/${category.slug}/quiz`}>{t("learn.tile.quizTitle")}</StaticLink>
          </Button>
          <Button
            type="button"
            size="kid"
            variant="outline"
            onClick={() => {
              goTo(0);
              setFinished(false);
            }}
          >
            {t("learn.again")}
          </Button>
        </div>
      </div>
    );
  }

  if (!item) return null;

  return (
    // `max-w-md`: the same single column the writing, drawing and coloring screens use.
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center gap-3">
        <Progress
          value={((index + 1) / total) * 100}
          className="h-3 flex-1 bg-card"
          indicatorStyle={{ backgroundColor: category.color }}
        />
        <span className="shrink-0 text-sm font-extrabold">
          {index + 1} / {total}
        </span>
      </div>

      <div
        // `pan-y`: the page still scrolls up and down, sideways is ours.
        className="touch-pan-y"
        onPointerDown={(event) => {
          swipeStart.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
        onPointerUp={(event) => {
          const start = swipeStart.current;
          swipeStart.current = null;
          if (!start) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(event.clientY - start.y)) return;
          if (dx < 0) goNext();
          else goBack();
        }}
      >
        <FlashCard key={item.id} item={item} accentColor={category.color} />
      </div>

      {/* Always right under the card and never pinned, so it can't cover a tall card. */}
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          size="kid"
          className="w-16 px-0"
          aria-label={t("learn.back")}
          onClick={goBack}
          disabled={index === 0}
        >
          <ChevronLeft className="size-6" strokeWidth={3} aria-hidden="true" />
        </Button>
        <Button type="button" size="kid" className="flex-1" accentColor={category.color} onClick={goNext}>
          {index < total - 1 ? t("learn.next") : t("learn.finish")}
          <ChevronRight className="size-6" strokeWidth={3} aria-hidden="true" />
        </Button>
      </div>

      {/* Reading for a grown-up to share; collapsed so it doesn't push anything around. */}
      {item.longDescription && (
        <ItemLongDescription
          key={`desc-${item.id}`}
          text={item.longDescription}
          label={item.label}
          accentColor={category.color}
        />
      )}
    </div>
  );
}
