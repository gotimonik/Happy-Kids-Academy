"use client";

import { KidTile } from "@/components/shared/kid-tile";
import { useProgressStore } from "@/store/progress-store";
import type { LearningCategory } from "@/types/category";

export function CategoryTile({ category }: { category: LearningCategory }) {
  const stars = useProgressStore((state) => state.starsByCategory[category.slug] ?? 0);
  // Text art ("ABC") needs to be smaller than a single emoji to fit the tile.
  const isText = /^[A-Z0-9+]{2,}$/.test(category.icon);

  return (
    <KidTile
      href={`/learn/${category.slug}`}
      title={category.title}
      art={isText ? <span className="text-[2.75rem]">{category.icon}</span> : category.icon}
      color={category.color}
      stars={stars}
    />
  );
}
