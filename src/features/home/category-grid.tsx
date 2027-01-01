"use client";

import { ChevronRight } from "lucide-react";
import { StaticLink as Link } from "@/components/shared/static-link";
import { categories } from "@/data/categories";
import { GAME_REGISTRY } from "@/features/games/game-registry";
import { GameTile } from "@/features/games/game-tile";
import { useTranslation } from "@/lib/i18n/use-translation";
import { CategoryTile } from "./category-tile";

/** A taste of the Games tab: the ones the youngest children can play straight away. */
const HOME_GAME_IDS = ["balloon-pop", "memory", "coloring", "sound-safari"];

const GRID = "grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 lg:grid-cols-4";

export function CategoryGrid() {
  const t = useTranslation();
  const games = GAME_REGISTRY.filter((game) => HOME_GAME_IDS.includes(game.id));

  return (
    <>
      <section aria-labelledby="learn-heading" className="flex flex-col gap-3">
        <h2 id="learn-heading" className="font-display text-2xl font-bold">
          {t("home.learn")}
        </h2>
        <div className={GRID}>
          {categories.map((category) => (
            <CategoryTile key={category.slug} category={category} />
          ))}
        </div>
      </section>

      <section aria-labelledby="play-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="play-heading" className="font-display text-2xl font-bold">
            {t("home.play")}
          </h2>
          <Link
            href="/games"
            className="flex h-11 items-center gap-1 rounded-full bg-card pl-4 pr-3 text-sm font-extrabold text-primary shadow-sm active:scale-95"
          >
            {t("home.allGames")}
            <ChevronRight className="size-4" strokeWidth={3} aria-hidden="true" />
          </Link>
        </div>
        <div className={GRID}>
          {games.map((game) => (
            <GameTile key={game.id} game={game} />
          ))}
        </div>
      </section>
    </>
  );
}
