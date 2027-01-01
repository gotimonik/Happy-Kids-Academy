import { shuffle } from "@/lib/quiz/utils";

/**
 * Puzzle makers for the Brain Gym, one per game: pure functions of the level
 * (1–10) plus randomness, with no React, so every rule that decides whether
 * a puzzle is fair lives in one place.
 */

/** Groups a young child can tell apart. Nothing belongs to two groups. */
const GROUPS = {
  animals: ["🐘", "🦁", "🐰", "🐸", "🐷", "🐮", "🦒", "🐢", "🐵", "🐼"],
  fruit: ["🍎", "🍌", "🍇", "🍓", "🍉", "🍍", "🍊", "🍒"],
  vehicles: ["🚗", "🚌", "🚲", "🚂", "✈️", "🚁", "⛵", "🚜"],
  clothes: ["👕", "👖", "👗", "🧦", "👟", "🎩", "🧤"],
} as const;
const GROUP_LIST: readonly (readonly string[])[] = Object.values(GROUPS);
const ALL_PICTURES: readonly string[] = GROUP_LIST.flat();

/** Similar at a glance, clearly different on a closer look. */
const NEAR_PAIRS = [
  ["🐶", "🐱"], ["🐻", "🐼"], ["🍎", "🍅"], ["🌝", "🌞"], ["😀", "😴"], ["🐭", "🐹"], ["🍋", "🍐"], ["🚗", "🚕"], ["🌲", "🌵"], ["⚽", "🏀"],
] as const;

/** Pictures with an outline of their own, so no two shadows look alike. */
const SHADOW_PICTURES = ["🐘", "🦒", "🐇", "🐢", "🦋", "🐟", "🦆", "🚗", "✈️", "🚲", "⛵", "🍌", "🍍", "🍒", "🌵", "☂️", "🔑", "✂️", "🎸", "👖"] as const;

/** Every picture a puzzle can show. */
export const PUZZLE_PICTURES: readonly string[] = Array.from(
  new Set([...ALL_PICTURES, ...NEAR_PAIRS.flat(), ...SHADOW_PICTURES, "⭐", "🐭", "🧀", "😋"]),
);

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)] as T;
}

function sample<T>(items: readonly T[], count: number): T[] {
  return shuffle(items).slice(0, count);
}

export interface OddOneOutPuzzle {
  readonly tiles: readonly string[];
  readonly oddIndex: number;
}

export function makeOddOneOut(level: number): OddOneOutPuzzle {
  let odd: string;
  let rest: string[];
  if (level <= 3) {
    // Identical pictures and one stranger.
    const [same, other] = sample(ALL_PICTURES, 2) as [string, string];
    odd = other;
    rest = Array.from({ length: level === 1 ? 3 : level === 2 ? 5 : 8 }, () => same);
  } else if (level <= 6) {
    // All different, but one doesn't belong: three fruits and a bus.
    const [group, otherGroup] = sample(GROUP_LIST, 2) as [readonly string[], readonly string[]];
    odd = pick(otherGroup);
    rest = sample(group, level === 4 ? 3 : 5);
  } else {
    // A crowd of look-alikes.
    const pair = shuffle(pick(NEAR_PAIRS)) as [string, string];
    odd = pair[1];
    rest = Array.from({ length: level <= 8 ? 11 : 15 }, () => pair[0]);
  }
  const oddIndex = Math.floor(Math.random() * (rest.length + 1));
  return { tiles: [...rest.slice(0, oddIndex), odd, ...rest.slice(oddIndex)], oddIndex };
}

export interface MissingPuzzle {
  readonly shown: readonly string[];
  /** What's left, in a new order from level 5 up. */
  readonly remaining: readonly string[];
  readonly answer: string;
  readonly options: readonly string[];
  readonly lookMs: number;
}

export function makeMissing(level: number): MissingPuzzle {
  const count = 3 + Math.floor((level - 1) / 2);
  const chosen = sample(ALL_PICTURES, count + 2);
  const shown = chosen.slice(0, count);
  const answer = pick(shown);
  const left = shown.filter((picture) => picture !== answer);
  return {
    shown,
    remaining: level >= 5 ? shuffle(left) : left,
    answer,
    // The wrong choices were never on screen, so there is only one right answer.
    options: shuffle([answer, ...chosen.slice(count)]),
    lookMs: 2000 + count * 700,
  };
}

export interface ShadowPuzzle {
  readonly picture: string;
  readonly options: readonly string[];
}

export function makeShadow(level: number): ShadowPuzzle {
  const options = sample(SHADOW_PICTURES, level <= 2 ? 3 : level <= 5 ? 4 : level <= 8 ? 6 : 9);
  return { picture: pick(options), options };
}

export interface PatternPuzzle {
  /** `null` marks the gap. */
  readonly sequence: readonly (string | null)[];
  readonly answer: string;
  readonly options: readonly string[];
}

const PATTERN_UNITS: readonly (readonly string[])[] = [["AB"], ["AB"], ["AAB", "ABB"], ["AAB", "ABB"], ["ABC"], ["ABC"], ["AABB", "ABAC"], ["AABB", "ABAC"], ["ABC", "AAB"], ["ABAC", "ABCB"]];

export function makePattern(level: number): PatternPuzzle {
  const unit = pick(PATTERN_UNITS[level - 1] ?? ["AB"]);
  const pictures = sample(ALL_PICTURES, 4);
  const at = (i: number) => pictures["ABC".indexOf(unit[i % unit.length] as string)] as string;

  // Two whole repeats come before a gap at the end; from level 9 the gap is
  // inside the row, with a whole repeat on each side to work it out from.
  const inside = level >= 9;
  const gap = inside
    ? unit.length + Math.floor(Math.random() * unit.length)
    : unit.length * 2 + Math.floor(Math.random() * (unit.length === 4 ? 2 : unit.length));
  const length = inside ? unit.length * 3 : gap + 1;

  const answer = at(gap);
  const used = Array.from(new Set(Array.from({ length: unit.length }, (_, i) => at(i))));
  const wrong = [...used.filter((picture) => picture !== answer), pictures[3] as string].slice(0, 2);
  return {
    sequence: Array.from({ length }, (_, i) => (i === gap ? null : at(i))),
    answer,
    options: shuffle([answer, ...wrong]),
  };
}

export interface SpotsPuzzle {
  readonly size: number;
  readonly spots: ReadonlySet<number>;
  readonly lookMs: number;
}

export function makeSpots(level: number): SpotsPuzzle {
  const size = level <= 4 ? 3 : 4;
  const count = 2 + Math.floor(level / 2);
  const cells = Array.from({ length: size * size }, (_, i) => i);
  return { size, spots: new Set(sample(cells, count)), lookMs: 1200 + count * 450 };
}

export interface Maze {
  readonly size: number;
  /** For each cell, the neighbouring cells it opens onto. */
  readonly links: readonly ReadonlySet<number>[];
  readonly start: number;
  readonly goal: number;
}

/** A "perfect" maze (one route between any two cells), so it can always be solved. */
export function makeMaze(level: number): Maze {
  const size = Math.min(9, 4 + Math.floor(level / 2));
  const links = Array.from({ length: size * size }, () => new Set<number>());
  const neighbours = (cell: number) => {
    const x = cell % size;
    return [cell - size, cell + size, x > 0 ? cell - 1 : -1, x < size - 1 ? cell + 1 : -1].filter(
      (next) => next >= 0 && next < size * size,
    );
  };
  const visited = new Set([0]);
  const stack = [0];
  while (stack.length > 0) {
    const cell = stack[stack.length - 1] as number;
    const next = shuffle(neighbours(cell).filter((n) => !visited.has(n)))[0];
    if (next === undefined) {
      stack.pop();
      continue;
    }
    links[cell]?.add(next);
    links[next]?.add(cell);
    visited.add(next);
    stack.push(next);
  }
  return { size, links, start: 0, goal: size * size - 1 };
}

/** The shortest open route between two cells, without the starting cell. */
export function mazeRoute(maze: Maze, from: number, to: number): number[] {
  const previous = new Map<number, number>([[from, -1]]);
  const queue = [from];
  for (let cell = queue.shift(); cell !== undefined && cell !== to; cell = queue.shift()) {
    for (const next of maze.links[cell] ?? []) {
      if (previous.has(next)) continue;
      previous.set(next, cell);
      queue.push(next);
    }
  }
  const route: number[] = [];
  for (let cell = to; cell !== from && cell !== -1; cell = previous.get(cell) ?? -1) route.unshift(cell);
  return route;
}
