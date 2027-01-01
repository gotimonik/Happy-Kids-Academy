"use client";

import type { ComponentType } from "react";
import { Skeleton } from "@/components/shared/skeleton-card";
import { getBrainGame, type BrainGameDefinition, type BrainGameId } from "@/lib/brain/brain-games";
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
  if (!hydrated || !game) return <Skeleton className="mx-auto h-96 w-full max-w-lg rounded-[2rem]" />;
  const Game = GAMES[id];
  return <Game game={game} />;
}
