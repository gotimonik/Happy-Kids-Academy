import { seededShuffle } from "@/lib/quiz/seeded-random";

export type BrainGameId = "odd-one-out" | "whats-missing" | "shadow-match" | "what-comes-next" | "remember-spots" | "maze";

export interface BrainGameDefinition {
  readonly id: BrainGameId;
  readonly title: string;
  /** The thinking skill it practices, shown to grown-ups and under the tile. */
  readonly skill: string;
  readonly icon: string;
  readonly color: string;
  /** Shown above the puzzle and read aloud. Short enough for a three-year-old to follow. */
  readonly instruction: string;
  /** Puzzles per level. */
  readonly rounds: number;
}

export const BRAIN_GAMES: readonly BrainGameDefinition[] = [
  { id: "whats-missing", title: "What's Missing?", skill: "Memory", icon: "🫣", color: "#6C5CE7", instruction: "Look carefully! Then find the one that is missing.", rounds: 5 },
  { id: "odd-one-out", title: "Odd One Out", skill: "Attention", icon: "🔍", color: "#E5533D", instruction: "Tap the one that is different!", rounds: 5 },
  { id: "what-comes-next", title: "What Comes Next?", skill: "Logic", icon: "🚂", color: "#1FA866", instruction: "Finish the pattern!", rounds: 5 },
  { id: "shadow-match", title: "Shadow Match", skill: "Observation", icon: "🔦", color: "#4A5A8A", instruction: "Find the matching shadow!", rounds: 5 },
  { id: "remember-spots", title: "Star Spots", skill: "Concentration", icon: "⭐", color: "#D9378E", instruction: "Remember where the stars are!", rounds: 5 },
  { id: "maze", title: "Mouse Maze", skill: "Planning", icon: "🧀", color: "#00878D", instruction: "Slide the mouse to the cheese!", rounds: 3 },
];

export const MAX_BRAIN_LEVEL = 10;
const WORKOUT_SIZE = 3;

export function getBrainGame(id: string): BrainGameDefinition | undefined {
  return BRAIN_GAMES.find((game) => game.id === id);
}

/** Today's three games: the same all day, a fresh mix tomorrow. */
export function todaysWorkout(dateKey: string): readonly BrainGameDefinition[] {
  return seededShuffle(BRAIN_GAMES, `brain:${dateKey}`).slice(0, WORKOUT_SIZE);
}

/**
 * The level after a finished set: up when nearly everything was right first
 * try, gently down when most of it wasn't, so the puzzles stay just hard
 * enough to be interesting.
 */
export function nextLevel(level: number, score: number, rounds: number): number {
  const ratio = rounds === 0 ? 0 : score / rounds;
  if (ratio >= 0.8) return Math.min(MAX_BRAIN_LEVEL, level + 1);
  if (ratio < 0.4) return Math.max(1, level - 1);
  return level;
}
