"use client";

import { ChevronRight } from "lucide-react";
import { TILE_GRID } from "@/components/shared/kid-tile";
import { StaticLink as Link } from "@/components/shared/static-link";
import { categories } from "@/data/categories";
import { GAME_REGISTRY } from "@/features/games/game-registry";
import { GameTile } from "@/features/games/game-tile";
import { useTranslation } from "@/lib/i18n/use-translation";
import { BodyCard } from "./body-card";
import { CategoryTile } from "./category-tile";

/** A taste of the Games tab: the ones the youngest children can play straight away. */
const HOME_GAME_IDS = ["balloon-pop", "memory", "coloring", "sound-safari", "drawing", "drag-and-drop"];

export function LearnGrid() {
  const t = useTranslation();

  return (
    <section aria-labelledby="learn-heading" className="flex flex-col gap-3">
      <h2 id="learn-heading" className="font-display text-xl font-bold">
        {t("home.learn")}
      </h2>
      <div className={TILE_GRID}>
        {categories.map((category) => (
          <CategoryTile key={category.slug} category={category} />
        ))}
        <BodyCard />
      </div>
    </section>
  );
}

export function PlayGrid() {
  const t = useTranslation();
  const games = GAME_REGISTRY.filter((game) => HOME_GAME_IDS.includes(game.id));

  return (
    <section aria-labelledby="play-heading" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="play-heading" className="font-display text-xl font-bold">
          {t("home.play")}
        </h2>
        <Link
          href="/games"
          className="flex panel-3d h-10 items-center gap-1 rounded-full pl-4 pr-3 text-sm font-extrabold text-primary shadow-sm active:scale-95"
        >
          {t("home.allGames")}
          <ChevronRight className="size-4" strokeWidth={3} aria-hidden="true" />
        </Link>
      </div>
      <div className={TILE_GRID}>
        {games.map((game) => (
          <GameTile key={game.id} game={game} />
        ))}
      </div>
    </section>
  );
}
