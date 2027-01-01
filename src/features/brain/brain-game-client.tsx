"use client";

import { useEffect, useState, type ComponentType } from "react";
import { Skeleton } from "@/components/shared/skeleton-card";
import { getBrainGame, type BrainGameDefinition, type BrainGameId } from "@/lib/brain/brain-games";
import { PUZZLE_PICTURES } from "@/lib/brain/puzzles";
import { preloadEmoji } from "@/lib/ui/emoji-art";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useBrainStore } from "@/store/brain-store";
import { OddOneOut, ShadowMatch, WhatComesNext, WhatsMissing } from "./choice-games";
import { MouseMaze } from "./mouse-maze";
import { RememberSpots } from "./remember-spots";

const GAMES: Record<BrainGameId, ComponentType<{ game: BrainGameDefinition }>> = {
  "odd-one-out": OddOneOut,
  "whats-missing": WhatsMissing,
  "shadow-match": ShadowMatch,
  "what-comes-next": WhatComesNext,
  "remember-spots": RememberSpots,
  maze: MouseMaze,
};

export function BrainGameClient({ id }: { id: BrainGameId }) {
  const hydrated = useStoreHydrated(useBrainStore);
  const game = getBrainGame(id);
  // The saved level has to be known before the first puzzle is made.
  const [picturesReady, setPicturesReady] = useState(false);
  useEffect(() => {
    // The memory games show pictures for a moment only, so they must already be loaded.
    void preloadEmoji(PUZZLE_PICTURES).then(() => setPicturesReady(true));
  }, []);
  if (!hydrated || !picturesReady || !game) return <Skeleton className="mx-auto h-96 w-full max-w-md rounded-3xl" />;
  const Game = GAMES[id];
  return <Game game={game} />;
}
