"use client";

import { Emoji } from "@/components/shared/emoji";
import { ChevronRight, Star } from "lucide-react";
import type { CSSProperties } from "react";
import { StaticLink as Link } from "@/components/shared/static-link";
import { SegmentedToggle } from "@/components/shared/segmented-toggle";
import { ClearWritingProgressButton } from "@/features/writing-practice/clear-writing-progress-button";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useProgressStore } from "@/store/progress-store";
import { useSettingsStore } from "@/store/settings-store";
import { selectCategoryTracedCount, useWritingPracticeStore } from "@/store/writing-practice-store";
import type { LearningCategory } from "@/types/category";

const QUIZ_COLOR = "#E0358B";
const PRACTICE_COLOR = "#E8740C";

interface ActionTile {
  readonly href: string;
  readonly title: string;
  readonly subtitle: string;
  readonly art: string;
  readonly color: string;
}

function ActionCard({ tile }: { tile: ActionTile }) {
  return (
    <Link
      href={tile.href}
      className="tilt-3d block-3d flex min-h-18 items-center gap-3 rounded-3xl px-3.5 py-2 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      style={{ "--block": tile.color } as CSSProperties}
    >
      <span aria-hidden="true" className="float-3d text-[3.25rem] leading-none">
        <Emoji className="drop-3d">{tile.art}</Emoji>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl font-bold leading-tight">{tile.title}</span>
        <span className="block text-sm font-bold text-white/90">{tile.subtitle}</span>
      </span>
      <ChevronRight className="size-6 shrink-0" strokeWidth={3} aria-hidden="true" />
    </Link>
  );
}

export function CategoryHub({ category }: { category: LearningCategory }) {
  const stars = useProgressStore((state) => state.starsByCategory[category.slug] ?? 0);
  const alphabetCase = useSettingsStore((state) => state.alphabetCase);
  const numberScript = useSettingsStore((state) => state.numberScript);
  const setAlphabetCase = useSettingsStore((state) => state.setAlphabetCase);
  const setNumberScript = useSettingsStore((state) => state.setNumberScript);
  const writingHydrated = useStoreHydrated(useWritingPracticeStore);
  const tracedCount = useWritingPracticeStore((state) =>
    category.trace ? selectCategoryTracedCount(state, category.slug) : 0,
  );
  const t = useTranslation();

  const traceableCount = category.items.filter((item) => Boolean(item.symbol)).length;
  const hasWritingProgress = category.trace && writingHydrated && tracedCount > 0;

  const tiles: ActionTile[] = [
    {
      href: `/learn/${category.slug}/lesson`,
      title: t("learn.tile.learnTitle"),
      subtitle: t("learn.tile.learnSubtitle", { count: category.items.length }),
      art: "📖",
      color: category.color,
    },
    {
      href: `/learn/${category.slug}/quiz`,
      title: t("learn.tile.quizTitle"),
      subtitle: t("learn.tile.quizSubtitle"),
      art: "🎯",
      color: QUIZ_COLOR,
    },
  ];

  if (category.slug === "body-parts") {
    tiles.unshift({
      href: "/games/body-3d",
      title: t("body.title"),
      subtitle: t("body.subtitle"),
      art: "🧒",
      color: "#0984E3",
    });
  }

  if (category.trace) {
    tiles.push({
      href: `/learn/${category.slug}/practice`,
      title: t("learn.tile.practiceTitle"),
      // Once there's saved trace progress, tease it right on the tile
      // instead of the generic subtitle — it's the first place a returning
      // child (or a parent checking in) would look for "how far did I get".
      subtitle: hasWritingProgress
        ? t("practice.tracedOf", { done: tracedCount, total: traceableCount })
        : t("learn.tile.practiceSubtitle"),
      art: "✏️",
      color: PRACTICE_COLOR,
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col items-center gap-3 pt-2 text-center">
        <span
          aria-hidden="true"
          className="animate-float font-display text-8xl font-extrabold leading-none"
          style={{ color: category.color }}
        >
          <Emoji className="drop-3d">{category.icon}</Emoji>
        </span>
        <h1 className="sr-only">{category.title}</h1>
        <span className="flex gap-1" role="img" aria-label={`${stars} of 3 stars earned in this category`}>
          {[0, 1, 2].map((i) => (
            <Star
              key={i}
              className={i < stars ? "size-7 fill-[#FFB300] text-[#FFB300]" : "size-7 fill-card text-border"}
              aria-hidden="true"
            />
          ))}
        </span>

        {category.slug === "alphabet" && (
          <SegmentedToggle
            aria-label="Letter style"
            color={category.color}
            value={alphabetCase}
            onChange={setAlphabetCase}
            options={[
              { value: "single", label: "A" },
              { value: "double", label: "Aa" },
            ]}
          />
        )}
        {category.slug === "numbers" && (
          <SegmentedToggle
            aria-label="Number script"
            color={category.color}
            value={numberScript}
            onChange={setNumberScript}
            options={[
              { value: "english", label: "123" },
              { value: "gujarati", label: "૧૨૩" },
            ]}
          />
        )}
      </header>

      <div className="mx-auto stagger-in grid w-full max-w-md gap-4">
        {tiles.map((tile) => (
          <ActionCard key={tile.href} tile={tile} />
        ))}
      </div>

      {hasWritingProgress && (
        <div className="flex justify-center">
          <ClearWritingProgressButton categorySlug={category.slug} categoryTitle={category.title} />
        </div>
      )}
    </div>
  );
}
