"use client";

import { useEffect, useState } from "react";
import { playNote } from "@/lib/audio/sounds";
import type { BrainGameDefinition } from "@/lib/brain/brain-games";
import { makeSpots, type SpotsPuzzle } from "@/lib/brain/puzzles";
import { useTranslation } from "@/lib/i18n/use-translation";
import { cn } from "@/lib/utils";
import { BrainBoard } from "./brain-board";
import { useBrainRounds, type BrainRounds } from "./use-brain-rounds";

function SpotsRound({ puzzle, rounds, color }: { puzzle: SpotsPuzzle; rounds: BrainRounds<unknown>; color: string }) {
  const t = useTranslation();
  const [showing, setShowing] = useState(true);
  const [found, setFound] = useState<ReadonlySet<number>>(new Set());
  const [wrong, setWrong] = useState<number | null>(null);

  useEffect(() => {
    if (!showing) return;
    const timer = setTimeout(() => setShowing(false), puzzle.lookMs);
    return () => clearTimeout(timer);
  }, [showing, puzzle.lookMs]);

  // After a wrong tap, show the stars again rather than leaving the child to guess.
  useEffect(() => {
    if (wrong === null) return;
    const timer = setTimeout(() => {
      setWrong(null);
      setShowing(true);
    }, 800);
    return () => clearTimeout(timer);
  }, [wrong]);

  function tap(cell: number) {
    if (showing || wrong !== null || found.has(cell) || rounds.status !== "playing") return;
    if (!puzzle.spots.has(cell)) {
      setWrong(cell);
      rounds.miss();
      return;
    }
    const next = new Set(found).add(cell);
    setFound(next);
    playNote(392 * 2 ** ((next.size * 2) / 12));
    if (next.size === puzzle.spots.size) rounds.succeed();
  }

  return (
    <>
      <p className="text-center font-display text-3xl font-bold" aria-live="polite">
        {showing ? `👀 ${t("brain.look")}` : `👆 ${t("brain.yourTurn")}`}
      </p>
      <div
        data-own-sound
        className="grid gap-3"
        style={{ gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: puzzle.size * puzzle.size }, (_, cell) => {
          const lit = found.has(cell) || (showing && puzzle.spots.has(cell));
          return (
            <button
              key={cell}
              type="button"
              aria-label={lit ? `Spot ${cell + 1}, star` : `Spot ${cell + 1}`}
              onClick={() => tap(cell)}
              className={cn(
                "flex aspect-square items-center justify-center rounded-3xl text-6xl leading-none shadow-[0_5px_0_0_rgba(30,40,90,0.25)] transition-transform active:scale-95",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                wrong === cell && "animate-wiggle",
              )}
              style={{ backgroundColor: wrong === cell ? "#E8740C" : lit ? "#FFF1B8" : color }}
            >
              {lit && <span className="animate-pop">⭐</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

export function RememberSpots({ game }: { game: BrainGameDefinition }) {
  const rounds = useBrainRounds(game, makeSpots);
  return (
    <BrainBoard game={game} rounds={rounds}>
      <SpotsRound key={rounds.roundKey} puzzle={rounds.puzzle} rounds={rounds} color={game.color} />
    </BrainBoard>
  );
}
