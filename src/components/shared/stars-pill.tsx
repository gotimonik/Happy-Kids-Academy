"use client";

import { Star } from "lucide-react";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { StaticLink as Link } from "./static-link";
import { cn } from "@/lib/utils";
import { selectTotalStars, useProgressStore } from "@/store/progress-store";

export function StarsPill({ className }: { className?: string }) {
  const totalStars = useProgressStore(selectTotalStars);
  const hydrated = useStoreHydrated(useProgressStore);

  return (
    <Link
      href="/rewards"
      className={cn(
        "flex shrink-0 items-center h-11 gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 text-base font-extrabold text-[#4b3fb0] transition-transform active:scale-95",
        className,
      )}
    >
      <Star className="size-5 shrink-0 fill-current text-[#FFB300]" aria-hidden="true" />
      {hydrated ? (
        <span aria-live="polite">
          {totalStars} <span className="sr-only sm:not-sr-only">stars</span>
        </span>
      ) : (
        <span className="inline-block h-3.5 w-5 animate-pulse rounded-full bg-black/10" aria-hidden="true" />
      )}
    </Link>
  );
}
