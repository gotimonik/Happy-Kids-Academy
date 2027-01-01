"use client";

import { Emoji } from "@/components/shared/emoji";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { StaticLink as Link } from "./static-link";
import { cn } from "@/lib/utils";
import { selectTotalStars, useProgressStore } from "@/store/progress-store";

/**
 * The child's star count. Opens Rewards, except inside an activity
 * (`asLink={false}`), where a stray tap shouldn't throw away the game.
 */
export function StarsPill({ asLink = true }: { asLink?: boolean }) {
  const totalStars = useProgressStore(selectTotalStars);
  const hydrated = useStoreHydrated(useProgressStore);

  const className =
    "flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-white px-3 text-sm font-extrabold text-[#4b3fb0]";
  const content = (
    <>
      <span aria-hidden="true" className="text-lg leading-none">
        <Emoji>⭐</Emoji>
      </span>
      {hydrated ? (
        <span aria-live="polite">
          {totalStars} <span className="sr-only lg:not-sr-only">stars</span>
        </span>
      ) : (
        <span className="inline-block h-3.5 w-5 animate-pulse rounded-full bg-black/10" aria-hidden="true" />
      )}
    </>
  );

  if (!asLink) return <span className={className}>{content}</span>;
  return (
    <Link href="/rewards" className={cn(className, "transition-transform active:scale-95")}>
      {content}
    </Link>
  );
}
