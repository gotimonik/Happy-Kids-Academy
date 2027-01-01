"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { playTap } from "@/lib/audio/sounds";
import type { BrainGameDefinition } from "@/lib/brain/brain-games";
import { makeMaze, mazeRoute, type Maze } from "@/lib/brain/puzzles";
import { emojiArtSrc } from "@/lib/ui/emoji-art";
import { BrainBoard } from "./brain-board";
import { useBrainRounds, type BrainRounds } from "./use-brain-rounds";

/** A finger can skip cells when it moves fast, so follow it up to this many steps along open paths. */
const MAX_JUMP = 3;
const CELL = 10;

function MazeRound({ maze, rounds, color }: { maze: Maze; rounds: BrainRounds<unknown>; color: string }) {
  const { size, links, start, goal } = maze;
  const [path, setPath] = useState<readonly number[]>([start]);
  // The latest path, readable between renders: several pointer moves can arrive in one frame.
  const pathRef = useRef(path);
  const draggingRef = useRef(false);
  const boardRef = useRef<SVGSVGElement | null>(null);
  const mouse = path[path.length - 1] as number;
  const done = mouse === goal;

  const { succeed } = rounds;
  useEffect(() => {
    if (done) succeed();
  }, [done, succeed]);

  function walkTo(target: number) {
    let next = [...pathRef.current];
    const here = next[next.length - 1] as number;
    if (here === goal || target === here) return;
    const route = mazeRoute(maze, here, target);
    if (route.length === 0 || route.length > MAX_JUMP) return;
    for (const cell of route) {
      // Walking back over the trail rubs it out, so dead ends tidy themselves up.
      const seen = next.indexOf(cell);
      next = seen >= 0 ? next.slice(0, seen + 1) : [...next, cell];
    }
    pathRef.current = next;
    setPath(next);
    playTap();
  }

  function cellAt(event: PointerEvent): number | null {
    const box = boardRef.current?.getBoundingClientRect();
    if (!box) return null;
    const x = Math.floor(((event.clientX - box.left) / box.width) * size);
    const y = Math.floor(((event.clientY - box.top) / box.height) * size);
    return x >= 0 && y >= 0 && x < size && y < size ? y * size + x : null;
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    if (links[mouse]?.has(mouse + step)) walkTo(mouse + step);
  }

  const center = (cell: number) => ({ x: ((cell % size) + 0.5) * CELL, y: (Math.floor(cell / size) + 0.5) * CELL });
  /** Places a square picture of the given size in the middle of a cell. */
  const corner = (cell: number, width: number) => ({
    x: center(cell).x - width / 2,
    y: center(cell).y - width / 2,
    width,
    height: width,
  });
  const walls: string[] = [];
  for (let cell = 0; cell < size * size; cell += 1) {
    const x = (cell % size) * CELL;
    const y = Math.floor(cell / size) * CELL;
    if (cell % size < size - 1 && !links[cell]?.has(cell + 1)) walls.push(`M${x + CELL} ${y}v${CELL}`);
    if (cell + size < size * size && !links[cell]?.has(cell + size)) walls.push(`M${x} ${y + CELL}h${CELL}`);
  }

  return (
    <div className="animate-card-in panel-3d mx-auto w-full max-w-80 rounded-3xl p-3">
      <svg
        ref={boardRef}
        viewBox={`-0.6 -0.6 ${size * CELL + 1.2} ${size * CELL + 1.2}`}
        role="application"
        aria-label="Maze. Drag the mouse, or use the arrow keys, to reach the cheese."
        tabIndex={0}
        data-own-sound
        className="block w-full touch-none select-none rounded-2xl focus-visible:outline-2 focus-visible:outline-ring"
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          draggingRef.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          const cell = cellAt(event);
          if (cell !== null) walkTo(cell);
        }}
        onPointerMove={(event) => {
          if (!draggingRef.current) return;
          const cell = cellAt(event);
          if (cell !== null) walkTo(cell);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        <polyline
          points={path.map((cell) => `${center(cell).x},${center(cell).y}`).join(" ")}
          fill="none"
          stroke="#FFCF4D"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* The same walls in shadow, a little lower, so they stand up off the floor. */}
        <path d={walls.join("")} stroke="#0b2b3a" strokeOpacity={0.25} strokeWidth={1.4} strokeLinecap="round" transform="translate(0.5 0.9)" />
        <path d={walls.join("")} stroke={color} strokeWidth={1.2} strokeLinecap="round" />
        <rect width={size * CELL} height={size * CELL} rx={2} fill="none" stroke={color} strokeWidth={1.2} />
        {!done && (
          <image {...corner(goal, 8)} href={emojiArtSrc("🧀") ?? undefined} />
        )}
        <image {...corner(mouse, 8.5)} href={emojiArtSrc(done ? "😋" : "🐭") ?? undefined} />
      </svg>
    </div>
  );
}

export function MouseMaze({ game }: { game: BrainGameDefinition }) {
  const rounds = useBrainRounds(game, makeMaze);
  return (
    <BrainBoard game={game} rounds={rounds}>
      <MazeRound key={rounds.roundKey} maze={rounds.puzzle} rounds={rounds} color={game.color} />
    </BrainBoard>
  );
}
