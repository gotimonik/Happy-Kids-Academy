import { GAME_REGISTRY } from "@/features/games/game-registry";
import { BRAIN_GAMES } from "@/lib/brain/brain-games";
import { seededShuffle } from "@/lib/quiz/seeded-random";
import type { ActivityKind } from "@/store/activity-store";
import type { GameId } from "@/types/game";

export interface AdventureStop {
  readonly kind: ActivityKind;
  readonly href: string;
  readonly art: string;
  readonly color: string;
}

const LESSONS = [
  { slug: "alphabet", art: "🔤", color: "#F0506A" },
  { slug: "numbers", art: "🔢", color: "#2490E0" },
  { slug: "shapes", art: "🔷", color: "#EE7F14" },
  { slug: "colors", art: "🌈", color: "#A45EEA" },
  { slug: "animals", art: "🐘", color: "#00A07F" },
  { slug: "birds", art: "🦜", color: "#0984E3" },
  { slug: "fruits", art: "🍎", color: "#E84393" },
  { slug: "vegetables", art: "🥕", color: "#27AE60" },
  { slug: "vehicles", art: "🚗", color: "#4A5A8A" },
] as const;

/** Games the youngest can play and that come to an end, so the stop can be finished. */
const STOP_GAMES: readonly GameId[] = ["memory", "puzzle", "drag-and-drop", "sound-safari", "matching", "balloon-pop"];

function first<T>(items: readonly T[], seed: string): T {
  return seededShuffle(items, seed)[0] as T;
}

/** Today's three stops: the same all day, different tomorrow. */
export function adventureFor(dateKey: string): readonly AdventureStop[] {
  const lesson = first(LESSONS, `learn:${dateKey}`);
  const game = first(
    GAME_REGISTRY.filter(({ id }) => STOP_GAMES.includes(id)),
    `play:${dateKey}`,
  );
  const puzzle = first(BRAIN_GAMES, `think:${dateKey}`);
  return [
    { kind: "learn", href: `/learn/${lesson.slug}/lesson`, art: lesson.art, color: lesson.color },
    { kind: "play", href: game.href, art: game.icon, color: game.color },
    { kind: "think", href: `/brain/${puzzle.id}`, art: puzzle.icon, color: puzzle.color },
  ];
}
