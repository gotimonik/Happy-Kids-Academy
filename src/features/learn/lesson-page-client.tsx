"use client";

import { Skeleton } from "@/components/shared/skeleton-card";
import { useDisplayCategory } from "@/lib/categories/use-display-category";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useLessonPositionStore } from "@/store/lesson-position-store";
import type { LearningCategory } from "@/types/category";
import { LessonCarousel } from "./lesson-carousel";

export function LessonPageClient({ category }: { category: LearningCategory }) {
  const displayCategory = useDisplayCategory(category);
  const hydrated = useStoreHydrated(useLessonPositionStore);

  // Wait for the saved position, so card 1 doesn't flash (and speak) first.
  if (!hydrated) return <Skeleton className="mx-auto h-[28rem] w-full max-w-md rounded-[2rem]" />;
  return <LessonCarousel category={displayCategory} />;
}
