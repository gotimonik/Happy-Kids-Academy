"use client";

import { KidTile } from "@/components/shared/kid-tile";
import { useProgressStore } from "@/store/progress-store";
import type { LearningCategory } from "@/types/category";

export function CategoryTile({ category }: { category: LearningCategory }) {
  const stars = useProgressStore((state) => state.starsByCategory[category.slug] ?? 0);

  return (
    <KidTile
      href={`/learn/${category.slug}`}
      title={category.title}
      art={category.icon}
      color={category.color}
      stars={stars}
    />
  );
}
