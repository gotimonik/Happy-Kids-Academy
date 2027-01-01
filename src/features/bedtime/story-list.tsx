"use client";

import { Emoji } from "@/components/shared/emoji";
import { StaticLink as Link } from "@/components/shared/static-link";
import { BEDTIME_STORIES, tonightsStory } from "@/lib/bedtime/stories";
import { localDateKey } from "@/lib/date/local-date-key";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useOnDevice } from "@/lib/use-on-device";
import { cn } from "@/lib/utils";

export function StoryList() {
  const t = useTranslation();
  const tonight = useOnDevice(() => tonightsStory(localDateKey()).id, null as string | null);

  return (
    <div className="stagger-in mx-auto grid w-full max-w-2xl grid-cols-2 gap-3.5">
      {BEDTIME_STORIES.map((story) => {
        const isTonight = story.id === tonight;
        return (
          <Link
            key={story.id}
            href={`/bedtime/${story.id}`}
            className={cn(
              "tilt-3d panel-3d flex flex-col items-center gap-2 rounded-3xl px-3 py-4 text-center",
              isTonight && "order-first col-span-2 ring-4 ring-accent",
            )}
          >
            {isTonight && (
              <span className="rounded-full bg-accent px-3 py-0.5 text-sm font-extrabold text-accent-foreground">
                {t("bedtime.tonight")}
              </span>
            )}
            <span aria-hidden="true" className={cn("leading-none", isTonight ? "text-7xl" : "text-5xl")}>
              <Emoji className="drop-3d">{story.art}</Emoji>
            </span>
            <span className="font-display text-base font-bold leading-tight sm:text-lg">{story.title}</span>
          </Link>
        );
      })}
    </div>
  );
}
